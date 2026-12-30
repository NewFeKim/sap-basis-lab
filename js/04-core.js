/* ───────────────────────────────────────────
   활성 FS/FILES 참조 (탭 전환 시 교체)
─────────────────────────────────────────── */
let FS=FS_AP, FILES=FILES_AP;

// 사용자 홈 디렉터리 (SLES: root는 /root)
function homeOf(u){return u==='root'?'/root':'/home/'+u;}

/* ───────────────────────────────────────────
   유틸 함수
─────────────────────────────────────────── */
function gp(){return user==='root'?`root@${HOST}:${cwd}#`:`${user}@${HOST}:${cwd}>`;}
function up(){document.getElementById('pl').textContent=gp();}

// 출력 캡처 — 파이프/리다이렉션 처리 중에는 화면 대신 배열에 모은다 (rc() 가 설정/해제)
let _capture=null;
// 직전 명령이 오류(er)를 출력했는지 — rc() 가 종료 상태($? · && · ||) 판정에 사용
let _errSeen=false;
const OUT_MAX=3000;  // 출력 DOM 상한 — 넘으면 가장 오래된 행부터 제거 (장시간 사용 시 무한 누적 방지)

function ap(text,cls=''){
  if(cls==='er')_errSeen=true;
  if(_capture){_capture.push({text:String(text),cls});return;}
  const o=document.getElementById('output');
  const d=document.createElement('div');
  d.className='ln'+(cls?' '+cls:'');
  d.textContent=text;
  o.appendChild(d);
  while(o.childElementCount>OUT_MAX)o.removeChild(o.firstChild);
  o.scrollTop=o.scrollHeight;
}
function apl(lines,cls=''){lines.forEach(l=>ap(l,cls));}
function apc(cmd){ap(gp()+' '+cmd,'mu');}

function rp(p){
  if(!p)return cwd;
  // ~ / ~/path → 현재 사용자 홈
  if(p==='~')p=homeOf(user);
  else if(p.startsWith('~/'))p=homeOf(user)+p.slice(1);
  if(p.startsWith('/'))return p.replace(/\/+$/,'')||'/';
  const pts=cwd.split('/').filter(Boolean);
  p.split('/').forEach(s=>{
    if(s==='..')pts.length&&pts.pop();
    else if(s!=='.')pts.push(s);
  });
  return'/'+pts.join('/');
}

function isFile(path){
  const par=path.split('/').slice(0,-1).join('/')||'/';
  const name=path.split('/').pop();
  return FS[par]&&FS[par].includes(name)&&!FS[path];
}

/* ───────────────────────────────────────────
   탭/서버 전환
─────────────────────────────────────────── */

// 현재 서버의 cwd/user 저장 (기동 상태는 setSapState/setDbState가 서버별 플래그에 직접 기록)
function _saveServer(){
  if(activeServer==='ap1'){apCwd=cwd;apUser=user;}
  else if(activeServer==='ap2'){ap2Cwd=cwd;ap2User=user;}
  else if(activeServer==='db1'){dbCwd=cwd;dbUser=user;}
  else if(activeServer==='db2'){db2Cwd=cwd;db2User=user;}
}

// 서버별 플래그(ap1On…db2On) → 현재 화면용 sapOn/dbOn 동기화
//  - AP 탭의 dbOn 은 Primary(DB1) 연결성, DB 탭의 sapOn 은 AP1 기준
function _syncActiveFlags(){
  sapOn=activeServer==='ap2'?ap2On:ap1On;
  dbOn=activeServer==='db2'?db2On:db1On;
}

// 기동 상태 변경 — 반드시 이 함수로만 변경한다.
// 비동기(setTimeout) 완료 시점에 다른 서버로 전환돼 있어도 명령을 실행한 서버에 반영된다.
function setSapState(server,on){
  if(server==='ap2')ap2On=on; else ap1On=on;
  _syncActiveFlags();
  if(typeof QuizEngine!=='undefined')QuizEngine.onState();
}
function setDbState(server,on){
  if(server==='db2')db2On=on; else db1On=on;
  _syncActiveFlags();
  if(typeof QuizEngine!=='undefined')QuizEngine.onState();
}

