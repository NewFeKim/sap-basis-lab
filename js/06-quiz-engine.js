/* ───────────────────────────────────────────
   QuizStorage — localStorage 영구 저장
─────────────────────────────────────────── */
const QuizStorage={
  KEY:'sap_bc_quiz_v1',
  _data:null,
  _load(){
    if(this._data)return this._data;
    try{this._data=JSON.parse(localStorage.getItem(this.KEY)||'{}');}
    catch{this._data={};}
    return this._data;
  },
  _save(){try{localStorage.setItem(this.KEY,JSON.stringify(this._data));}catch(e){/* storage full 등 — 진도 저장 실패해도 완료 UI는 계속 표시 */}},
  markDone(id){const d=this._load();d[id]=(d[id]||{});d[id].done=true;d[id].ts=Date.now();this._save();},
  isDone(id){return!!(this._load()[id]||{}).done;},
  getAll(){return this._load();},
  reset(){this._data={};try{localStorage.removeItem(this.KEY);}catch(e){/* storage 차단 환경 */}},
  stats(){
    const d=this._load();
    const total=QUIZZES.length;
    const done=Object.values(d).filter(v=>v.done).length;
    return{total,done};
  },
};

/* ───────────────────────────────────────────
   QuizEngine — 검증 코어 (cmd / tab / state)
─────────────────────────────────────────── */
const QuizEngine={
  active:false,
  quiz:null,
  mode:'step',        // 'step' | 'free'
  stepIdx:0,
  hintShown:false,

  start(quizId, mode='step'){
    const q=QUIZZES.find(x=>x.id===quizId);
    if(!q)return;
    // 진행 중이던 퀴즈가 있으면 조용히 종료 (onTab/onState 가 이전 퀴즈에 반응하지 않도록)
    this.active=false;
    this.quiz=q;
    this.mode=mode;
    this.stepIdx=0;
    this.hintShown=false;

    // 1) 서버 전환을 먼저 한다 — 전환이 서버별 플래그로 화면 상태를 복원하므로
    //    initialState 는 반드시 전환 "후"에 적용해야 유실되지 않는다.
    //    일반 퀴즈는 AP1/DB1(Primary) 기준으로 작성돼 있어, 이중화 모드에서도 그쪽으로 맞춘다.
    if(!q.haOnly){
      if(q.tab==='ap'&&activeServer!=='ap1')switchServer('ap1');
      else if(q.tab==='db'&&activeServer!=='db1')switchServer('db1');
      else if(activeServer==='ap2')switchServer('ap1');
      else if(activeServer==='db2')switchServer('db1');
    }

    // 2) initialState → 서버별 플래그에 기록 후 화면용 sapOn/dbOn 동기화
    resetSimExtras(); // 이전 실습의 장애 주입·ASCS 정지·HSR 역할이 남지 않도록 기본값으로
    if(q.initialState){
      if(q.initialState.sapOn!==undefined){
        if(activeServer==='ap2')ap2On=q.initialState.sapOn; else ap1On=q.initialState.sapOn;
      }
      if(q.initialState.dbOn!==undefined){
        if(activeServer==='db2')db2On=q.initialState.dbOn; else db1On=q.initialState.dbOn;
      }
      // 서버 지정 기동 상태 (HA 시나리오): servers:{db1:false, db2:true, ap2:true …}
      const sv=q.initialState.servers||{};
      if(sv.ap1!==undefined)ap1On=sv.ap1;
      if(sv.ap2!==undefined)ap2On=sv.ap2;
      if(sv.db1!==undefined)db1On=sv.db1;
      if(sv.db2!==undefined)db2On=sv.db2;
      if(q.initialState.ascsOn!==undefined)ascsOn=q.initialState.ascsOn;
      if(q.initialState.ipcLeft!==undefined)ipcLeft=q.initialState.ipcLeft;
      if(q.initialState.srRole)srRole={...srRole,...q.initialState.srRole};
      if(q.initialState.diskFull!==undefined)diskFullSim=q.initialState.diskFull;
      if(q.initialState.memLow!==undefined)memLowSim=q.initialState.memLow;
      (q.initialState.faults||[]).forEach(f=>{if(f in faults)faults[f]=true;});
      if(q.initialState.kernel)kernelSetup(q.initialState.kernel);   // 커널 패치 실습의 시작 상태
      if(typeof syncSrConfig==='function')syncSrConfig();
    }
    _syncActiveFlags();
    syncOverlays();
    this.active=true;

    document.getElementById('qz-done-banner').className='';
    QuizUI.renderActive();
    ap(`▶ 퀴즈 시작: [${q.id}] ${q.title}`,'in');
    ap(`  모드: ${mode==='step'?'단계별':'자유'} | 난이도: ${q.difficulty}`,'mu');
    ap('─'.repeat(50),'mu');
  },

  // rc() 에서 명령어 입력 후 호출
  onCmd(input){
    if(!this.active)return;
    if(this.mode==='step')this._checkStep(input);
    else this._checkFree();
  },

  // switchTab() 에서 탭 전환 후 호출
  onTab(newTab){
    if(!this.active)return;
    if(this.mode==='step'){
      const step=this._curStep();
      if(step&&step.expect.type==='tab'&&step.expect.value===newTab){
        this._passStep();
      }
    }else{
      this._checkFree();
    }
  },

  // switchServer() 에서 서버 전환 후 호출 — HA 전용 server 타입 스텝 처리
  onServer(newServer){
    if(!this.active)return;
    if(this.mode==='step'){
      const step=this._curStep();
      if(step&&step.expect.type==='server'&&step.expect.value===newServer){
        this._passStep();
      }
    }else{
      this._checkFree();
    }
  },

  // state 체크 (sapOn/dbOn 변경 직후 명시적으로 호출)
  onState(){
    if(!this.active)return;
    if(this.mode==='step'){
      const step=this._curStep();
      if(step&&step.expect.type==='state'){
        if(simState(step.expect.key)===step.expect.value)this._passStep();
      }
    }else{
      this._checkFree();
    }
  },

  _curStep(){
    if(!this.quiz||this.stepIdx>=this.quiz.steps.length)return null;
    return this.quiz.steps[this.stepIdx];
  },

  _checkStep(input){
    const step=this._curStep();
    if(!step)return;
    if(step.expect.type!=='cmd')return; // tab/state는 onTab/onState에서 처리
    const match=step.expect.pattern instanceof RegExp
      ?step.expect.pattern.test(input.trim())
      :input.trim()===step.expect.pattern;
    if(match)this._passStep();
    else{
      ap('✗ 예상 명령어가 아닙니다. 힌트가 필요하면 퀴즈 패널의 [💡 힌트 보기]를 클릭하세요.','wa');
    }
  },

  _checkFree(){
    const g=this.quiz.freeform.goalState;
    if(!g||Object.keys(g).length===0)return; // goalState가 없거나 빈 객체면 자유 탐색 모드 — 자동 완료 없음
    // goalState 의 모든 키가 현재 상태와 일치하면 완료 (키: sapOn·dbOn·ascsOn·tab·dbAvail·replActive·fault.<이름>·srRole.<db>)
    const done=Object.entries(g).every(([k,v])=>simState(k)===v);
    if(done)this._complete();
  },

  _passStep(){
    const step=this._curStep();
    ap(`✔ 정답! ${step.feedback||''}`,'su');
    this.stepIdx++;
    this.hintShown=false;
    if(this.stepIdx>=this.quiz.steps.length){
      this._complete();
    }else{
      QuizUI.renderActive();
      ap('─'.repeat(50),'mu');
      // 다음 단계가 "상태 확인"이고 이미 그 상태라면 기다리게 하지 않고 바로 통과시킨다
      //  (예: StartService 직후의 '서비스 복구 확인' — 명령이 상태를 즉시 바꾼 경우)
      const next=this._curStep();
      if(next&&next.expect.type==='state'&&simState(next.expect.key)===next.expect.value)this._passStep();
    }
  },

  // 자유 모드 + 빈 goalState 시나리오에서 사용자가 직접 완료를 선언
  completeManually(){
    if(!this.active||this.mode!=='free')return;
    const g=this.quiz.freeform.goalState;
    if(g&&Object.keys(g).length>0)return; // 자동 완료 대상은 버튼 비활성
    this._complete();
  },

  _complete(){
    this.active=false;
    clearFaults(); // 장애 주입 해제 (기동 상태·HSR 역할은 실습 결과 그대로 둔다)
    QuizStorage.markDone(this.quiz.id);
    document.getElementById('qz-active').className='';
    const banner=document.getElementById('qz-done-banner');
    banner.textContent=`🎉 퀴즈 완료! [${this.quiz.id}] ${this.quiz.title}  —  수고하셨습니다!`;
    banner.className='open';
    ap('═'.repeat(50),'su');
    ap(`✔ 퀴즈 완료: [${this.quiz.id}] ${this.quiz.title}`,'su');
    ap('═'.repeat(50),'su');
    // 완료 해설 — 퀴즈 고유 해설(explain)이 없으면 카테고리 공통 해설
    const why=quizExplain(this.quiz);
    if(why){ap('💡 왜 이렇게 하는가','in');why.split('\n').forEach(l=>ap('  '+l,'in'));}
    setTimeout(()=>{banner.className='';},6000);
  },

  abort(){
    if(!this.active)return;
    this.active=false;
    clearFaults();
    this.quiz=null;
    document.getElementById('qz-active').className='';
    document.getElementById('qz-hint-box').className='';
    document.getElementById('qz-done-banner').className='';
    ap('(퀴즈 종료)','mu');
  },

  switchMode(){
    if(!this.active||!this.quiz)return;
    this.mode=this.mode==='step'?'free':'step';
    this.stepIdx=0;
    this.hintShown=false;
    document.getElementById('qz-hint-box').className='';
    QuizUI.renderActive();
    ap(`(모드 전환 → ${this.mode==='step'?'단계별':'자유'} 모드)`,'in');
  },
};

