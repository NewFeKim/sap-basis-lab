/* ───────────────────────────────────────────
   명령행 파싱 — 토크나이저 / 파이프 / 리다이렉션
─────────────────────────────────────────── */

// 공백으로 토큰 분리. '…' "…" 안의 공백·특수문자는 한 토큰으로 묶고 따옴표는 제거한다.
//   find . -name "*.log"   → ['find','.','-name','*.log']
//   hdbsql … "SELECT * FROM M_SERVICES" → […,'SELECT * FROM M_SERVICES']
function tokenize(str){
  const toks=[];
  let cur='',quote='',started=false;
  for(const ch of str){
    if(quote){
      if(ch===quote)quote='';else cur+=ch;
    }else if(ch==='"'||ch==="'"){
      quote=ch;started=true;          // 빈 문자열 "" 도 토큰으로 인정
    }else if(/\s/.test(ch)){
      if(cur||started){toks.push(cur);cur='';started=false;}
    }else cur+=ch;
  }
  if(cur||started)toks.push(cur);
  return toks;
}

// 따옴표 밖에 있는 구분 문자로만 분할 (따옴표 안의 | 는 정규식 OR 로 보존)
function splitUnquoted(str,sep){
  const parts=[];
  let cur='',quote='';
  for(const ch of str){
    if(quote){cur+=ch;if(ch===quote)quote='';}
    else if(ch==='"'||ch==="'"){quote=ch;cur+=ch;}
    else if(ch===sep){parts.push(cur);cur='';}
    else cur+=ch;
  }
  parts.push(cur);
  return parts;
}

function parsePipe(input){
  return splitUnquoted(input,'|').map(s=>{const t=tokenize(s);return{cmd:t[0]||'',args:t.slice(1)};});
}

// 출력 리다이렉션 탐지: 따옴표 밖 + 앞이 공백인 > / >> 뒤에 대상 토큰이 정확히 1개일 때만 인정.
//   SQL 의 "… WHERE PORT > 30000" 이나 -p <password> 는 리다이렉션이 아니다.
function parseRedirect(input){
  let quote='',pos=-1;
  for(let i=0;i<input.length;i++){
    const ch=input[i];
    if(quote){if(ch===quote)quote='';continue;}
    if(ch==='"'||ch==="'"){quote=ch;continue;}
    if(ch==='>'&&i>0&&/\s/.test(input[i-1]))pos=i;   // 마지막 후보를 사용
  }
  if(pos<0)return null;
  const append=input[pos+1]==='>';
  const target=tokenize(input.slice(pos+(append?2:1)));
  if(target.length!==1||!target[0])return null;
  return{cmd:input.slice(0,pos).trim(),op:append?'>>':'>',file:target[0]};
}

// 리다이렉션 대상 파일에 기록 (세션 내 가상 파일시스템). 성공 시 true.
function writeRedirect(red,texts){
  const target=rp(red.file);
  if(target==='/dev/null')return true;
  const par=target.split('/').slice(0,-1).join('/')||'/';
  const name=target.split('/').pop();
  if(FS[target]){ap(`bash: ${red.file}: Is a directory`,'er');return false;}
  if(!FS[par]){ap(`bash: ${red.file}: No such file or directory`,'er');return false;}
  // 시뮬레이터 데이터 보호: /tmp 와 홈 디렉터리에만 쓰기 허용
  const home=homeOf(user);
  if(!(par==='/tmp'||par.startsWith('/tmp/')||par===home||par.startsWith(home+'/'))){
    ap(`bash: ${red.file}: Permission denied`,'er');
    ap('(시뮬레이터: 리다이렉션은 /tmp 와 홈 디렉터리(~)에만 저장할 수 있습니다)','mu');
    return false;
  }
  const body=texts.join('\n');
  FILES[target]=red.op==='>>'&&FILES[target]?FILES[target]+'\n'+body:body;
  if(!FS[par].includes(name))FS[par].push(name);
  ap(`(${texts.length}행을 ${target} 에 ${red.op==='>>'?'추가':'저장'} — cat ${red.file} 로 확인)`,'mu');
  return true;
}