// 명령을 실행한 서버가 아직 화면에 있을 때만 출력 (전환 후 남은 타이머 출력이 다른 서버 화면에 섞이지 않게)
function apS(server,text,cls=''){if(activeServer===server)ap(text,cls);}

// 서버 전환 (단일/이중화 공통)
function switchServer(server){
  if(activeServer===server){
    // 이미 그 서버에 있어도 퀴즈에는 알린다 — "AP1 로 전환하세요" 단계를 AP1 에서 시작하면
    // 탭을 눌러도 아무 일도 일어나지 않아 진행이 막히던 문제 방지 (화면은 초기화하지 않음)
    if(typeof QuizEngine!=='undefined'){QuizEngine.onTab(activeTab);QuizEngine.onServer(activeServer);}
    return;
  }
  _saveServer();
  activeServer=server;
  activeTab=server.startsWith('ap')?'ap':'db';

  // 상태 복원
  if(server==='ap1'){
    cwd=apCwd;user=apUser;HOST=AP_HOST;FS=FS_AP;FILES=FILES_AP;
  }else if(server==='ap2'){
    cwd=ap2Cwd;user=ap2User;HOST=AP2_HOST;FS=FS_AP2;FILES=FILES_AP2;
  }else if(server==='db1'){
    cwd=dbCwd;user=dbUser;HOST=DB_HOST;FS=FS_DB;FILES=FILES_DB;
  }else if(server==='db2'){
    cwd=db2Cwd;user=db2User;HOST=DB2_HOST;FS=FS_DB2;FILES=FILES_DB2;
  }
  _syncActiveFlags();

  _updateTabUI(server);
  document.getElementById('output').innerHTML='';
  pagerQuit();
  if(activeTailTid){clearInterval(activeTailTid);activeTailTid=null;}
  up();
  if(typeof QuizEngine!=='undefined'){QuizEngine.onTab(activeTab);QuizEngine.onServer(activeServer);}
  _showWelcome(server);
}

// 하위 호환: 기존 switchTab('ap'|'db') 호출 대응
function switchTab(tab){
  if(tab==='ap')switchServer('ap1');
  else switchServer('db1');
}

// 모드 토글: 단일 ↔ 이중화
function setHaMode(enable){
  haMode=enable;
  lsSet('haMode', enable?'1':'0');
  const single=['tab-ap','tab-db'];
  const ha=['tab-ap1','tab-ap2','tab-db1','tab-db2'];
  single.forEach(id=>document.getElementById(id).style.display=enable?'none':'');
  ha.forEach(id=>document.getElementById(id).style.display=enable?'':'none');
  document.getElementById('mode-single').classList.toggle('on',!enable);
  document.getElementById('mode-ha').classList.toggle('on',enable);
  _aria('mode-single','aria-pressed',!enable);_aria('mode-ha','aria-pressed',enable);
  // 항상 ap1로 리셋 + UI 강제 갱신 (같은 서버여도 모드 변경 반영)
  _saveServer();   // 모드 전환 전 현재 서버의 cwd/user 보존
  activeServer=''; // force switchServer to not skip
  switchServer('ap1');
}

// 접근성 속성 설정 (테스트용 가짜 DOM 에는 setAttribute 가 없을 수 있어 방어)
function _aria(id,name,val){const el=document.getElementById(id);if(el&&el.setAttribute)el.setAttribute(name,String(val));}

