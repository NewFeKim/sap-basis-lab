/* ───────────────────────────────────────────
   상태 변수
─────────────────────────────────────────── */
const APP_VERSION='v0.100';
const SID='S4H', AP_HOST='s4happ01', DB_HOST='s4hdb01', NR='00';
const AP2_HOST='s4happ02', DB2_HOST='s4hdb02';
let activeTab='ap';     // 'ap'|'db' — 하위 호환 (퀴즈 시스템용)
let activeServer='ap1'; // 'ap1'|'ap2'|'db1'|'db2' — 실제 활성 서버
let haMode=false;       // false=단일, true=이중화
let HOST=AP_HOST;

/* ── localStorage 안전 래퍼 — 차단/용량 초과 환경(file://, 시크릿 모드 등)에서도 스크립트가 죽지 않도록 ── */
function lsGet(key){try{return localStorage.getItem(key);}catch(e){return null;}}
function lsSet(key,val){try{localStorage.setItem(key,val);}catch(e){/* 저장 실패는 무시 — 기능은 계속 동작 */}}

/* ── 글씨 크기 조절 ── */
const FS_MIN=13, FS_MAX=20, FS_STEP=1;
let termFs=parseInt(lsGet('termFs')||FS_MIN,10);
if(!(termFs>=FS_MIN&&termFs<=FS_MAX))termFs=FS_MIN; // 손상된 저장값 방어
// 현재 termFs 를 화면에 반영 (크기 · 표시값 · 한계 도달 시 버튼 비활성 표시)
function _fsSync(){
  document.getElementById('tr').style.fontSize=termFs+'px';
  document.getElementById('fs-val').textContent=termFs+'px';
  [['fs-dec',termFs<=FS_MIN],['fs-inc',termFs>=FS_MAX]].forEach(([id,off])=>{
    const el=document.getElementById(id);
    el.classList.toggle('fs-disabled',off);
    if(el.setAttribute)el.setAttribute('aria-disabled',String(off));
  });
}
function adjFs(delta){
  const next=Math.min(FS_MAX,Math.max(FS_MIN,termFs+delta*FS_STEP));
  if(next===termFs)return;
  termFs=next;
  _fsSync();
  lsSet('termFs',termFs);
}
// 버전 표시 및 haMode 복원 — 항상 실행
document.addEventListener('DOMContentLoaded',()=>{
  document.getElementById('page-version').textContent=`신입 Basis 컨설턴트를 위한 OS단 실습 환경 · ${APP_VERSION}`;
  document.title=`SAP Basis Training Terminal ${APP_VERSION}`;
  // 저장된 HA 모드 복원
  if(lsGet('haMode')==='1')setHaMode(true);
});
// 페이지 로드 시 저장된 글씨 크기 적용
(function initFs(){
  if(termFs===FS_MIN)return; // 기본값이면 스타일 변경 불필요
  document.addEventListener('DOMContentLoaded',_fsSync);
})();

// AP1 서버 상태 (기존 apCwd/apUser 대응)
let apCwd='/usr/sap/S4H', apUser='s4hadm', sapOn=true;
let ap1On=true;   // AP1 독립 기동 상태
// AP2 서버 상태 (이중화 전용)
let ap2Cwd='/usr/sap/S4H', ap2User='s4hadm', ap2On=true;
// DB1 서버 상태 (기존 dbCwd/dbUser 대응)
let dbCwd='/usr/sap/S4H/HDB00', dbUser='s4hadm', dbOn=true; // HANA SID=S4H → <sid>adm = s4hadm
let db1On=true;   // DB1 독립 기동 상태
// DB2 서버 상태 (이중화 전용)
let db2Cwd='/hana/shared/S4H', db2User='s4hadm', db2On=true; // HSR 양쪽 사이트는 동일 SID/<sid>adm