// 파이프 필터 1단계 적용. 반환: {lines} | {pager:true,lines} | {error,cls}
const PIPE_FILTERS=['grep','egrep','sort','uniq','wc','head','tail','cat','less','more'];
function applyFilter(f,lines){
  const a=f.args;
  const isOpt=x=>/^-[a-zA-Z]+$/.test(x);
  const opt=ch=>a.some(x=>isOpt(x)&&x.includes(ch));
  const count=def=>{   // -n N | -nN | -N
    for(let i=0;i<a.length;i++){
      if(a[i]==='-n'&&/^\d+$/.test(a[i+1]||''))return parseInt(a[i+1],10);
      const m=a[i].match(/^-n?(\d+)$/);
      if(m)return parseInt(m[1],10);
    }
    return def;
  };
  const plain=t=>({text:t,cls:''});
  switch(f.cmd){
    case 'grep':case 'egrep':{
      const pat=a.find(x=>!isOpt(x));
      if(pat===undefined)return{error:'사용법: … | grep [-i|-v|-c|-n] <pattern>',cls:'wa'};
      let re;
      try{re=new RegExp(pat,opt('i')?'i':'');}
      catch(e){return{error:`grep: invalid regex '${pat}': ${e.message}`,cls:'er'};}
      const invert=opt('v'),out=[];
      lines.forEach((l,i)=>{
        if(re.test(l.text)===invert)return;
        out.push({text:opt('n')?`${i+1}:${l.text}`:l.text,
          cls:/(ERROR|FAIL)/i.test(l.text)?'er':/WARN/i.test(l.text)?'wa':l.cls});
      });
      return{lines:opt('c')?[plain(String(out.length))]:out};
    }
    case 'sort':{
      let out=[...lines].sort(opt('n')
        ?(x,y)=>(parseFloat(x.text)||0)-(parseFloat(y.text)||0)
        :(x,y)=>x.text.localeCompare(y.text));
      if(opt('r'))out.reverse();
      if(opt('u'))out=out.filter((l,i)=>i===0||l.text!==out[i-1].text);
      return{lines:out};
    }
    case 'uniq':{   // 실제 uniq 처럼 "인접한" 중복만 제거 (-c: 횟수 표시)
      const groups=[];
      lines.forEach(l=>{
        const last=groups[groups.length-1];
        if(last&&last.line.text===l.text)last.n++;else groups.push({line:l,n:1});
      });
      return{lines:groups.map(g=>opt('c')?plain(`${String(g.n).padStart(7)} ${g.line.text}`):g.line)};
    }
    case 'wc':{
      const nl=lines.length;
      const nw=lines.reduce((s,l)=>s+l.text.split(/\s+/).filter(Boolean).length,0);
      const nc=lines.reduce((s,l)=>s+l.text.length+1,0);
      if(opt('l'))return{lines:[plain(String(nl))]};
      if(opt('w'))return{lines:[plain(String(nw))]};
      if(opt('c'))return{lines:[plain(String(nc))]};
      return{lines:[plain(`${String(nl).padStart(7)} ${String(nw).padStart(7)} ${String(nc).padStart(7)}`)]};
    }
    case 'head':return{lines:lines.slice(0,count(10))};
    case 'tail':{const n=count(10);return{lines:n>0?lines.slice(-n):[]};}
    case 'cat':return{lines};
    case 'less':case 'more':return{pager:true,lines};
    default:
      return CMDS[f.cmd]
        ?{error:`(시뮬레이터: 파이프 뒤 '${f.cmd}' 는 지원하지 않습니다 — 지원 필터: ${PIPE_FILTERS.join(', ')})`,cls:'wa'}
        :{error:`bash: ${f.cmd}: command not found`,cls:'er'};
  }
}