// UI 탭 강조 업데이트
function _updateTabUI(server){
  const isAP=server.startsWith('ap');
  const isDB=server.startsWith('db');
  // 단일 모드 탭
  document.getElementById('tab-ap').className='stab'+(server==='ap1'?' on':'');
  document.getElementById('tab-db').className='stab db-tab'+(server==='db1'?' on':'');
  // 이중화 모드 탭
  ['ap1','ap2'].forEach(s=>{
    const el=document.getElementById('tab-'+s);
    el.className='stab'+(server===s?' on':'');
  });
  ['db1','db2'].forEach(s=>{
    const el=document.getElementById('tab-'+s);
    el.className='stab db-tab'+(server===s?' on':'');
  });
  // 스크린리더용: 현재 서버 탭 표시
  _aria('tab-ap','aria-current',server==='ap1');_aria('tab-db','aria-current',server==='db1');
  ['ap1','ap2','db1','db2'].forEach(s=>_aria('tab-'+s,'aria-current',server===s));
  // 힌트 버튼 전환
  ['hb-ap','hb-ap2','hb-db','hb-db2'].forEach(id=>
    document.getElementById(id).style.display='none');
  if(server==='ap1')document.getElementById('hb-ap').style.display='flex';
  else if(server==='ap2')document.getElementById('hb-ap2').style.display='flex';
  else if(server==='db1')document.getElementById('hb-db').style.display='flex';
  else if(server==='db2')document.getElementById('hb-db2').style.display='flex';
  // 타이틀바
  const titles={
    ap1:`SAP Basis Training Terminal ${APP_VERSION} — AP1 s4happ01 (SLES 15 SP4) — SID: S4H`,
    ap2:`SAP Basis Training Terminal ${APP_VERSION} — AP2 s4happ02 (SLES 15 SP4) — SID: S4H`,
    db1:`SAP Basis Training Terminal ${APP_VERSION} — DB1 s4hdb01 (SLES 15 SP4) — SID: S4H / HANA 2.0`,
    db2:`SAP Basis Training Terminal ${APP_VERSION} — DB2 s4hdb02 (SLES 15 SP4) — SID: S4H / HANA 2.0`,
  };
  document.getElementById('tt-title').textContent=titles[server]||titles.ap1;
}

// 서버별 웰컴 배너
function _showWelcome(server){
  if(server==='ap1'){
    apl(['SUSE Linux Enterprise Server 15 SP4',`Kernel 5.14.21-150400.24.81-default (${AP_HOST})`,'Last login: Mon May 05 18:31:02 2026 from 10.10.1.10'],'mu');
    apl(['',`SAP BASIS TRAINING TERMINAL ${APP_VERSION} — AP1 Server Simulator`,`SID: S4H  |  Instance: D00  |  Host: ${AP_HOST}  |  User: ${apUser}`,'SAP System Status: '+(sapOn?'RUNNING':'STOPPED')+'  |  SLES 15 SP4  |  Kernel 793','','\'help\' 를 입력하면 명령어 목록을 볼 수 있습니다.',''],'in');
  }else if(server==='ap2'){
    apl(['SUSE Linux Enterprise Server 15 SP4',`Kernel 5.14.21-150400.24.81-default (${AP2_HOST})`,'Last login: Mon May 05 18:32:15 2026 from 10.10.1.10'],'mu');
    apl(['',`SAP BASIS TRAINING TERMINAL ${APP_VERSION} — AP2 Server Simulator`,`SID: S4H  |  Instance: D01  |  Host: ${AP2_HOST}  |  User: ${ap2User}`,'SAP System Status: '+(sapOn?'RUNNING':'STOPPED')+'  |  SLES 15 SP4  |  Kernel 793','','\'help\' 를 입력하면 명령어 목록을 볼 수 있습니다.',''],'in');
  }else if(server==='db1'){
    apl(['SUSE Linux Enterprise Server 15 SP4',`Kernel 5.14.21-150400.24.81-default (${DB_HOST})`,'Last login: Mon May 05 18:35:10 2026 from 10.10.1.51'],'mu');
    apl(['',`SAP BASIS TRAINING TERMINAL ${APP_VERSION} — DB1 Server Simulator`,`SID: S4H  |  Instance: HDB00  |  Host: ${DB_HOST}  |  User: ${dbUser}`,'HANA Status: '+(dbOn?'RUNNING':'STOPPED')+'  |  SLES 15 SP4  |  HANA 2.00.067  |  Role: PRIMARY','','\'help\' 를 입력하면 명령어 목록을 볼 수 있습니다.',''],'in');
  }else if(server==='db2'){
    apl(['SUSE Linux Enterprise Server 15 SP4',`Kernel 5.14.21-150400.24.81-default (${DB2_HOST})`,'Last login: Mon May 05 18:36:20 2026 from 10.10.1.51'],'mu');
    apl(['',`SAP BASIS TRAINING TERMINAL ${APP_VERSION} — DB2 Server Simulator`,`SID: S4H  |  Instance: HDB00  |  Host: ${DB2_HOST}  |  User: ${db2User}`,'HANA Status: '+(dbOn?'RUNNING':'STOPPED')+'  |  SLES 15 SP4  |  HANA 2.00.067  |  Role: SECONDARY','','\'help\' 를 입력하면 명령어 목록을 볼 수 있습니다.',''],'in');
  }
}