// ASCS01 (메시지 서버 + 엔큐 서버, AP1 호스트) — ABAP 인스턴스(D00)와 독립적으로 기동/정지된다
let ascsOn=true;
// HANA System Replication 역할 — hdbnsutil -sr_takeover / -sr_register 로 바뀐다
//  'primary' | 'secondary'(Primary 에 등록돼 복제 수신)
let srRole={db1:'primary',db2:'secondary'};
// 장애 주입 플래그 — 반드시 setFault() 로만 변경 (04-core.js). 디스크 풀/메모리 부족은 아래 diskFullSim/memLowSim
const faults={wpCrash:false,hanaSvcFail:false,startsrvDown:false};
// hanaSvcFail 의 원인 파일(소유자가 root 로 바뀐 데이터 볼륨) — chown 으로 바로잡으면 _hsfCauseFixed=true, 그 뒤 재기동해야 정상화
const HSF_FILE='/hana/data/S4H/mnt00001/hdb00003.00003/datavolume_0000.dat';
let _hsfCauseFixed=false;
// 비정상 종료가 남긴 IPC 자원(공유 메모리)이 AP1 D00 에 남아 있는가 — cleanipc 00 remove 로 정리해야 기동된다 (퀴즈 initialState.ipcLeft)
let ipcLeft=false;

// 현재 활성 상태 (탭 전환 시 교체)
let cwd=apCwd, user=apUser;
let hist=[], hidx=-1, pagerLines=[], pagerPos=0, pagerActive=false;
let activeTailTid=null; // tail -f 인터벌 추적 (탭 전환/Ctrl+C 시 취소)
// Phase 3 — 퀴즈 시뮬레이션 토글 (퀴즈 시작 시 활성화, 종료 시 해제)
let diskFullSim=false;  // df 출력을 풀 상태(/usr/sap 95%)로 변경
let memLowSim=false;    // free/top/vmstat 출력을 메모리 부족 상태로 변경

// DB 서버 — hdbuserstore 가상 키 저장소
let hdbuserStore={
  'BKPKEY':    {env:`${DB_HOST}:30013`, user:'SYSTEM'},
  'DBACOCKPIT':{env:`${DB_HOST}:30015`, user:'SAPDBCTRL'},
};


/* ── SAP 커널 패치 실습 (AP1) ─────────────────
   커널 디렉터리별 패치 레벨: exe = DB 독립 부분(SAPEXE.SAR — disp+work·sapstartsrv·gwrd·icman…),
                              db  = DB 의존 부분(SAPEXEDB.SAR — R3trans·tp·dbhdbslib.so…)
   값: 숫자(패치 레벨) | 'partial'(압축 해제가 중간에 끊긴 상태) | null(파일 없음)
   중앙 디렉터리(KDIR_CENTRAL, NFS)에 패치를 풀고 → 인스턴스 기동 때 sapcpe 가 인스턴스 디렉터리(KDIR_INST)로 복사한다. */
const KP_OLD=100, KP_NEW=200;
const KDIR_CENTRAL='/sapmnt/S4H/exe/uc/linuxx86_64';   // DIR_CT_RUN
const KDIR_RUN='/usr/sap/S4H/SYS/exe/run';             // → KDIR_CENTRAL 심볼릭 링크
const KDIR_UC='/usr/sap/S4H/SYS/exe/uc/linuxx86_64';   // 같은 곳을 가리키는 또 하나의 경로 (SYS/exe/uc → /sapmnt/S4H/exe/uc)
const KDIR_INST='/usr/sap/S4H/D00/exe';                // DIR_EXECUTABLE (sapcpe 가 채우는 로컬 사본)
const KDIR_PATCH='/sapmnt/S4H/kernel_patch';           // 내려받은 패치 아카이브
let kdirs={[KDIR_CENTRAL]:{exe:KP_OLD,db:KP_OLD},[KDIR_INST]:{exe:KP_OLD,db:KP_OLD}};
let kRootDone=true;   // 중앙 디렉터리에 saproot.sh 가 적용돼 있는가 (커널 파일을 바꾸면 false)
// 인스턴스 디렉터리의 sapuxuserchk 소유자(root)·s-bit — sapcpe 가 새 커널을 복사하면 둘 다 사라진다 (Note 927637)
let kSux={own:true,suid:true};