// 요소에 포커스 (테스트용 가짜 DOM 방어)
function _focus(id){const el=document.getElementById(id);if(el&&el.focus)el.focus();}

// 퀴즈 완료 해설: 고유 explain → 카테고리 공통 해설(QUIZ_CAT_EXPLAIN, 07-quizzes-data.js)
function quizExplain(q){
  return q.explain||(typeof QUIZ_CAT_EXPLAIN!=='undefined'&&QUIZ_CAT_EXPLAIN[q.category])||'';
}

/* ───────────────────────────────────────────
   QuizUI — 렌더링
─────────────────────────────────────────── */
const QuizUI={
  openList(){
    const overlay=document.getElementById('qz-overlay');
    overlay.className='open';
    this._renderList();
    _focus('qz-search');
  },
  closeList(){
    document.getElementById('qz-overlay').className='';
    _focus('ci');
  },
  isListOpen(){return document.getElementById('qz-overlay').className==='open';},

  // 검색어·난이도·미완료 조건으로 퀴즈 필터 (순수 함수 — 테스트에서 직접 호출)
  filterQuizzes(list,{text='',diff='',undone=false}={}){
    const t=text.trim().toLowerCase();
    return list.filter(q=>{
      if(diff&&q.difficulty!==diff)return false;
      if(undone&&QuizStorage.isDone(q.id))return false;
      if(!t)return true;
      const hay=[q.id,q.title,q.description,q.category,...(q.steps||[]).map(s=>s.hint||''),(q.freeform&&q.freeform.hint)||''].join('\n').toLowerCase();
      return t.split(/\s+/).every(w=>hay.includes(w));
    });
  },

  _renderList(){
    const cats=document.getElementById('qz-cats');
    cats.innerHTML='';
    // 현재 모드에 맞는 퀴즈만 표시 (haOnly는 이중화 모드에서만 노출)
    const visibleQuizzes=QUIZZES.filter(q=>!q.haOnly||haMode);
    const doneCnt=visibleQuizzes.filter(q=>QuizStorage.isDone(q.id)).length;
    const shown=this.filterQuizzes(visibleQuizzes,{
      text:document.getElementById('qz-search').value||'',
      diff:document.getElementById('qz-diff-sel').value||'',
      undone:!!document.getElementById('qz-undone').checked,
    });
    document.getElementById('qz-count').textContent=`${shown.length} / ${visibleQuizzes.length}개 표시`;
    // 진도 헤더
    const prog=document.createElement('div');
    prog.style.cssText='font-size:11px;color:#6e7681;margin-bottom:12px';
    prog.textContent=`진도: ${doneCnt} / ${visibleQuizzes.length} 완료${haMode?' (이중화 모드)':' — HA 전용 퀴즈는 이중화 모드에서 표시됩니다'}`;
    cats.appendChild(prog);
    if(!shown.length){
      const none=document.createElement('div');
      none.className='qz-empty';
      none.textContent='조건에 맞는 퀴즈가 없습니다. 검색어나 필터를 바꿔 보세요.';
      cats.appendChild(none);
      return;
    }

    // 카테고리별 그룹
    const groups={};
    shown.forEach(q=>{
      if(!groups[q.category])groups[q.category]=[];
      groups[q.category].push(q);
    });
    Object.entries(groups).forEach(([cat,items])=>{
      const hd=document.createElement('div');
      hd.className='qz-cat-hd';
      hd.textContent=cat;
      cats.appendChild(hd);
      const row=document.createElement('div');
      row.className='qz-items';
      items.forEach(q=>{
        const el=document.createElement('button');   // 키보드(Tab/Enter)로 선택 가능
        el.type='button';
        el.className='qz-item'+(QuizStorage.isDone(q.id)?' done':'');
        const diff=q.difficulty==='초급'?'e':q.difficulty==='중급'?'m':'h';
        el.innerHTML=`<span style="font-size:10px;color:#6e7681">[${q.id}]</span> ${q.title} <span class="qz-diff ${diff}">${q.difficulty}</span>`;
        el.title=q.description||'';
        el.onclick=()=>this._selectQuiz(q.id);
        row.appendChild(el);
      });
      cats.appendChild(row);
    });
  },

  _selectQuiz(id){
    this.closeList();
    // 모드 선택 (간단 팝업 대신 기본 step으로 시작)
    QuizEngine.start(id,'step');
  },

  renderActive(){
    if(!QuizEngine.active)return;
    const q=QuizEngine.quiz;
    const panel=document.getElementById('qz-active');
    panel.className='open';
    document.getElementById('qz-id-badge').textContent=q.id;
    document.getElementById('qz-mode-badge').className='qz-badge mode'+(QuizEngine.mode==='free'?' free':'');
    document.getElementById('qz-mode-badge').textContent=QuizEngine.mode==='step'?'단계별':'자유';

    const instrEl=document.getElementById('qz-instr');
    if(QuizEngine.mode==='step'){
      const step=q.steps[QuizEngine.stepIdx];
      const total=q.steps.length;
      document.getElementById('qz-step-badge').textContent=`${QuizEngine.stepIdx+1}/${total}`;
      document.getElementById('qz-step-badge').style.display='';
      instrEl.textContent=step?(haMode&&step.haInstruction?step.haInstruction:step.instruction):'(완료)';
    }else{
      document.getElementById('qz-step-badge').style.display='none';
      instrEl.textContent=q.freeform.description;
    }
    // 수동 완료 버튼: 자유 모드 + goalState가 빈 객체인 경우에만 표시
    const manualDoneBtn=document.getElementById('qz-manual-done');
    const g=q.freeform?q.freeform.goalState:{};
    const showBtn=QuizEngine.mode==='free'&&(!g||Object.keys(g).length===0);
    manualDoneBtn.style.display=showBtn?'':'none';
    document.getElementById('qz-hint-box').className='';
  },

  showHint(){
    if(!QuizEngine.active)return;
    const hintBox=document.getElementById('qz-hint-box');
    let hint='';
    if(QuizEngine.mode==='step'){
      const step=QuizEngine.quiz.steps[QuizEngine.stepIdx];
      hint=step?(haMode&&step.haHint?step.haHint:step.hint):'(힌트 없음)';
    }else{
      hint=QuizEngine.quiz.freeform.hint||'(힌트 없음)';
    }
    hintBox.textContent='💡 '+hint;
    hintBox.className='open';
    QuizEngine.hintShown=true;
  },

  switchMode(){QuizEngine.switchMode();},
};