/* ───────────────────────────────────────────
   페이저 (less/more)
─────────────────────────────────────────── */
function showPager(lines){
  pagerLines=lines;pagerPos=0;pagerActive=true;
  document.getElementById('pager').style.display='flex';
  showPagerPage();
}
function showPagerPage(){
  const chunk=20;
  pagerLines.slice(pagerPos,pagerPos+chunk).forEach(l=>ap(l));
  pagerPos+=chunk;
  document.getElementById('pg-info').textContent=`(${Math.min(pagerPos,pagerLines.length)}/${pagerLines.length}행)`;
  if(pagerPos>=pagerLines.length)pagerQuit();
}
function pagerNext(){if(pagerActive)showPagerPage();}
function pagerQuit(){
  pagerActive=false;
  document.getElementById('pager').style.display='none';
  pagerLines=[];pagerPos=0;
}

/* ───────────────────────────────────────────
   파일 메타데이터 (find -size / -mtime 용)
─────────────────────────────────────────── */
const FILE_META={
  '/usr/sap/S4H/HDB00/trace/indexserver_s4hdb01.30003.000.trc':{size_mb:152,mtime_days:5},
  '/usr/sap/S4H/D00/work/dev_w0':{size_mb:8,mtime_days:0},
  '/usr/sap/S4H/D00/work/dev_disp':{size_mb:3,mtime_days:0},
  '/usr/sap/S4H/D00/work/dev_icm':{size_mb:2,mtime_days:0},
  '/usr/sap/S4H/D00/work/dev_ms':{size_mb:1,mtime_days:0},
  '/usr/sap/S4H/D00/work/sapstart.log':{size_mb:0.5,mtime_days:0},
  '/usr/sap/S4H/SYS/profile/DEFAULT.PFL':{size_mb:0.1,mtime_days:30},
  '/usr/sap/S4H/SYS/profile/S4H_D00_s4happ01':{size_mb:0.1,mtime_days:30},
  '/usr/sap/trans/data/R000123.S4H':{size_mb:45,mtime_days:2},
  '/usr/sap/trans/data/R000124.S4H':{size_mb:12,mtime_days:1},
  '/usr/sap/trans/data/R000125.S4H':{size_mb:88,mtime_days:0},
  '/usr/sap/trans/data/R000126.S4H':{size_mb:220,mtime_days:0},
  '/usr/sap/trans/data/R000127.S4H':{size_mb:7,mtime_days:3},
  '/usr/sap/trans/cofiles/K000123.S4H':{size_mb:0.5,mtime_days:2},
  '/usr/sap/trans/cofiles/K000124.S4H':{size_mb:0.3,mtime_days:1},
  '/usr/sap/trans/cofiles/K000125.S4H':{size_mb:0.4,mtime_days:0},
  '/usr/sap/trans/cofiles/K000126.S4H':{size_mb:0.6,mtime_days:0},
  '/usr/sap/trans/cofiles/K000127.S4H':{size_mb:0.2,mtime_days:3},
  '/var/log/sap/sec_audit_20260507':{size_mb:1.0,mtime_days:1},
  '/var/log/sap/sec_audit_20260508':{size_mb:1.2,mtime_days:0},
  '/var/log/messages':{size_mb:5,mtime_days:0},
  '/hana/shared/S4H/HDB00/trace/indexserver_s4hdb01.30003.000.trc':{size_mb:152,mtime_days:5},
  '/hana/shared/S4H/HDB00/trace/nameserver_s4hdb01.30001.000.trc':{size_mb:24,mtime_days:5},
  '/usr/sap/S4H/HDB00/trace/backup.log':{size_mb:2,mtime_days:1},
};
// AP2(D01/s4happ02)·DB2(s4hdb02) 파생 경로에도 동일 메타 적용
Object.keys(FILE_META).forEach(k=>{
  [_toAp2(k),_toDb2(k)].forEach(k2=>{if(k2!==k&&!FILE_META[k2])FILE_META[k2]=FILE_META[k];});
});