function rc(input){
  input=input.trim();
  if(!input)return;
  if(pagerActive){pagerNext();return;}
  hist.push(input);hidx=hist.length;
  apc(input);

  // 명령 실행 후 퀴즈 검증 (cmd 즉시 / state 는 setSapState·setDbState 가 직접 통지 + 2초 뒤 보조 확인)
  const quizHook=()=>{
    if(typeof QuizEngine==='undefined')return;
    QuizEngine.onCmd(input);
    setTimeout(()=>QuizEngine.onState(),2000);
  };

  // 2>&1, 2>/dev/null 은 의미 없이 허용
  const cleaned=input.replace(/\s+2>(&1|\/dev\/null)(?=\s|$)/g,'');
  const red=parseRedirect(cleaned);
  const segs=parsePipe(red?red.cmd:cleaned);
  if(segs.some(s=>!s.cmd)){ap("bash: syntax error near unexpected token `|'",'er');return;}
  const main=segs[0],filters=segs.slice(1);

  if(!CMDS[main.cmd]){
    ap(`bash: ${main.cmd}: command not found`,'er');
    ap("힌트: 'help' 를 입력하면 사용 가능한 명령어 목록을 볼 수 있습니다.",'mu');
    return;
  }

  // 단일 명령
  if(!filters.length&&!red){
    CMDS[main.cmd](main.args);
    quizHook();
    return;
  }

  // 파이프/리다이렉션: 주 명령의 출력을 캡처 → 필터를 왼쪽부터 차례로 적용 → 화면(또는 파일)으로
  const mainCmd=(main.cmd==='less'||main.cmd==='more')&&filters.length?'cat':main.cmd; // 파이프 앞의 less 는 cat 처럼
  _capture=[];
  let lines;
  try{CMDS[mainCmd](main.args);}
  finally{lines=_capture;_capture=null;}

  let usePager=false;
  for(const f of filters){
    const res=applyFilter(f,lines);
    if(res.error){ap(res.error,res.cls);return;}
    lines=res.lines;
    if(res.pager){usePager=true;break;}
  }

  if(red)writeRedirect(red,lines.map(l=>l.text));
  else if(usePager)showPager(lines.map(l=>l.text));
  else lines.forEach(l=>ap(l.text,l.cls));
  quizHook();
}

/* ───────────────────────────────────────────
   키보드 이벤트
─────────────────────────────────────────── */
document.getElementById('ci').addEventListener('keydown',e=>{
  if(e.key==='Enter'){
    if(pagerActive)pagerNext();
    else{rc(e.target.value);e.target.value='';}
  }else if(e.key==='ArrowUp'){
    e.preventDefault();
    if(hidx>0){hidx--;e.target.value=hist[hidx]||'';}
  }else if(e.key==='ArrowDown'){
    e.preventDefault();
    if(hidx<hist.length-1){hidx++;e.target.value=hist[hidx]||'';}
    else{hidx=hist.length;e.target.value='';}
  }else if(e.key==='Tab'){
    e.preventDefault();
    const val=e.target.value.trim(),parts=val.split(/\s+/);
    if(parts.length>=1){
      const partial=parts[parts.length-1];
      const baseDir=partial.includes('/')?partial.split('/').slice(0,-1).join('/')||'/':'';
      const base=rp(baseDir||''),frag=partial.split('/').pop();
      let matches=(FS[base]||[]).filter(x=>x.startsWith(frag));
      // 첫 단어(경로 아님)는 명령어 이름 완성
      if(parts.length===1&&!partial.includes('/')&&frag)matches=Object.keys(CMDS).filter(x=>x.startsWith(frag));
      if(matches.length===1){
        parts[parts.length-1]=(baseDir?baseDir+'/':'')+matches[0];
        e.target.value=parts.join(' ');
      }else if(matches.length>1){apc(val);ap(matches.join('   '));}
    }
  }else if(e.ctrlKey&&e.key==='l'){e.preventDefault();CMDS.clear();}
  else if(e.ctrlKey&&e.key==='c'){
    ap('^C','mu');e.target.value='';
    if(pagerActive)pagerQuit();
    if(activeTailTid){clearInterval(activeTailTid);activeTailTid=null;ap('(tail -f 종료)','mu');}
  }
  else if(e.key===' '&&pagerActive){e.preventDefault();pagerNext();}
  else if(e.key==='q'&&pagerActive){e.preventDefault();pagerQuit();}
});

/* ───────────────────────────────────────────
   초기 화면
─────────────────────────────────────────── */
apl([
  'SUSE Linux Enterprise Server 15 SP4',
  `Kernel 5.14.21-150400.24.81-default (${AP_HOST})`,
  'Last login: Mon May 05 18:31:02 2026 from 10.10.1.10',
],'mu');
apl([
  '',
  `SAP BASIS TRAINING TERMINAL ${APP_VERSION} — AP Server Simulator`,
  `SID: S4H  |  Instance: D00  |  Host: ${AP_HOST}  |  User: ${user}`,
  'SAP System Status: RUNNING  |  SLES 15 SP4  |  Kernel 793',
  '',
  `퀴즈: ${QUIZZES.length}개 시나리오 (우상단 📝 퀴즈 버튼)  |  'help' 로 명령어 목록`,
  '',
],'in');
up();
