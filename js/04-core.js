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
// 명령이 종료 코드를 직접 지정할 때 사용 (예: systemReplicationStatus.py 의 15=ACTIVE). rc() 가 매 명령 전에 null 로 초기화
let _cmdRc=null;
function setRc(n){_cmdRc=n;}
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

// 예전 시뮬레이터 경로 호환: /usr/sap/S4H/HDB00/trace → /usr/sap/S4H/HDB00/<호스트>/trace (실제 HANA 트레이스 위치)
function aliasPath(p){
  if(activeTab!=='db')return p;
  const m=p.match(/^\/usr\/sap\/S4H\/HDB00\/trace(\/.*)?$/);
  return m?`/usr/sap/S4H/HDB00/${HOST}/trace${m[1]||''}`:p;
}
function rp(p){return aliasPath(_rp(p));}
function _rp(p){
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
//  - AP 탭의 dbOn 은 "접속할 수 있는 DB 가 있는가"(dbAvail), DB 탭의 dbOn 은 그 호스트의 HANA 인스턴스 기동 여부
function _syncActiveFlags(){
  sapOn=activeServer==='ap2'?ap2On:ap1On;
  dbOn=activeTab==='db'?(activeServer==='db2'?db2On:db1On):dbAvail();
}

// 해당 DB 호스트의 HSR 역할 / 인스턴스 기동 여부
function dbRole(server=activeServer){return srRole[server==='db2'?'db2':'db1'];}
function dbUp(server=activeServer){return server==='db2'?db2On:db1On;}
// ABAP 이 접속할 수 있는 DB 가 있는가 — Primary 역할 사이트가 기동 중이고 테넌트(indexserver)가 정상일 때.
// 단일 모드에는 DB1 만 존재한다.
function dbAvail(){
  if(srRole.db1==='primary'&&db1On&&!faults.hanaSvcFail)return true;
  return haMode&&srRole.db2==='primary'&&db2On;
}
// Primary 사이트의 호스트명 (없으면 DB1)
function primaryHost(){return haMode&&srRole.db2==='primary'&&srRole.db1!=='primary'?DB2_HOST:DB_HOST;}
// 복제가 정상 동작 중인가 — Primary·Secondary 가 각각 하나이고 둘 다 기동 중
function replActive(){
  const r=[srRole.db1,srRole.db2];
  return haMode&&r.includes('primary')&&r.includes('secondary')&&db1On&&db2On&&!faults.hanaSvcFail;
}

// 기동 상태 변경 — 반드시 이 함수로만 변경한다.
// 비동기(setTimeout) 완료 시점에 다른 서버로 전환돼 있어도 명령을 실행한 서버에 반영된다.
function setSapState(server,on){
  if(server==='ap2')ap2On=on; else ap1On=on;
  _stateChanged();
}
function setDbState(server,on){
  if(server==='db2')db2On=on; else db1On=on;
  _stateChanged();
}
// ASCS01(메시지 서버·엔큐 서버) 기동 상태
function setAscsState(on){ascsOn=on;_stateChanged();}

/* ── 장애 주입 ─────────────────────────────── */
// name: diskFull | memLow | wpCrash | hanaSvcFail | startsrvDown
function hasFault(name){
  if(name==='diskFull')return diskFullSim;
  if(name==='memLow')return memLowSim;
  return!!faults[name];
}
function setFault(name,on){
  if(name==='diskFull')diskFullSim=on;
  else if(name==='memLow')memLowSim=on;
  else if(name in faults)faults[name]=on;
  else return false;
  _stateChanged();
  return true;
}
function clearFaults(){
  diskFullSim=false;memLowSim=false;_hsfCauseFixed=false;
  Object.keys(faults).forEach(k=>faults[k]=false);
  _stateChanged();
}
// 퀴즈 시작 시: 이전 실습이 남긴 장애·역할을 기본값으로 되돌린다 (기동 상태 플래그는 건드리지 않음)
function resetSimExtras(){
  srRole={db1:'primary',db2:'secondary'};
  ascsOn=true;ipcLeft=false;
  if(typeof kernelReset==='function')kernelReset();   // 커널 패치 실습이 바꾼 파일·레벨
  clearFaults();
  if(typeof syncSrConfig==='function')syncSrConfig();
}
// 상태 변경 공통 후처리: 화면용 플래그 동기화 → 로그 덧붙임 갱신 → 퀴즈 통지
function _stateChanged(){
  _syncActiveFlags();
  syncOverlays();
  if(typeof QuizEngine!=='undefined')QuizEngine.onState();
}

// 퀴즈 판정·점검용 상태 조회 (expect.key / goalState 의 키)
function simState(key){
  switch(key){
    case 'sapOn':return sapOn;
    case 'dbOn':return dbOn;
    case 'ascsOn':return ascsOn;
    case 'tab':return activeTab;
    case 'server':return activeServer;
    case 'dbAvail':return dbAvail();
    case 'replActive':return replActive();
    case 'ipcLeft':return ipcLeft;
  }
  if(key.startsWith('fault.'))return hasFault(key.slice(6));
  if(key.startsWith('srRole.'))return srRole[key.slice(7)];
  // 커널 패치: kernel.inst / kernel.instDb (인스턴스 디렉터리), kernel.central / kernel.centralDb (중앙), kernel.root (saproot.sh 적용)
  if(key==='kernel.inst')return kdirs[KDIR_INST].exe;
  if(key==='kernel.instDb')return kdirs[KDIR_INST].db;
  if(key==='kernel.central')return(kdirs[KDIR_CENTRAL]||{}).exe;
  if(key==='kernel.centralDb')return(kdirs[KDIR_CENTRAL]||{}).db;
  if(key==='kernel.root')return kRootDone;
  if(key==='kernel.sux')return kSux.own&&kSux.suid;          // 인스턴스 디렉터리 sapuxuserchk 의 root 소유 + s-bit
  if(key==='kernel.consistent')return typeof kdirs[KDIR_INST].exe==='number'&&kdirs[KDIR_INST].exe===kdirs[KDIR_INST].db;
  return undefined;
}

/* ── 로그 덧붙임(overlay) ─────────────────────
   장애·상태에 따라 트레이스/로그 파일 끝에 행을 덧붙였다가, 조건이 풀리면 원래 내용으로 되돌린다.
   항목: {id, files:()=>FILES_AP|FILES_DB…, path, cond:()=>bool, text}  — 등록은 LOG_OVERLAYS.push(…) */
const LOG_OVERLAYS=[];
const _ovOn={};
function syncOverlays(){
  LOG_OVERLAYS.forEach(o=>{
    const want=!!o.cond(),F=o.files();
    if(want===!!_ovOn[o.id])return;
    if(want){
      _ovOn[o.id]={had:Object.prototype.hasOwnProperty.call(F,o.path),orig:F[o.path]};
      F[o.path]=(F[o.path]?F[o.path]+'\n':'')+o.text;
    }else{
      if(_ovOn[o.id].had)F[o.path]=_ovOn[o.id].orig;else delete F[o.path];
      delete _ovOn[o.id];
    }
  });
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
  // 모드가 바뀌면 HSR 역할을 기본값(DB1 Primary / DB2 Secondary)으로 되돌린다 — 단일 모드에는 DB1 만 보이므로
  srRole={db1:'primary',db2:'secondary'};
  syncSrConfig();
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
    apl(['',`SAP BASIS TRAINING TERMINAL ${APP_VERSION} — DB1 Server Simulator`,`SID: S4H  |  Instance: HDB00  |  Host: ${DB_HOST}  |  User: ${dbUser}`,'HANA Status: '+(dbOn?'RUNNING':'STOPPED')+'  |  SLES 15 SP4  |  HANA 2.00.067  |  Role: '+dbRole('db1').toUpperCase(),'','\'help\' 를 입력하면 명령어 목록을 볼 수 있습니다.',''],'in');
  }else if(server==='db2'){
    apl(['SUSE Linux Enterprise Server 15 SP4',`Kernel 5.14.21-150400.24.81-default (${DB2_HOST})`,'Last login: Mon May 05 18:36:20 2026 from 10.10.1.51'],'mu');
    apl(['',`SAP BASIS TRAINING TERMINAL ${APP_VERSION} — DB2 Server Simulator`,`SID: S4H  |  Instance: HDB00  |  Host: ${DB2_HOST}  |  User: ${db2User}`,'HANA Status: '+(dbOn?'RUNNING':'STOPPED')+'  |  SLES 15 SP4  |  HANA 2.00.067  |  Role: '+dbRole('db2').toUpperCase(),'','\'help\' 를 입력하면 명령어 목록을 볼 수 있습니다.',''],'in');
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
  '/sapmnt/S4H/kernel_patch/SAPEXE_200-70007807.SAR':{size_mb:412,mtime_days:2},
  '/sapmnt/S4H/kernel_patch/SAPEXEDB_200-70007806.SAR':{size_mb:63,mtime_days:2},
  '/sapmnt/S4H/kernel_patch/SAPCAR':{size_mb:4.6,mtime_days:2},
  '/usr/sap/S4H/HDB00/s4hdb01/trace/indexserver_s4hdb01.30003.000.trc':{size_mb:152,mtime_days:5},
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
  '/usr/sap/S4H/HDB00/s4hdb01/trace/backup.log':{size_mb:2,mtime_days:1},
  '/hana/data/S4H/mnt00001/hdb00001/datavolume_0000.dat':{size_mb:2048,mtime_days:0},
  '/hana/data/S4H/mnt00001/hdb00003.00003/datavolume_0000.dat':{size_mb:47104,mtime_days:0},
};
// AP2(D01/s4happ02)·DB2(s4hdb02) 파생 경로에도 동일 메타 적용
Object.keys(FILE_META).forEach(k=>{
  [_toAp2(k),_toDb2(k)].forEach(k2=>{if(k2!==k&&!FILE_META[k2])FILE_META[k2]=FILE_META[k];});
});

/* ───────────────────────────────────────────
   명령어별 처리 함수
─────────────────────────────────────────── */
// grep 패턴 → JS 정규식 원문. 기본 정규식의 \| \( \) 를 확장 문법( | ( ) )으로 바꾼다 (a\|b 와 a|b 모두 "또는"으로 동작)
function grepRe(p){return p.replace(/\\([|()])/g,'$1');}

// 내용을 보여 줄 수 없는 파일(실행 파일·데이터 볼륨·백업·전송 데이터 등)의 종류 — cat / file 공용. 텍스트면 null
function binaryKind(path){
  if(/\/(exe|exe\/run|hdbclient|linuxx86_64[^/]*)\/[^/]+$/.test(path)&&!/host_profile$|\.py$|\.mf$|\.lst$|\.sh$|\.so$|\/(startsap|stopsap)$/.test(path))return'ELF 64-bit LSB executable, x86-64, dynamically linked';
  if(/\.so(\.\d+)*$/.test(path))return'ELF 64-bit LSB shared object, x86-64';
  if(/\.SAR$/.test(path))return'SAPCAR archive data';
  if(/\/kernel_patch\/SAPCAR$/.test(path))return'ELF 64-bit LSB executable, x86-64, dynamically linked';
  if(/datavolume_\d+\.dat$|hdblog\d+\.log$|\/hana\/backup\//.test(path))return'data';
  if(/\/trans\/(data|cofiles)\/[RK]\d+\.\w+$|\/trans\/buffer\//.test(path))return'data';
  if(/\/log\/SLOG\d+$/.test(path))return'data';
  return null;
}
// 길어서 시뮬레이터에 싣지 않은 스크립트
function isLongScript(path){return /\/python_support\/[^/]+\.py$|\/HDB00\/(HDB|HDBSettings\.sh)$|\/(exe(\/run)?|linuxx86_64[^/]*)\/(startsap|stopsap|saproot\.sh)$/.test(path);}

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
  try{re=new RegExp(grepRe(pattern),ci?'i':'');}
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
  {no:' 0',ty:'DIA', pid:'28491',st:'Wait', cpu:'0.02',time:'1:25',cpuT:'0:00:02',sec:'',  prg:'',        cl:'000',usr:''},
  {no:' 1',ty:'DIA', pid:'28492',st:'Wait', cpu:'0.12',time:'2:41',cpuT:'0:00:12',sec:'',  prg:'SAPMV45A',cl:'100',usr:'TESTUSER'},
  {no:' 2',ty:'DIA', pid:'28493',st:'Run',  cpu:'1.82',time:'0:04',cpuT:'0:01:49',sec:'4', prg:'RSBDCSUB',cl:'100',usr:'BASISADM'},
  {no:' 3',ty:'DIA', pid:'28494',st:'Wait', cpu:'0.01',time:'1:25',cpuT:'0:00:01',sec:'',  prg:'',        cl:'000',usr:''},
  {no:' 4',ty:'DIA', pid:'28495',st:'Wait', cpu:'0.44',time:'8:12',cpuT:'0:00:26',sec:'',  prg:'',        cl:'100',usr:'DEVUSER'},
  {no:' 5',ty:'DIA', pid:'28496',st:'Wait', cpu:'0.01',time:'1:25',cpuT:'0:00:01',sec:'',  prg:'',        cl:'000',usr:''},
  {no:' 6',ty:'BTC', pid:'28497',st:'Wait', cpu:'0.00',time:'0:00',cpuT:'0:00:00',sec:'',  prg:'',        cl:'000',usr:''},
  {no:' 7',ty:'BTC', pid:'28498',st:'Run',  cpu:'0.55',time:'0:12',cpuT:'0:00:33',sec:'12',prg:'RSSNAPDL',cl:'000',usr:'SAPSYS'},
  {no:' 8',ty:'BTC', pid:'28499',st:'Wait', cpu:'0.00',time:'0:00',cpuT:'0:00:00',sec:'',  prg:'',        cl:'000',usr:''},
  {no:' 9',ty:'SPO', pid:'28500',st:'Wait', cpu:'0.00',time:'0:00',cpuT:'0:00:00',sec:'',  prg:'',        cl:'000',usr:''},
  {no:'10',ty:'SPO', pid:'28501',st:'Wait', cpu:'0.00',time:'0:00',cpuT:'0:00:00',sec:'',  prg:'',        cl:'000',usr:''},
  {no:'11',ty:'UPD', pid:'28502',st:'Wait', cpu:'0.00',time:'0:00',cpuT:'0:00:00',sec:'',  prg:'',        cl:'000',usr:''},
  {no:'12',ty:'UP2', pid:'28503',st:'Wait', cpu:'0.00',time:'0:00',cpuT:'0:00:00',sec:'',  prg:'',        cl:'000',usr:''},
];
// 현재 서버의 Work Process 표 — 장애 주입 wpCrash(AP1) 시 W2 가 신호 11 로 죽고 새 PID 로 재시작된 모습
const WP_CRASH={no:2,oldPid:'28493',newPid:'31544'};
function wpTable(server=activeServer){
  if(!(server==='ap1'&&faults.wpCrash))return WP_DATA;
  return WP_DATA.map((r,i)=>i===WP_CRASH.no?{...r,pid:WP_CRASH.newPid,st:'Wait',err:'1',cpu:'0.00',time:'0:00',cpuT:'0:00:00',sec:'',prg:'',cl:'000',usr:''}:r);
}

// HANA 2.0(MDC) 서비스 프로세스 — GetProcessList 표시 순서·설명은 KBA 3156329 기준.
// 독립 statisticsserver 는 1.00.93 부터 indexserver 에 내장돼 프로세스로 존재하지 않는다 (KBA 2477204).
const HDB_PROCS=[
  {name:'hdbdaemon',       desc:'HDB Daemon',          pid:34765,cpu:'0.3',mem:'1.1', vsz:815272,  rss:294984, t:'06:20:01',el:'338:22:16'},
  {name:'hdbcompileserver',desc:'HDB Compileserver',   pid:34891,cpu:'0.2',mem:'0.5', vsz:1512344, rss:198432, t:'06:20:09',el:'338:22:08'},
  {name:'hdbindexserver',  desc:'HDB Indexserver-S4H', pid:34890,cpu:'8.7',mem:'28.3',vsz:18874368,rss:9437184,t:'06:20:07',el:'338:22:10',arg:' -port 30003'},
  {name:'hdbnameserver',   desc:'HDB Nameserver',      pid:34766,cpu:'1.2',mem:'3.4', vsz:6550116, rss:1154232,t:'06:20:03',el:'338:22:14'},
  {name:'hdbpreprocessor', desc:'HDB Preprocessor',    pid:34767,cpu:'0.4',mem:'0.9', vsz:1487654, rss:298432, t:'06:20:05',el:'338:22:12'},
  {name:'hdbwebdispatcher',desc:'HDB Web Dispatcher',  pid:34892,cpu:'0.1',mem:'0.4', vsz:1124512, rss:51200,  t:'06:20:11',el:'338:22:06'},
];
// 이 호스트에서 indexserver(테넌트 S4H)가 기동에 실패한 상태인가 — 장애 주입 hanaSvcFail (DB1 한정)
function idxFailed(server=activeServer){return server==='db1'&&faults.hanaSvcFail;}

// global.ini 의 [system_replication] 섹션을 현재 HSR 역할(srRole)에 맞춘다 — sr_takeover / sr_register 가 실제로 이 파일을 바꾼다
function syncSrConfig(){
  const sec=(role,id,name)=>role==='primary'
    ?`[system_replication]\nmode        = primary\nactual_mode = primary\nsite_id     = ${id}\nsite_name   = ${name}`
    :`[system_replication]\nmode           = sync\nactual_mode    = sync\nsite_id        = ${id}\nsite_name      = ${name}\noperation_mode = logreplay`;
  const p='/hana/shared/S4H/global/hdb/custom/config/global.ini';
  [[FILES_DB,srRole.db1,1,'SITE_1'],[FILES_DB2,srRole.db2,2,'SITE_2']].forEach(([F,role,id,name])=>{
    if(F[p])F[p]=F[p].replace(/\[system_replication\][\s\S]*?(?=\n\n|$)/,sec(role,id,name));
  });
}

// AP 서버 공통 환경변수 (env 명령어 + sapcontrol GetEnvironment 공유)
const getApEnv=()=>{
  const inst=activeServer==='ap2'?'D01':'D00';
  const nr=activeServer==='ap2'?'01':'00';
  return[
    'SAPSYSTEMNAME=S4H',`SAPSYSTEM=${nr}`,`SAPGLOBALHOST=${HOST}`,
    `DIR_LIBRARY=/usr/sap/S4H/${inst}/exe`,`DIR_CT_RUN=${KDIR_UC}`,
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

// 파일시스템 마운트 구성 — df · mount · lsblk 공용 (/etc/fstab 내용과 일치시킬 것)
//   AP: /sapmnt 와 /usr/sap/trans 는 NFS(공유), /usr/sap 는 로컬. full = 디스크 풀 시뮬(diskFullSim) 때의 사용량
function mountTable(){
  return activeTab==='db'?[
    {dev:'/dev/sda1',mp:'/',type:'ext4',size:'50G',used:'18G'},
    {dev:'/dev/sdb1',mp:'/hana/shared',type:'xfs',size:'300G',used:'118G'},
    {dev:'/dev/sdb2',mp:'/hana/data',type:'xfs',size:'200G',used:'48G',full:'191G'},
    {dev:'/dev/sdb3',mp:'/hana/log',type:'xfs',size:'100G',used:'12G'},
    {dev:'/dev/sdb4',mp:'/hana/backup',type:'xfs',size:'500G',used:'180G'},
    {dev:'tmpfs',mp:'/dev/shm',type:'tmpfs',size:'32G',used:'6.1G'},
  ]:[
    {dev:'/dev/sda1',mp:'/',type:'ext4',size:'50G',used:'22G'},
    {dev:'/dev/sda3',mp:'/usr/sap',type:'xfs',size:'30G',used:'18G',full:'28.5G'},
    {dev:'10.10.1.60:/export/sapmnt',mp:'/sapmnt',type:'nfs4',size:'200G',used:'87G'},
    {dev:'10.10.1.60:/export/trans',mp:'/usr/sap/trans',type:'nfs4',size:'100G',used:'34G'},
    {dev:'tmpfs',mp:'/dev/shm',type:'tmpfs',size:'16G',used:'4.2G'},
  ];
}

// <sid>adm 의 이동 별칭 (sapenv / hdbenv.sh)
const CD_ALIASES={
  ap:{cdexe:()=>'/usr/sap/S4H/SYS/exe/run',cdpro:()=>'/usr/sap/S4H/SYS/profile',cdglo:()=>'/usr/sap/S4H/SYS/global',cdD:()=>`/usr/sap/S4H/${apInst().name}`},
  db:{cdexe:()=>'/usr/sap/S4H/HDB00/exe',cdhdb:()=>'/usr/sap/S4H/HDB00',cdtrace:()=>`/usr/sap/S4H/HDB00/${HOST}/trace`,
      cdcoc:()=>'/hana/shared/S4H/global/hdb/custom/config',cdpy:()=>'/usr/sap/S4H/HDB00/exe/python_support',cdglo:()=>'/hana/shared/S4H/global',cdpro:()=>'/usr/sap/S4H/SYS/profile'},
};
function cdAliasTarget(name){const f=CD_ALIASES[activeTab][name];return f?f():null;}
function cdAlias(name){
  const t=cdAliasTarget(name);
  if(!t||user!=='s4hadm'){ap(`bash: ${name}: command not found`,'er');if(t)ap('(이 별칭은 s4hadm 의 로그인 환경에 정의돼 있습니다)','mu');return;}
  if(!FS[t]){ap(`bash: cd: ${t}: No such file or directory`,'er');return;}
  cwd=t;up();
}
// 명령의 실행 파일 경로 (which / type). 반환 null = PATH 에 없음
const SHELL_BUILTINS=['cd','echo','exit','history','pwd','type','alias','ulimit'];
function cmdPath(c){
  if(!Object.prototype.hasOwnProperty.call(CMDS,c)||SHELL_BUILTINS.includes(c)||cdAliasTarget(c)||CD_ALIASES.ap[c]||CD_ALIASES.db[c])return null;
  if(['help','fault','sm50','man'].includes(c)&&c!=='man')return null;              // 시뮬레이터 전용
  if(['saphostexec','saphostctrl'].includes(c))return null;                         // Host Agent — PATH 밖
  if(c==='kernel')return null;                                                      // 시뮬레이터 전용
  if(['SAPCAR','saproot.sh','sapcpe'].includes(c))return activeServer==='ap1'?(c==='sapcpe'?KDIR_INST:KDIR_RUN)+'/'+c:null;
  if(c==='saposcol')return'/usr/sap/hostctrl/exe/saposcol';
  const db=activeTab==='db';
  const SAPK=['sapcontrol','disp+work','R3trans','tp','sappfpar','dpmon','lgtst','cleanipc','startsap','stopsap'];   // 커널 도구 — PATH 의 DIR_EXECUTABLE
  const HDBK=['hdbsql','hdbnsutil','hdbcons','hdbuserstore','hdbbackupdiag','hdbbackupcheck'];
  if(db){
    if(c==='HDB'||c==='HDBSettings.sh')return`/usr/sap/S4H/HDB00/${c}`;
    if(HDBK.includes(c)||c==='sapcontrol')return`/usr/sap/S4H/HDB00/exe/${c}`;
    if(c==='python')return'/usr/sap/S4H/HDB00/exe/Python3/bin/python';
    if(SAPK.includes(c))return null;
  }else{
    if(SAPK.includes(c))return`/usr/sap/S4H/${apInst().name}/exe/${c}`;
    if(HDBK.includes(c)||c==='HDB'||c==='HDBSettings.sh')return null;
    if(c==='python')return'/usr/bin/python3';
  }
  return['mount','ip','sysctl'].includes(c)?`/usr/sbin/${c}`:`/usr/bin/${c}`;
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
      // HANA 2.0 MDC 포트(인스턴스 00): 3<NR>01 nameserver 내부, 3<NR>02 preprocessor, 3<NR>03 indexserver 내부, 3<NR>10 compileserver,
      //  3<NR>13 SYSTEMDB SQL, 3<NR>15 테넌트 SQL (KBA 2477204). SQL 포트는 Primary 역할일 때만 연다(logreplay Secondary 는 접속 불가).
      const idx=!(server==='db1'&&faults.hanaSvcFail);
      a(30001,34766,'hdbnameserver');a(30002,34767,'hdbpreprocessor');a(30010,34891,'hdbcompileserver');
      if(idx)a(30003,34890,'hdbindexserver');
      if(dbRole(server)==='primary'){a(30013,34766,'hdbnameserver');if(idx)a(30015,34890,'hdbindexserver');a(8000,34892,'hdbwebdispatcher');}
    }
  }else if(server==='ap2'){
    a(50113,28470,'sapstartsrv');
    if(ap2On){a(3201,28472,'dw.sapS4H_D01');a(3301,28483,'gwrd');a(8000,28490,'icman');a(44300,28490,'icman');}
  }else{
    // AP1: D00(NR 00) + ASCS01(NR 01). 메시지 서버 포트는 ASCS 인스턴스 번호를 따른다 — 36<01> 외부, 39<01> 내부, 81<01> HTTP. 엔큐 서버 32<01>.
    if(!faults.startsrvDown)a(50013,28470,'sapstartsrv');
    a(50113,28460,'sapstartsrv');
    if(ascsOn){a(3201,28466,'enq.sapS4H_ASCS01');a(3601,28465,'ms.sapS4H_ASCS01');a(3901,28465,'ms.sapS4H_ASCS01');a(8101,28465,'ms.sapS4H_ASCS01');}
    if(ap1On){a(3200,28472,'dw.sapS4H_D00');a(3300,28483,'gwrd');a(8000,28490,'icman');a(44300,28490,'icman');}
  }
  return r;
}

/* ───────────────────────────────────────────
   상태·장애별 로그 덧붙임 등록 (syncOverlays 가 조건에 따라 붙였다 뗀다)
   행 형식 근거: dev_disp/dev_w = KBA 2809934·3192698·1696493(WP 크래시), KBA 2310450·1512766(메시지 서버 접속 실패),
                 KBA 3330337(DB 접속 실패), trans.log = KBA 2939586
─────────────────────────────────────────── */
const _WORK='/usr/sap/S4H/D00/work';
LOG_OVERLAYS.push(
  // Work Process 크래시 (신호 11) → 디스패처가 새 프로세스로 재시작
  {id:'wpCrash.disp',files:()=>FILES_AP,path:`${_WORK}/dev_disp`,cond:()=>faults.wpCrash,text:
`
Thu May  7 09:38:41 2026
*** ERROR => DpHdlDeadWp: W${WP_CRASH.no} (pid ${WP_CRASH.oldPid}) died (severity=0, status=11) [dpxxwp.c 1746]
DpTraceWpStatus: child (pid=${WP_CRASH.oldPid}) killed with signal 11
DpWpDynCreate: created new work process W${WP_CRASH.no}-${WP_CRASH.newPid}`},
  {id:'wpCrash.w2',files:()=>FILES_AP,path:`${_WORK}/dev_w2`,cond:()=>faults.wpCrash,text:
`trc file: "dev_w2", trc level: 1, release: "793"
M  Thu May  7 09:38:40 2026
M  ThStepStart: user BASISADM, client 100, program RSBDCSUB
M
M  ------------------ C-STACK ----------------------
M  ***LOG Q0E=> SigIGenAction, signal ( 11) [sigux.c      903]
M  in_ThErrHandle: 1
M  ThSigHandler: signal (step 4, th_errno 11, action 4)
M
M  *****************************************************************************
M  *  LOCATION    SAP-Server s4happ01_S4H_00 on host s4happ01 (wp 2)
M  *  ERROR       ThSigHandler: signal
M  *  TIME        Thu May  7 09:38:40 2026
M  *****************************************************************************
M
trc file: "dev_w2", trc level: 1, release: "793"
M  Thu May  7 09:38:42 2026
M  sysno      00
M  pid        ${WP_CRASH.newPid}
M  ThInit: running on host s4happ01
C  Connecting to database S4H (SAPABAP1) on s4hdb01.corp.com
C  *** connected to DB ***`},
  {id:'wpCrash.msg',files:()=>FILES_AP,path:'/var/log/messages',cond:()=>faults.wpCrash,text:
`May  7 09:38:40 s4happ01 kernel: dw.sapS4H_D00[${WP_CRASH.oldPid}]: segfault at 18 ip 00007f6b0c2e4a31 sp 00007ffc8a1d2f40 error 4 in dw.sapS4H_D00[7f6b0a000000+4e00000]`},

  // 메시지 서버(ASCS01) 정지 → 디스패처가 내부 포트 39<NR> 에 붙지 못함
  {id:'ms.disp',files:()=>FILES_AP,path:`${_WORK}/dev_disp`,cond:()=>!ascsOn&&ap1On,text:
`
Thu May  7 09:41:12 2026
***LOG Q0I=> NiPConnect2: 10.10.1.51:3901: connect (111: Connection refused) [nixxi.cpp 3449]
*** ERROR => NiPConnect2: SiPeekPendConn failed for hdl 17/sock 11
*** ERROR => MsIAttachEx: NiBufConnect to s4happ01/3901 failed (rc=NIECONN_REFUSED) [msxxi.c      718]
*** WARNING => DpMsAttach: failed to attach to Message Server (rc=-100) [dpMessageSer 1872]
***LOG Q0L=> DpLoopInit, nomscon () [dpxxdisp.c   1804]`},

  // DB 접속 불가 → Work Process 의 재접속 실패
  {id:'db.w0',files:()=>FILES_AP,path:`${_WORK}/dev_w0`,cond:()=>!dbAvail(),text:
`
C  Thu May  7 09:42:05 2026
C  *** ERROR => Connect to database failed, rc=1, rcSQL=-10709
B  ***LOG BV3=> severe db error -10709; work process is stopped [dbsh         1319]
B  ***LOG BY2=> sql error -10709 performing CON [dblink       690]
B  ***LOG BY0=> Connection failed (RTE:[89006] System call 'connect' failed, rc=111:Connection refused (s4hdb01.corp.com:30015)) [dblink       690]
M  ***LOG R19=> ThDbConnect, db_connect ( DB-Connect 000256) [thDatabase.c 75]
M  in_ThErrHandle: 1
M  *** ERROR => ThInit: db_connect (step TH_INIT, thRc ERROR-DB-CONNECT_ERROR, action STOP_WP, level 1) [thxxhead.c   2347]`},

  // HANA 테넌트 indexserver 기동 실패 (데이터 볼륨 파일 권한 문제) — DB1
  {id:'hsf.idx',files:()=>FILES_DB,path:'/usr/sap/S4H/HDB00/s4hdb01/trace/indexserver_s4hdb01.30003.000.trc',cond:()=>faults.hanaSvcFail,text:
`[35120]{-1}[-1/-1] 2026-05-08 09:40:11.102331 i Basis            TraceStream.cpp(00789) : ==== Starting hdbindexserver, version 2.00.067.00.1685702766 (fa/hana2sp06), build linuxx86_64 ====
[35120]{-1}[-1/-1] 2026-05-08 09:40:12.447120 e PersistenceManag PersistenceManagerImpl.cpp(03017) : Cannot open file "/hana/data/S4H/mnt00001/hdb00003.00003/datavolume_0000.dat", rc=13: Permission denied
[35120]{-1}[-1/-1] 2026-05-08 09:40:12.447398 f Service_Startup  TrexService.cpp(00612) : FATAL: persistence startup failed
[35120]{-1}[-1/-1] 2026-05-08 09:40:12.447911 e Basis            Crash.cpp(00715) : Process exited due to an error via explicit exit call with exit code 1 , no crash dump will be written`},
  {id:'hsf.daemon',files:()=>FILES_DB,path:'/usr/sap/S4H/HDB00/s4hdb01/trace/daemon.trc',cond:()=>faults.hanaSvcFail,text:
`[34765]{-1}[-1/-1] 2026-05-08 09:40:11.000812 i Daemon           TrexDaemon.cpp(01421) : start program hdbindexserver -port 30003
[34765]{-1}[-1/-1] 2026-05-08 09:40:12.498770 e Daemon           TrexDaemon.cpp(00631) : process hdbindexserver with pid 35120 exited normally with status 1
[34765]{-1}[-1/-1] 2026-05-08 09:40:17.501244 i Daemon           TrexDaemon.cpp(01421) : start program hdbindexserver -port 30003
[34765]{-1}[-1/-1] 2026-05-08 09:40:19.022318 e Daemon           TrexDaemon.cpp(00631) : process hdbindexserver with pid 35177 exited normally with status 1
[34765]{-1}[-1/-1] 2026-05-08 09:40:19.022507 e Daemon           TrexDaemon.cpp(00672) : stop trying to restart process hdbindexserver: too many restarts`},
);

/* ───────────────────────────────────────────
   쓰기 가능한 파일시스템 — cp / mv / mkdir / rm / SAPCAR 공용
   · 쓸 수 있는 곳: /tmp, 홈 디렉터리, (AP1) 커널 디렉터리(/sapmnt/S4H/exe)와 패치 디렉터리
   · 처음 바꾸기 직전의 상태를 저장해 두었다가 fsReset() 으로 되돌린다 (퀴즈 시작 · kernel reset)
─────────────────────────────────────────── */
const _fsSnap=new Map();   // FS 객체 → {fs:{경로:[자식]}, files:FILES 객체, keys:Set(원래 있던 파일), over:{경로:원래 내용}}
function _fsTouch(){
  let s=_fsSnap.get(FS);
  if(!s){
    s={fs:{},files:FILES,keys:new Set(Object.keys(FILES)),over:{}};
    Object.keys(FS).forEach(k=>s.fs[k]=FS[k].slice());
    _fsSnap.set(FS,s);
  }
  return s;
}
function _fileSet(path,body){
  const s=_fsTouch();
  if(s.keys.has(path)&&!(path in s.over))s.over[path]=FILES[path];
  FILES[path]=body;
}
function _fileDel(path){
  const s=_fsTouch();
  if(s.keys.has(path)&&!(path in s.over))s.over[path]=FILES[path];
  delete FILES[path];
}
function fsReset(){
  _fsSnap.forEach((s,fs)=>{
    Object.keys(fs).forEach(k=>{if(!(k in s.fs))delete fs[k];});
    Object.keys(s.fs).forEach(k=>{
      if(fs[k]){fs[k].length=0;fs[k].push(...s.fs[k]);}   // 배열을 그대로 두고 내용만 복원 (run ↔ 중앙 디렉터리 공유 유지)
      else fs[k]=s.fs[k].slice();
    });
    Object.keys(s.files).forEach(k=>{if(!s.keys.has(k))delete s.files[k];});
    Object.keys(s.over).forEach(k=>s.files[k]=s.over[k]);
  });
  _fsSnap.clear();
  // 심볼릭 링크(run → 중앙 디렉터리)는 같은 배열을 가리켜야 한다
  _kLink();
  // 사라진 디렉터리에 서 있었다면 홈으로
  if(!FS[cwd]){cwd=homeOf(user);up();}
  if(!FS_AP[apCwd])apCwd=homeOf(apUser);
}

// 심볼릭 링크(run · uc)는 중앙 디렉터리와 같은 배열을 가리켜야 한다
function _kLink(){
  FS_AP['/usr/sap/S4H/SYS/exe/uc']=FS_AP['/sapmnt/S4H/exe/uc'];
  if(FS_AP[KDIR_CENTRAL]){FS_AP[KDIR_RUN]=FS_AP[KDIR_CENTRAL];FS_AP[KDIR_UC]=FS_AP[KDIR_CENTRAL];}
}
// run 심볼릭 링크를 실제 경로로 (쓰기·커널 레벨 조회는 실제 경로 기준)
function kreal(p){
  if(activeServer!=='ap1')return p;
  for(const a of [KDIR_RUN,KDIR_UC])if(p===a||p.startsWith(a+'/'))return KDIR_CENTRAL+p.slice(a.length);
  if(p==='/usr/sap/S4H/SYS/exe/uc')return'/sapmnt/S4H/exe/uc';
  return p;
}
const fsParent=p=>p.split('/').slice(0,-1).join('/')||'/';
const fsBase=p=>p.split('/').pop();
function fsExists(p){return!!FS[p]||isFile(p);}
// p 를 만들거나 지워도 되는가 (쓰기 허용 영역의 "안쪽"만 — 영역 자체는 지울 수 없다)
function fsCanWrite(p){
  p=kreal(p);
  const roots=['/tmp',homeOf(user)];
  if(activeServer==='ap1')roots.push('/sapmnt/S4H/exe',KDIR_PATCH);
  return roots.some(r=>p.startsWith(r+'/'));
}
function _fsAddEntry(path){
  _fsTouch();
  const par=FS[fsParent(path)],n=fsBase(path);
  if(par&&!par.includes(n))par.push(n);
}
function fsMkdir(path){
  path=kreal(path);_fsTouch();_fsAddEntry(path);
  if(FS[path])return;
  if(activeServer==='ap1'&&path===KDIR_CENTRAL){FS_AP[KDIR_RUN].length=0;FS[path]=FS_AP[KDIR_RUN];FS_AP[KDIR_UC]=FS[path];}   // 링크가 다시 살아난다
  else FS[path]=[];
}
function fsRemove(path){
  path=kreal(path);_fsTouch();
  if(FS[path]){
    FS[path].slice().forEach(c=>fsRemove(path+'/'+c));
    delete FS[path];delete kdirs[path];
  }else _fileDel(path);
  const par=FS[fsParent(path)];
  if(par){const i=par.indexOf(fsBase(path));if(i>=0)par.splice(i,1);}
}
function fsCopy(src,dst){
  src=kreal(src);dst=kreal(dst);
  if(FS[src]){
    if(!FS[dst])fsMkdir(dst);
    FS[src].slice().forEach(c=>fsCopy(src+'/'+c,dst+'/'+c));
    if(kdirs[src])kMerge(src,dst);
  }else{
    _fsAddEntry(dst);
    if(FILES[src]!==undefined)_fileSet(dst,FILES[src]);else if(FILES[dst]!==undefined)_fileDel(dst);
    if(FILE_META[src])FILE_META[dst]=FILE_META[src];
  }
}
// 인자 하나를 실제 경로 목록으로 — 마지막 구성요소의 * ? 만 펼친다. 반환 {paths, all:<'dir/*' 였다면 그 디렉터리>}
function fsGlob(arg){
  const abs=rp(arg),base=fsBase(abs);
  if(!/[*?]/.test(base))return{paths:[abs],all:null};
  const dir=fsParent(abs),list=FS[dir]||[];
  const re=new RegExp('^'+base.replace(/[.+^${}()|[\]\\]/g,'\\$&').replace(/\*/g,'.*').replace(/\?/g,'.')+'$');
  const hit=list.filter(n=>re.test(n)&&(base.startsWith('.')||!n.startsWith('.')));
  return{paths:hit.map(n=>(dir==='/'?'':dir)+'/'+n),all:base==='*'?kreal(dir):null,nomatch:!hit.length};
}

/* ── 커널 패치 상태 ─────────────────────────── */
// 아카이브별 파일 (실제 아카이브에는 수백 개가 들어 있다 — 시뮬레이터는 파일시스템에 등록한 것만 다룬다)
const K_FILES={
  exe:['disp+work','sapcontrol','sapstartsrv','msg_server','enq_server','gwrd','icman','icmbnd.new','igswd_mt','sapuxuserchk','sapcpe','saproot.sh','SAPCAR',
       'sappfpar','dpmon','lgtst','cleanipc','startsap','stopsap','libsapcrypto.so','sapmanifest.mf'],
  db:['R3trans','tp','dbhdbslib.so'],
};
// saproot.sh 가 root 소유 + setuid 로 바꾸는 파일. icmbnd 는 아카이브에 icmbnd.new 로 들어 있고 saproot.sh 가 icmbnd 로 복사한다 (KBA 3170377)
const K_SUID=['icmbnd','sapuxuserchk'];
// 커널 파일을 src 디렉터리에서 dst 로 옮겨 담았을 때: src 에 있는 부분(exe/db)만 dst 의 레벨을 덮어쓴다
function kMerge(src,dst){
  const a=kdirs[src];if(!a)return;
  const b=kdirs[dst]={...(kdirs[dst]||{exe:null,db:null})};
  if(a.exe!==null)b.exe=a.exe;
  if(a.db!==null)b.db=a.db;
  kernelChanged(dst);
}
// 패치 레벨별 빌드 정보 (100 = 기준 버전. 200 의 changelist·빌드 시각은 시뮬레이터가 정한 값)
const KVER={
  100:{cl:'2190214',ct:'Jan 15 2024 03:22:41',ts:'2024 01 15 04:10:07',ts2:'2024 01 15 04:10:02'},
  200:{cl:'2216510',ct:'Jun 12 2024 02:48:19',ts:'2024 06 12 03:31:44',ts2:'2024 06 12 03:31:40'},
};
// 현재 서버의 인스턴스 실행 파일 레벨 (AP2 는 실습 대상이 아니므로 기준 버전 고정)
function kInst(){return activeServer==='ap1'?kdirs[KDIR_INST]:{exe:KP_OLD,db:KP_OLD};}
// 커널 디렉터리의 내용이 바뀐 뒤 호출 — 중앙 디렉터리면 saproot.sh 를 다시 해야 한다
function kernelChanged(dir){
  if(dir===KDIR_CENTRAL)kRootDone=false;
  syncKernelFiles();
}
// sapmanifest.mf — 커널 디렉터리의 패치 레벨을 담은 텍스트 파일 (레벨이 바뀔 때마다 다시 쓴다)
function manifestText(k){
  // 키 구성: KBA 2573122 (SWPM 이 읽어 들인 sapmanifest.mf — keyname SAP_KERNEL, kernel release/patch number, make variant, compiled for …).
  //  793 에서의 값을 확인하지 못한 줄(kernel dbslversion, downward-compatible to)은 싣지 않았다.
  const n=typeof k.exe==='number'?k.exe:KP_OLD;
  return['Manifest-Version: 1.0','keyname: SAP_KERNEL','keyvendor: sap.com','keylocation: SAP AG',
    'kernel release: 793',`kernel patch number: ${n}`,'make variant: 793_REL','compilation mode: UNICODE',
    'compiled for: 64 BIT','kernel os: linuxx86_64'].join('\n');
}
function syncKernelFiles(){
  Object.keys(kdirs).forEach(d=>{
    const k=kdirs[d];
    if(!FS_AP[d]||!FS_AP[d].includes('sapmanifest.mf'))return;
    const t=k.exe==='partial'?'':manifestText(k);
    FILES_AP[d+'/sapmanifest.mf']=t;
    if(d===KDIR_CENTRAL)[KDIR_RUN,KDIR_UC].forEach(a=>FILES_AP[a+'/sapmanifest.mf']=t);
  });
}
function kernelReset(){
  fsReset();
  kdirs={[KDIR_CENTRAL]:{exe:KP_OLD,db:KP_OLD},[KDIR_INST]:{exe:KP_OLD,db:KP_OLD}};
  kRootDone=true;kSux={own:true,suid:true};
  syncKernelFiles();
}
// 퀴즈 initialState.kernel — {backup:true, central:{exe,db}, inst:{exe,db}, root:bool, sux:bool}
//   backup: 지금(바꾸기 전)의 중앙 디렉터리를 …/linuxx86_64_bak 으로 복사해 둔다 (롤백 실습용)
function kernelSetup(c){
  if(activeServer!=='ap1')return;
  if(c.backup)fsCopy(KDIR_CENTRAL,KDIR_CENTRAL+'_bak');
  if(c.central){kdirs[KDIR_CENTRAL]={...c.central};kRootDone=false;}
  if(c.inst)kdirs[KDIR_INST]={...c.inst};
  if(c.root!==undefined)kRootDone=c.root;
  if(c.sux!==undefined)kSux={own:c.sux,suid:c.sux};
  syncKernelFiles();
}
syncKernelFiles();
// AP2 는 커널 패치 실습 대상이 아니다 — 기준 버전의 매니페스트를 그대로 둔다
['/usr/sap/S4H/D01/exe',KDIR_CENTRAL,KDIR_RUN,KDIR_UC].forEach(d=>FILES_AP2[d+'/sapmanifest.mf']=manifestText({exe:KP_OLD}));

/* ── 파일 조작 공용 (cp / mv) ── */
function _fsDenied(cmd,what,arg){
  ap(`${cmd}: ${what} '${arg}': Permission denied`,'er');
  ap('(시뮬레이터: 파일을 바꿀 수 있는 곳은 /tmp, 홈 디렉터리(~)'+(activeServer==='ap1'?', 커널 디렉터리(/sapmnt/S4H/exe/…)와 /sapmnt/S4H/kernel_patch':'')+' 입니다)','mu');
}
// cp / mv 공용. move=true 면 복사 후 원본 삭제
function _fsTransfer(cmd,args,move){
  const isFlag=a=>/^-[a-zA-Z]+$/.test(a)||a.startsWith('--');
  const flags=args.filter(isFlag).join(''), rec=move||/[rRa]/.test(flags);
  const ops=args.filter(a=>!isFlag(a));
  if(!ops.length){ap(`${cmd}: missing file operand`,'er');return;}
  if(ops.length<2){ap(`${cmd}: missing destination file operand after '${ops[0]}'`,'er');return;}
  const dstArg=ops.pop(), dst=kreal(rp(dstArg)), dstIsDir=!!FS[dst];
  // 원본 펼치기
  const srcs=[];
  for(const o of ops){
    const g=fsGlob(o);
    if(g.nomatch||g.paths.some(p=>!fsExists(p))){ap(`${cmd}: cannot stat '${o}': No such file or directory`,'er');return;}
    g.paths.forEach(p=>srcs.push({p:kreal(p),arg:o,all:g.all}));
  }
  if(srcs.length>1&&!dstIsDir){ap(`${cmd}: target '${dstArg}' is not a directory`,'er');return;}
  for(const s of srcs){
    const isDir=!!FS[s.p];
    const to=dstIsDir?dst+'/'+fsBase(s.p):dst;
    if(isDir&&!rec){ap(`cp: -r not specified; omitting directory '${s.arg}'`,'er');continue;}
    if(to===s.p){ap(`${cmd}: '${s.arg}' and '${dstArg}' are the same file`,'er');continue;}
    if(isDir&&(to+'/').startsWith(s.p+'/')){ap(`${cmd}: cannot ${move?'move':'copy'} a directory, '${s.arg}', into itself, '${dstArg}'`,'er');continue;}
    if(!FS[fsParent(to)]){ap(`${cmd}: cannot ${move?`move '${s.arg}' to`:isDir?'create directory':'create regular file'} '${dstArg}': No such file or directory`,'er');continue;}
    if(isDir&&isFile(to)){ap(`${cmd}: cannot overwrite non-directory '${dstArg}' with directory '${s.arg}'`,'er');continue;}
    if(!fsCanWrite(to)){_fsDenied(cmd,move?`cannot move '${s.arg}' to`:isDir?'cannot create directory':'cannot create regular file',dstIsDir?to:dstArg);return;}
    if(move&&!fsCanWrite(s.p)){_fsDenied(cmd,`cannot move '${s.arg}' to '${dstArg}': cannot remove`,s.arg);return;}
    fsCopy(s.p,to);
    if(move)fsRemove(s.p);
    // 'dir/*' 로 커널 파일을 통째로 옮겨 담은 경우: 대상 디렉터리의 패치 레벨이 따라간다
    if(s.all&&kdirs[s.all]&&dstIsDir){kMerge(s.all,dst);if(move)kdirs[s.all]={exe:null,db:null};s.all=null;srcs.forEach(x=>{if(x.all)x.all=null;});}
  }
}

/* ── 커널 패치 공용 (SAPCAR / sapcpe / 기동 판정) ── */
// 아카이브 파일명 → {part:'exe'|'db', level}.  명명 규칙 <Patchname>_<Patchlevel>-<GUID>.SAR (Note 19466 §2.2)
function _sarInfo(name){
  const m=name.match(/^(SAPEXEDB|SAPEXE)_(\d+)-\d+\.SAR$/i);
  return m?{part:m[1].toUpperCase()==='SAPEXEDB'?'db':'exe',level:parseInt(m[2],10)}:null;
}
// 인스턴스 기동 직전: sapcpe 가 중앙 디렉터리 → 인스턴스 디렉터리로 복사한 뒤, 커널 상태 때문에 기동이 막히는지 판정.
//   반환 null = 정상 / 문자열 = 기동 실패 사유(안내문)
function kernelStart(server){
  if(server!=='ap1')return null;
  sapcpeRun();
  const k=kdirs[KDIR_INST];
  if(k.exe==='partial'||k.exe===null)
    return'D00 기동 실패 — 커널 실행 파일이 온전하지 않습니다(압축 해제가 중간에 끊긴 상태). 백업해 둔 커널 디렉터리로 되돌린 뒤 다시 기동하세요';
  return null;
}
// 기동에 성공한 뒤 알려 줄 커널 관련 경고 (기동 자체는 막지 않는다)
function kernelNotes(server){
  if(server!=='ap1')return[];
  const k=kdirs[KDIR_INST],n=[];
  if(k.db!==k.exe)n.push(`(경고: 커널이 한쪽만 바뀌었습니다 — SAPEXE patch ${k.exe} / SAPEXEDB patch ${k.db===null?'없음':k.db}. 두 아카이브를 같은 레벨로 함께 적용해야 합니다: Note 19466)`);
  if(!(kSux.own&&kSux.suid))n.push('(경고: 커널 디렉터리에 saproot.sh 를 적용하지 않은 채 기동해, sapcpe 가 인스턴스의 sapuxuserchk 를 일반 파일로 덮어썼습니다 — root 소유·s-bit 상실. ls -l /usr/sap/S4H/D00/exe/sapuxuserchk, Note 927637)');
  return n;
}
// sapcpe: 중앙 디렉터리(DIR_CT_RUN) → 인스턴스 디렉터리(DIR_EXECUTABLE). 반환 true = 복사함
function sapcpeRun(){
  const c=kdirs[KDIR_CENTRAL], before={...kdirs[KDIR_INST]};
  const ok=!!c&&c.exe!==null;
  const exeNew=ok&&before.exe!==c.exe, dbNew=ok&&before.db!==c.db;
  // 원본이 root 소유(saproot.sh 적용)인 파일은 sapcpe 가 대상에 같은 모드를 줄 수 없어 건너뛴다 (KBA 3844459).
  //  → 적용돼 있으면 인스턴스의 sapuxuserchk 는 그대로 남고, 적용돼 있지 않으면 일반 파일로 덮어써 s-bit 을 잃는다 (Note 927637)
  const skip=exeNew&&kRootDone;
  if(ok){kdirs[KDIR_INST]={exe:c.exe,db:c.db};syncKernelFiles();}
  if(exeNew&&!kRootDone)kSux={own:false,suid:false};
  const files=[...(exeNew?K_FILES.exe.filter(f=>FS_AP[KDIR_INST].includes(f)):[]),...(dbNew?K_FILES.db.filter(f=>FS_AP[KDIR_INST].includes(f)):[])];
  FILES_AP[_WORK+'/sapcpe.log']=sapcpeLog(ok,files,skip);
  if(!FS_AP[_WORK].includes('sapcpe.log'))FS_AP[_WORK].push('sapcpe.log');
  return ok;
}
// sapcpe.log — 위치(인스턴스 work 디렉터리): Note 39876 / KBA 3844459. 머리말·source/target 블록·ERROR 행: KBA 1957798,
//   'ActualizeLocalFile: <파일>' 과 root 소유 원본 경고: KBA 3844459. (정상 종료 요약 행은 Note 에 없어 싣지 않았다)
function sapcpeLog(ok,files,skip){
  const src=KDIR_UC, L=['Command line:',`  0: ${src}/sapcpe`,'  1: pf=/usr/sap/S4H/SYS/profile/S4H_D00_s4happ01',' ','Trace level (profile): 1',' ',
    '*************************************************',`source: ${src}`,`target: ${KDIR_INST}`,'*************************************************'];
  if(!ok)return[...L,`*** ERROR: sapcpe: find <src> ${src} failed, 2, No such file or directory,`].join('\n');
  files.forEach(f=>{
    L.push(`ActualizeLocalFile: ${f}`);
    if(skip&&K_SUID.includes(f))L.push(`*** WARNING: ActualizeLocalFile: there is a problem to copy ${src}/${f} because uid of ${src}/${f} is 0`,
      `*** WARNING: ActualizeLocalFile: sapcpe skip copying ${src}/${f}, because it is not able to set the right file mode to the target file`);
  });
  return L.join('\n');
}