/* ───────────────────────────────────────────
   명령어별 처리 함수
─────────────────────────────────────────── */
function doGrep(pattern,filePath,opts){
  const target=rp(filePath);
  let content=FILES[target];
  if(!content){
    if(FS[target])return ap(`grep: ${filePath}: Is a directory`,'er');
    if(!isFile(target))return ap(`grep: ${filePath}: No such file or directory`,'er');
    content='';
  }
  const invert=opts.includes('v'),ci=opts.includes('i'),linenum=opts.includes('n');
  let re;
  try{re=new RegExp(pattern,ci?'i':'');}
  catch(e){ap(`grep: invalid regex '${pattern}': ${e.message}`,'er');return;}
  const matched=content.split('\n').filter(l=>invert?!re.test(l):re.test(l));
  if(opts.includes('c')){ap(String(matched.length));return;} // -c: 일치 행 수만 출력
  if(!matched.length){ap('(일치하는 행 없음)','mu');return;}
  matched.forEach((l,i)=>{
    const isErr=/(ERROR|FAIL)/i.test(l),isWarn=/WARN/i.test(l);
    ap(linenum?`${i+1}:${l}`:l,isErr?'er':isWarn?'wa':'');
  });
}

function doTail(args){
  let n=20,follow=false,file='';
  for(let i=0;i<args.length;i++){
    if(args[i]==='-f')follow=true;
    else if(args[i]==='-n')n=parseInt(args[++i])||20;
    else if(/^-\d+$/.test(args[i]))n=parseInt(args[i].slice(1));
    else file=args[i];
  }
  const target=rp(file);
  const content=FILES[target];
  if(!content){
    if(!isFile(target))ap(`tail: ${file}: No such file or directory`,'er');
    return;
  }
  content.split('\n').slice(-n).forEach(l=>{ap(l,/(ERROR|FAIL)/i.test(l)?'er':'');});
  if(follow){
    ap('(tail -f 시뮬레이션: 실시간 추적 중... Ctrl+C 로 종료)','wa');
    let cnt=0;
    const isDB=activeTab==='db';
    const msgs=isDB?[
      `[3${Math.floor(4765+cnt)}]{-1}[-1/-1] 2026-05-08 09:4${cnt}:00.000000 i nameserver     RowEngine.cc : processing query`,
      `[3${Math.floor(4890+cnt)}]{-1}[-1/-1] 2026-05-08 09:4${cnt}:01.000000 i indexserver    AttributeEngine.cc : memory delta merge started`,
      `[3${Math.floor(4890+cnt)}]{-1}[-1/-1] 2026-05-08 09:4${cnt}:02.000000 i indexserver    AttributeEngine.cc : delta merge complete`,
    ]:[
      `M  Wed May 07 09:4${cnt}:00 2026`,
      `M  ThRqNew: new request from ICM (client 10.10.1.10)`,
      `M  ThVBEnd: WP back to free state (type DIA, no.${cnt%6})`,
    ];
    if(activeTailTid){clearInterval(activeTailTid);activeTailTid=null;}
    activeTailTid=setInterval(()=>{
      cnt++;
      ap(msgs[cnt%msgs.length],'mu');
      document.getElementById('output').scrollTop=99999;
      if(cnt>=6){clearInterval(activeTailTid);activeTailTid=null;}
    },1200);
  }
}

function doFind(args){
  let path='.',name='',type='',sizeOp='',sizeMb=0,mtimeOp='',mtimeDays=0;
  for(let i=0;i<args.length;i++){
    const a=args[i];
    if(a==='-name')name=args[++i]||'';
    else if(a==='-type')type=args[++i]||'';
    else if(a==='-size'){
      const sv=args[++i]||'';
      const m=sv.match(/^([+-]?)(\d+(?:\.\d+)?)([kKmMgG]?)$/);
      if(m){sizeOp=m[1]||'=';sizeMb=parseFloat(m[2])*(m[3].toLowerCase()==='g'?1024:m[3].toLowerCase()==='k'?1/1024:1);}
    }else if(a==='-mtime'){
      const mv=args[++i]||'';
      const m=mv.match(/^([+-]?)(\d+)$/);
      if(m){mtimeOp=m[1]||'=';mtimeDays=parseInt(m[2]);}
    }else if(!a.startsWith('-'))path=a;
  }
  const base=rp(path),results=[];
  function matchSize(full,isDir){
    if(!sizeOp)return true;
    if(isDir){const mb=0.004;if(sizeOp==='+')return mb>sizeMb;if(sizeOp==='-')return mb<sizeMb;return false;}
    const m=FILE_META[full];
    const mb=m?m.size_mb:0.5; // 메타 없으면 기본값
    if(sizeOp==='+')return mb>sizeMb;
    if(sizeOp==='-')return mb<sizeMb;
    return Math.round(mb)===Math.round(sizeMb);
  }
  function matchMtime(full,isDir){
    if(!mtimeOp)return true;
    if(isDir)return false; // 디렉토리는 mtime 필터에서 제외
    const m=FILE_META[full];
    const d=m?m.mtime_days:5;
    if(mtimeOp==='+')return d>mtimeDays;
    if(mtimeOp==='-')return d<mtimeDays;
    return d===mtimeDays;
  }
  function walk(dir){
    (FS[dir]||[]).forEach(e=>{
      const full=(dir==='/'?'':dir)+'/'+e;
      const isDir=!!FS[full];
      // glob 와일드카드(* ?)는 이스케이프 제외, 나머지 regex 메타문자만 이스케이프
      const escaped=name.replace(/[.+^${}()|[\]\\]/g,'\\$&');
      const mName=!name||new RegExp('^'+escaped.replace(/\*/g,'.*').replace(/\?/g,'.')+'$').test(e);
      const mType=!type||(type==='d'&&isDir)||(type==='f'&&!isDir);
      const mSize=matchSize(full,isDir);
      const mMtime=matchMtime(full,isDir);
      if(mName&&mType&&mSize&&mMtime)results.push(full);
      if(isDir)walk(full);
    });
  }
  walk(base);
  if(!results.length)ap('(검색 결과 없음)','mu');
  else results.forEach(r=>ap(r));
}

function doVi(args){
  if(!args[0])return ap('사용법: vi <파일>','wa');
  const target=rp(args[0]),content=FILES[target];
  if(FS[target])return ap(`vi: ${args[0]}: Is a directory`,'er');
  if(!content&&!isFile(target))return ap(`vi: ${args[0]}: No such file or directory`,'er');
  ap(`"${args[0]}" (읽기 전용 — 시뮬레이터)`,'wa');
  ap('─'.repeat(50),'mu');
  if(content)content.split('\n').forEach((l,i)=>ap(`${String(i+1).padStart(3)}  ${l}`));
  else ap('(내용 없음)','mu');
  ap('─'.repeat(50),'mu');
  ap(`"${args[0]}" ${(content||'').split('\n').length}L  (읽기전용)  :q 종료`,'mu');
}

// sort/uniq/cut/sed/awk 를 "파일 인자"로 실행 — 마지막 인자의 파일을 읽어 파이프 필터와 같은 구현(applyFilter)에 넘긴다
function runFileFilter(cmd,args){
  const last=args[args.length-1];
  const pos=args.filter(x=>!x.startsWith('-')).length;
  const needs=cmd==='awk'||cmd==='sed'?2:1;   // awk/sed 는 첫 인자가 프로그램
  if(last===undefined||last.startsWith('-')||!isFile(rp(last))){
    if(last!==undefined&&!last.startsWith('-')&&FS[rp(last)])return ap(`${cmd}: ${last}: Is a directory`,'er');
    if(cmd!=='cut'&&pos>=needs)return ap(`${cmd}: ${last}: No such file or directory`,'er');
    cmdHelp(cmd);return;
  }
  const lines=(FILES[rp(last)]||'').split('\n').map(t=>({text:t,cls:''}));
  const res=applyFilter({cmd,args:args.slice(0,-1)},lines);
  if(res.error)return ap(res.error,res.cls);
  res.lines.forEach(l=>ap(l.text,l.cls));
}

/* ───────────────────────────────────────────
   공유 데이터 헬퍼
─────────────────────────────────────────── */
// Work Process 공유 데이터 (dpmon + ABAPGetWPTable 공유)
const WP_DATA=[
  {no:' 0',ty:'DIA', pid:'28473',st:'Wait', cpu:'0.02',time:'1:25',prg:'',        cl:'000',usr:''},
  {no:' 1',ty:'DIA', pid:'28474',st:'Wait', cpu:'0.12',time:'2:41',prg:'SAPMV45A',cl:'100',usr:'TESTUSER'},
  {no:' 2',ty:'DIA', pid:'28475',st:'Run',  cpu:'1.82',time:'0:04',prg:'RSBDCSUB',cl:'100',usr:'BASISADM'},
  {no:' 3',ty:'DIA', pid:'28476',st:'Wait', cpu:'0.01',time:'1:25',prg:'',        cl:'000',usr:''},
  {no:' 4',ty:'DIA', pid:'28477',st:'PRIV', cpu:'0.44',time:'8:12',prg:'',        cl:'100',usr:'DEVUSER'},
  {no:' 5',ty:'DIA', pid:'28478',st:'Wait', cpu:'0.01',time:'1:25',prg:'',        cl:'000',usr:''},
  {no:' 6',ty:'BTC', pid:'28479',st:'Wait', cpu:'0.00',time:'0:00',prg:'',        cl:'000',usr:''},
  {no:' 7',ty:'BTC', pid:'28480',st:'Run',  cpu:'0.55',time:'0:12',prg:'RSSNAPDL',cl:'000',usr:''},
  {no:' 8',ty:'BTC', pid:'28481',st:'Wait', cpu:'0.00',time:'0:00',prg:'',        cl:'000',usr:''},
  {no:' 9',ty:'SPO', pid:'28482',st:'Wait', cpu:'0.00',time:'0:00',prg:'',        cl:'000',usr:''},
  {no:'10',ty:'SPO', pid:'28483',st:'Wait', cpu:'0.00',time:'0:00',prg:'',        cl:'000',usr:''},
  {no:'11',ty:'UPD', pid:'28484',st:'Wait', cpu:'0.00',time:'0:00',prg:'',        cl:'000',usr:''},
  {no:'12',ty:'UPD2',pid:'28485',st:'Wait', cpu:'0.00',time:'0:00',prg:'',        cl:'000',usr:''},
];

// AP 서버 공통 환경변수 (env 명령어 + sapcontrol GetEnvironment 공유)
const getApEnv=()=>{
  const inst=activeServer==='ap2'?'D01':'D00';
  const nr=activeServer==='ap2'?'01':'00';
  return[
    'SAPSYSTEMNAME=S4H',`SAPSYSTEM=${nr}`,`SAPGLOBALHOST=${HOST}`,
    `DIR_LIBRARY=/usr/sap/S4H/${inst}/exe`,`DIR_CT_RUN=/usr/sap/S4H/${inst}/exe`,
    `DIR_EXECUTABLE=/usr/sap/S4H/${inst}/exe`,`SAPLOCALHOSTFULL=${HOST}.corp.com`,
    'dbs_hdb_dbhost=s4hdb01.corp.com','dbs_hdb_dbname=S4H','dbs_hdb_schema=SAPABAP1',
    `PATH=/usr/sap/S4H/${inst}/exe:/usr/local/bin:/usr/bin:/bin`,
    'SHELL=/bin/bash','LANG=en_US.UTF-8',
  ];
};

// 현재 서버·사용자의 전체 환경변수 (env / echo $VAR 공용)
function getEnvList(){
  const common=[`USER=${user}`,`HOME=${homeOf(user)}`,`HOSTNAME=${HOST}`];
  if(activeTab==='db')return[
    'SAPSYSTEMNAME=S4H','SAPSYSTEM=00',`SAPGLOBALHOST=${HOST}`,
    'HDB_NR=00','HANA_SID=S4H',
    'DIR_INSTANCE=/usr/sap/S4H/HDB00',
    'DIR_EXECUTABLE=/usr/sap/S4H/HDB00/exe',
    'SECUDIR=/usr/sap/S4H/HDB00/exe/sec',
    'PATH=/usr/sap/S4H/HDB00/exe:/hana/shared/S4H/hdbclient:/usr/local/bin:/usr/bin:/bin',
    'SHELL=/bin/bash','LANG=en_US.UTF-8',
    'LD_LIBRARY_PATH=/usr/sap/S4H/HDB00/exe',
    'HDBSQL_PATH=/hana/shared/S4H/hdbclient',
    ...common,
  ];
  return[...getApEnv(),...common];
}

// AP 인스턴스 정보 (AP1=D00/NR 00, AP2=D01/NR 01)
function apInst(server=activeServer){
  return server==='ap2'
    ?{name:'D01',nr:'01',host:AP2_HOST,profile:'S4H_D01_s4happ02'}
    :{name:'D00',nr:'00',host:AP_HOST,profile:'S4H_D00_s4happ01'};
}

// AP2/DB2 화면일 때 AP1/DB1 기준 문자열(D00·s4happ01·s4hdb01)을 해당 서버 값으로 치환
function srvFix(s){return activeServer==='ap2'?_toAp2(s):activeServer==='db2'?_toDb2(s):s;}

// 호스트명(FQDN 포함) → 서버 키
const HOST_INFO={
  s4happ01:{server:'ap1',ip:'10.10.1.51'},
  s4hdb01: {server:'db1',ip:'10.10.1.52'},
  s4happ02:{server:'ap2',ip:'10.10.1.53'},
  s4hdb02: {server:'db2',ip:'10.10.1.54'},
};
function hostInfo(host){
  const short=host.replace(/\.corp\.com$/,'');
  const h=HOST_INFO[short];
  return h?{...h,short,fqdn:short+'.corp.com'}:null;
}

// 서버에서 LISTEN 중인 TCP 포트 (netstat/ss/lsof/telnet 공용 — 서버별 기동 상태 연동)
//  - sshd, sapstartsrv(5<NR>13)는 인스턴스 정지 중에도 LISTEN
//  - DB2(Secondary, logreplay)는 SQL 포트(3<NR>13/15)를 열지 않음
function getListeners(server=activeServer){
  const r=[{port:22,pid:512,prog:'sshd',user:'root'}];
  const a=(port,pid,prog)=>r.push({port,pid,prog,user:'s4hadm'});
  if(server==='db1'||server==='db2'){
    a(50013,34760,'sapstartsrv');
    if(server==='db1'?db1On:db2On){
      a(30001,34766,'hdbnameserver');a(30003,34890,'hdbindexserver');a(30010,34767,'hdbpreprocessor');
      if(server==='db1'){a(30013,34766,'hdbnameserver');a(30015,34890,'hdbindexserver');a(30017,34891,'hdbstatisticsserver');a(30040,34892,'hdbwebdispatcher');}
    }
  }else if(server==='ap2'){
    a(50113,28470,'sapstartsrv');
    if(ap2On){a(3201,28472,'dw.sapS4H_D01');a(3301,28483,'gwrd');a(8000,28490,'icman');a(44300,28490,'icman');}
  }else{
    a(50013,28470,'sapstartsrv');a(50113,28460,'sapstartsrv');
    if(ap1On){a(3200,28472,'dw.sapS4H_D00');a(3300,28483,'gwrd');a(3600,28465,'ms.sapS4H_ASCS01');a(8000,28490,'icman');a(8100,28465,'ms.sapS4H_ASCS01');a(44300,28490,'icman');}
  }
  return r;
}

