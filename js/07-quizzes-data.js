/* ───────────────────────────────────────────
   QUIZZES — 105개 시나리오 데이터 (단일 95 + HA 전용 10)
─────────────────────────────────────────── */
const QUIZZES=[
  // ── A. SAP 기동/정지 ──────────────────────────
  {
    id:'Q001',title:'표준 기동 순서 (DB → AP)',category:'A. SAP 기동/정지',difficulty:'초급',tab:'either',
    description:'SAP 시스템의 올바른 기동 순서를 실습합니다.',
    initialState:{sapOn:false,dbOn:false},
    steps:[
      {instruction:'① DB 서버 탭으로 전환하세요.',expect:{type:'tab',value:'db'},hint:'상단의 "DB Server (s4hdb01)" 탭을 클릭하세요.',haHint:'이중화 모드: 상단의 "DB1 (s4hdb01, Primary)" 탭을 클릭하세요.',feedback:'DB 탭으로 전환되었습니다.'},
      {instruction:'② HANA DB를 기동하세요. (HDB 방식)',expect:{type:'cmd',pattern:/^HDB\s+start$/i},hint:'HDB start 를 입력하세요.',feedback:'HANA 기동 명령이 실행되었습니다.'},
      {instruction:'③ DB 기동 상태를 확인하세요.',expect:{type:'state',key:'dbOn',value:true},hint:'HDB start 실행 후 상태가 자동으로 RUNNING으로 전환됩니다.',feedback:'HANA DB가 RUNNING 상태입니다.'},
      {instruction:'④ AP 서버 탭으로 전환하세요.',expect:{type:'tab',value:'ap'},hint:'상단의 "AP Server (s4happ01)" 탭을 클릭하세요.',haHint:'이중화 모드: 상단의 "AP1 (s4happ01, D00)" 탭을 클릭하세요.',feedback:'AP 탭으로 전환되었습니다.'},
      {instruction:'⑤ SAP 시스템을 기동하세요. (sapcontrol)',expect:{type:'cmd',pattern:/sapcontrol.+-function\s+Start(System|Wait)?(\s|$)/i},hint:'sapcontrol -nr 00 -function Start',feedback:'SAP 기동 명령이 실행되었습니다.'},
      {instruction:'⑥ SAP 기동 상태를 확인하세요. (GetProcessList)',expect:{type:'cmd',pattern:/sapcontrol.+-function\s+GetProcessList/i},hint:'sapcontrol -nr 00 -function GetProcessList',feedback:'프로세스 목록이 조회되었습니다.'},
    ],
    freeform:{description:'SAP 시스템이 완전히 정지된 상태입니다.\nDB 서버(HANA)를 먼저 기동한 후, AP 서버(SAP)를 기동하여 두 시스템 모두 RUNNING 상태로 만드세요.',goalState:{sapOn:true,dbOn:true},hint:'순서: DB 탭 전환 → HDB start → AP 탭 전환 → sapcontrol -nr 00 -function Start'},
  },
  {
    id:'Q002',title:'sapcontrol로 SAP 기동',category:'A. SAP 기동/정지',difficulty:'초급',tab:'ap',
    description:'sapcontrol Start 함수로 SAP를 기동합니다.',
    initialState:{sapOn:false,dbOn:true},
    steps:[
      {instruction:'sapcontrol을 사용하여 SAP 인스턴스를 기동하세요.',expect:{type:'cmd',pattern:/sapcontrol.+-function\s+Start(System|Wait)?\b/i},hint:'sapcontrol -nr 00 -function Start',feedback:'sapcontrol Start 명령이 실행되었습니다.'},
      {instruction:'GetProcessList로 기동 결과를 확인하세요.',expect:{type:'cmd',pattern:/sapcontrol.+-function\s+GetProcessList/i},hint:'sapcontrol -nr 00 -function GetProcessList',feedback:'프로세스 목록이 확인되었습니다.'},
    ],
    freeform:{description:'SAP AP 인스턴스가 정지된 상태입니다.\nsapcontrol 명령어를 사용하여 SAP를 기동하고 GetProcessList로 상태를 확인하세요.',goalState:{sapOn:true},hint:'sapcontrol -nr 00 -function Start'},
  },
  {
    id:'Q003',title:'sapcontrol로 SAP 정지 (StopWait)',category:'A. SAP 기동/정지',difficulty:'초급',tab:'ap',
    description:'sapcontrol StopWait 함수로 SAP 시스템을 정지합니다.',
    initialState:{sapOn:true,dbOn:true},
    steps:[
      {instruction:'sapcontrol StopWait으로 SAP 시스템을 정지하세요.',expect:{type:'cmd',pattern:/sapcontrol.+-function\s+Stop(System|Wait)?(\s|$)/i},hint:'sapcontrol -nr 00 -function StopWait',feedback:'SAP 정지 명령이 실행되었습니다.'},
      {instruction:'정지 상태를 확인하세요. (GetSystemInstanceList)',expect:{type:'cmd',pattern:/sapcontrol.+-function\s+GetSystemInstanceList/i},hint:'sapcontrol -nr 00 -function GetSystemInstanceList',feedback:'인스턴스 목록이 조회되었습니다.'},
    ],
    freeform:{description:'SAP 시스템을 완전히 정지시키세요.',goalState:{sapOn:false},hint:'sapcontrol -nr 00 -function StopWait'},
  },
  {
    id:'Q004',title:'정상 정지 순서 (SAP → DB)',category:'A. SAP 기동/정지',difficulty:'초급',tab:'either',
    description:'SAP 정지 후 HANA DB를 정지하는 표준 순서를 실습합니다.',
    initialState:{sapOn:true,dbOn:true},
    steps:[
      {instruction:'① AP 서버에서 sapcontrol로 SAP를 먼저 정지하세요.',expect:{type:'cmd',pattern:/sapcontrol.+-function\s+Stop(System|Wait)?(\s|$)/i},hint:'sapcontrol -nr 00 -function StopWait',feedback:'SAP 정지 명령이 실행되었습니다.'},
      {instruction:'② SAP 정지 완료 상태를 확인하세요.',expect:{type:'state',key:'sapOn',value:false},hint:'sapcontrol StopWait 완료 후 자동으로 정지 상태가 됩니다.',feedback:'SAP가 정지되었습니다.'},
      {instruction:'③ DB 서버 탭으로 전환하세요.',expect:{type:'tab',value:'db'},hint:'상단 DB Server 탭을 클릭하세요.',haHint:'이중화 모드: 상단의 "DB1 (s4hdb01, Primary)" 탭을 클릭하세요.',feedback:'DB 탭으로 전환되었습니다.'},
      {instruction:'④ HANA DB를 정지하세요.',expect:{type:'cmd',pattern:/^HDB\s+stop$/i},hint:'HDB stop 을 입력하세요.',feedback:'HANA 정지 명령이 실행되었습니다.'},
    ],
    freeform:{description:'SAP 시스템 전체를 올바른 순서로 정지시키세요.\nAP(SAP)를 먼저 정지한 후, DB(HANA)를 정지해야 합니다.',goalState:{sapOn:false,dbOn:false},hint:'순서: sapcontrol -nr 00 -function StopWait → (AP) → HDB stop (DB 탭)'},
  },
  {
    id:'Q005',title:'sapcontrol로 HANA 정지',category:'A. SAP 기동/정지',difficulty:'초급',tab:'db',
    description:'DB 서버에서 sapcontrol Stop으로 HANA를 정지합니다.',
    initialState:{sapOn:false,dbOn:true},
    steps:[
      {instruction:'sapcontrol StopSystem으로 HANA를 정지하세요.',expect:{type:'cmd',pattern:/sapcontrol.+-function\s+Stop(System|Wait)?\b/i},hint:'sapcontrol -nr 00 -function StopSystem',feedback:'HANA 정지 명령이 실행되었습니다.'},
      {instruction:'HANA 상태를 확인하세요.',expect:{type:'state',key:'dbOn',value:false},hint:'Stop 명령 후 자동으로 정지됩니다.',feedback:'HANA가 정지되었습니다.'},
    ],
    freeform:{description:'HANA DB를 sapcontrol 명령어로 정지하세요.',goalState:{dbOn:false},hint:'sapcontrol -nr 00 -function StopSystem'},
  },
  {
    id:'Q006',title:'DB 없이 SAP 기동 시도',category:'A. SAP 기동/정지',difficulty:'중급',tab:'ap',
    description:'DB가 정지된 상태에서 SAP 기동 시 어떤 오류가 발생하는지 확인합니다.',
    initialState:{sapOn:false,dbOn:false},
    steps:[
      {instruction:'DB가 정지된 상태에서 SAP를 기동 시도하세요. (sapcontrol)',expect:{type:'cmd',pattern:/sapcontrol.+-function\s+Start(System|Wait)?(\s|$)/i},hint:'sapcontrol -nr 00 -function Start',feedback:'DB 없이 기동을 시도했습니다. 오류 메시지를 확인하세요.'},
      {instruction:'오류 내용을 확인하고 dev_w0 트레이스를 열어보세요.',expect:{type:'cmd',pattern:/^(cat|vi|less|tail)\s+.*dev_w0/i},hint:'vi /usr/sap/S4H/D00/work/dev_w0',feedback:'Work Process 트레이스가 열렸습니다.'},
    ],
    freeform:{description:'DB가 정지된 상태에서 SAP 기동을 시도하고, 발생하는 오류 메시지를 트레이스 파일에서 확인하세요.',goalState:{},hint:'sapcontrol -nr 00 -function Start → 오류 발생 → vi /usr/sap/S4H/D00/work/dev_w0'},
  },

  // ── B. 프로세스 모니터링 ───────────────────────
  {
    id:'Q007',title:'Work Process 상태 조회 (dpmon)',category:'B. 프로세스 모니터링',difficulty:'초급',tab:'ap',
    description:'dpmon 명령어로 SAP Work Process 상태를 조회합니다.',
    initialState:{sapOn:true,dbOn:true},
    steps:[
      {instruction:'dpmon 명령어를 실행하세요.',expect:{type:'cmd',pattern:/^dpmon(\s|$)/i},hint:'dpmon 을 입력하세요.',feedback:'Dispatcher Monitor가 실행되었습니다.'},
      {instruction:'WP 타입별 개수를 확인하세요. (하단 요약 라인 확인)',expect:{type:'cmd',pattern:/^(dpmon|sm50)(\s|$)/i},hint:'dpmon 출력의 마지막 줄 "DIA: 6/6 BTC: 3/3 ..." 를 확인하세요.',feedback:'WP 요약 정보가 확인되었습니다.'},
    ],
    freeform:{description:'dpmon 명령어로 현재 Work Process 상태를 확인하세요.\nDIA, BTC, SPO, UPD, UPD2 타입별 상태를 파악하세요.',goalState:{},hint:'dpmon 또는 sm50'},
  },
  {
    id:'Q008',title:'ABAPGetWPTable로 WP 조회',category:'B. 프로세스 모니터링',difficulty:'초급',tab:'ap',
    description:'sapcontrol ABAPGetWPTable 함수로 Work Process 테이블을 조회합니다.',
    initialState:{sapOn:true,dbOn:true},
    steps:[
      {instruction:'sapcontrol ABAPGetWPTable을 실행하세요.',expect:{type:'cmd',pattern:/sapcontrol.+-function\s+ABAPGetWPTable/i},hint:'sapcontrol -nr 00 -function ABAPGetWPTable',feedback:'WP 테이블이 조회되었습니다.'},
    ],
    freeform:{description:'sapcontrol ABAPGetWPTable로 Work Process 상세 정보를 조회하세요.',goalState:{},hint:'sapcontrol -nr 00 -function ABAPGetWPTable'},
  },
  {
    id:'Q009',title:'ps로 SAP 프로세스 확인',category:'B. 프로세스 모니터링',difficulty:'초급',tab:'ap',
    description:'ps aux | grep으로 SAP 관련 OS 프로세스를 확인합니다.',
    initialState:{sapOn:true,dbOn:true},
    steps:[
      {instruction:'ps aux | grep dw 로 Dispatcher/Work Process를 확인하세요. (disp+work 는 OS에서 dw.sapS4H_D00 이라는 이름으로 보입니다)',expect:{type:'cmd',pattern:/ps\s+(aux|-ef)\s*\|\s*grep\s+dw/i},hint:'ps aux | grep dw',feedback:'dw.sapS4H_D00 (disp+work) 프로세스가 확인되었습니다.'},
      {instruction:'ps aux | grep icman 으로 ICM 프로세스를 확인하세요.',expect:{type:'cmd',pattern:/ps\s+(aux|-ef)\s*\|\s*grep\s+icman/i},hint:'ps aux | grep icman',feedback:'ICM 프로세스가 확인되었습니다.'},
    ],
    freeform:{description:'ps 명령어로 SAP 프로세스 (disp+work, icman, gwrd)가 실행 중인지 OS 레벨에서 확인하세요.',goalState:{},hint:'ps aux | grep dw   (disp+work 의 OS 프로세스명은 dw.sapS4H_D00)'},
  },
  {
    id:'Q010',title:'Queue 통계 조회',category:'B. 프로세스 모니터링',difficulty:'중급',tab:'ap',
    description:'GetQueueStatistic으로 큐 상태를 확인합니다.',
    initialState:{sapOn:true,dbOn:true},
    steps:[
      {instruction:'sapcontrol GetQueueStatistic을 실행하세요.',expect:{type:'cmd',pattern:/sapcontrol.+-function\s+GetQueueStatistic/i},hint:'sapcontrol -nr 00 -function GetQueueStatistic',feedback:'큐 통계가 조회되었습니다.'},
    ],
    freeform:{description:'GetQueueStatistic으로 DIA/UPD/BTC/SPO 큐의 현재 상태를 확인하세요.',goalState:{},hint:'sapcontrol -nr 00 -function GetQueueStatistic'},
  },
  {
    id:'Q011',title:'HANA 프로세스 상태 조회 (HDB info)',category:'B. 프로세스 모니터링',difficulty:'초급',tab:'db',
    description:'HDB info 명령어로 HANA 프로세스 상태를 조회합니다.',
    initialState:{sapOn:false,dbOn:true},
    steps:[
      {instruction:'HDB info 를 실행하여 HANA 프로세스를 확인하세요.',expect:{type:'cmd',pattern:/^HDB\s+info$/i},hint:'HDB info 를 입력하세요.',feedback:'HANA 프로세스 정보가 표시되었습니다.'},
    ],
    freeform:{description:'HDB info 명령어로 HANA 프로세스 (hdbdaemon, hdbnameserver, hdbindexserver 등)의 PID와 상태를 확인하세요.',goalState:{},hint:'HDB info'},
  },
  {
    id:'Q012',title:'HANA GetProcessList (sapcontrol)',category:'B. 프로세스 모니터링',difficulty:'초급',tab:'db',
    description:'DB 서버에서 sapcontrol GetProcessList로 HANA 서비스 상태를 조회합니다.',
    initialState:{sapOn:false,dbOn:true},
    steps:[
      {instruction:'sapcontrol -nr 00 -function GetProcessList 를 실행하세요.',expect:{type:'cmd',pattern:/sapcontrol.+-function\s+GetProcessList/i},hint:'sapcontrol -nr 00 -function GetProcessList',feedback:'HANA 프로세스 목록이 조회되었습니다.'},
    ],
    freeform:{description:'sapcontrol GetProcessList로 HANA 서비스 상태(GREEN/GRAY)를 확인하세요.',goalState:{},hint:'sapcontrol -nr 00 -function GetProcessList'},
  },

  // ── C. 파일/로그 분석 ─────────────────────────
  {
    id:'Q013',title:'Work Process 트레이스 열기',category:'C. 파일/로그 분석',difficulty:'초급',tab:'ap',
    description:'vi 명령어로 dev_w0 트레이스 파일을 열어봅니다.',
    initialState:{sapOn:true,dbOn:true},
    steps:[
      {instruction:'vi로 dev_w0 파일을 열어보세요.',expect:{type:'cmd',pattern:/^(vi|vim|cat|less)\s+.*dev_w0/i},hint:'vi /usr/sap/S4H/D00/work/dev_w0',feedback:'dev_w0 파일이 열렸습니다.'},
    ],
    freeform:{description:'/usr/sap/S4H/D00/work/dev_w0 파일을 열어 Work Process 트레이스 내용을 확인하세요.',goalState:{},hint:'vi /usr/sap/S4H/D00/work/dev_w0'},
  },
  {
    id:'Q014',title:'ERROR 로그 grep 검색',category:'C. 파일/로그 분석',difficulty:'초급',tab:'ap',
    description:'grep으로 dev_w0에서 ERROR 라인만 추출합니다.',
    initialState:{sapOn:true,dbOn:true},
    steps:[
      {instruction:'dev_w0에서 ERROR 키워드를 grep으로 검색하세요.',expect:{type:'cmd',pattern:/grep\s+(-[a-z]+\s+)*ERROR\s+.*dev_w0/i},hint:'grep ERROR /usr/sap/S4H/D00/work/dev_w0',feedback:'ERROR 라인이 추출되었습니다.'},
    ],
    freeform:{description:'dev_w0 트레이스 파일에서 ERROR 또는 FAIL 키워드가 포함된 라인만 확인하세요.',goalState:{},hint:'grep ERROR /usr/sap/S4H/D00/work/dev_w0'},
  },
  {
    id:'Q015',title:'tail -f로 실시간 로그 확인',category:'C. 파일/로그 분석',difficulty:'초급',tab:'ap',
    description:'tail -f로 dev_w0 파일을 실시간 추적합니다.',
    initialState:{sapOn:true,dbOn:true},
    steps:[
      {instruction:'tail -f로 dev_w0을 실시간 추적하세요. (Ctrl+C로 종료)',expect:{type:'cmd',pattern:/^tail\s+.*-f\s+.*dev_w0|^tail\s+-f\s+.*dev_w0/i},hint:'tail -f /usr/sap/S4H/D00/work/dev_w0',feedback:'tail -f 시뮬레이션이 시작되었습니다. Ctrl+C로 종료하세요.'},
    ],
    freeform:{description:'tail -f 명령으로 dev_w0 파일을 실시간으로 모니터링하세요.',goalState:{},hint:'tail -f /usr/sap/S4H/D00/work/dev_w0'},
  },
  {
    id:'Q016',title:'HANA trace 파일 확인',category:'C. 파일/로그 분석',difficulty:'초급',tab:'db',
    description:'HANA nameserver 트레이스 파일을 조회합니다.',
    initialState:{sapOn:false,dbOn:true},
    steps:[
      {instruction:'nameserver 트레이스 파일을 열어보세요.',expect:{type:'cmd',pattern:/^(vi|cat|less|tail)\s+.*nameserver.*\.trc/i},hint:'vi /usr/sap/S4H/HDB00/s4hdb01/trace/nameserver_s4hdb01.30001.000.trc',feedback:'nameserver 트레이스가 열렸습니다.'},
    ],
    freeform:{description:'/usr/sap/S4H/HDB00/s4hdb01/trace/ 아래 nameserver 트레이스 파일을 열어 내용을 확인하세요.',goalState:{},hint:'ls /usr/sap/S4H/HDB00/trace 후 해당 파일을 cat 또는 vi로 열기'},
  },
  {
    id:'Q017',title:'find로 .trc 파일 검색',category:'C. 파일/로그 분석',difficulty:'초급',tab:'db',
    description:'find 명령어로 HANA 트레이스(.trc) 파일을 검색합니다. (.trc 는 DB 서버의 HANA 트레이스 디렉터리에 있습니다)',
    initialState:{sapOn:true,dbOn:true},
    steps:[
      {instruction:'find로 /usr/sap 아래 .trc 파일을 검색하세요.',expect:{type:'cmd',pattern:/^find\s+.*\.trc/i},hint:'find /usr/sap -name "*.trc"',feedback:'trc 파일 목록이 검색되었습니다.'},
    ],
    freeform:{description:'find 명령어로 /usr/sap 하위의 모든 .trc 파일을 찾으세요.',goalState:{},hint:'find /usr/sap -name "*.trc"'},
  },
  {
    id:'Q018',title:'backup.log 확인',category:'C. 파일/로그 분석',difficulty:'초급',tab:'db',
    description:'HANA 백업 로그 파일을 조회합니다.',
    initialState:{sapOn:false,dbOn:true},
    steps:[
      {instruction:'backup.log 파일을 열어 마지막 백업 결과를 확인하세요.',expect:{type:'cmd',pattern:/^(cat|vi|less|tail)\s+.*backup\.log/i},hint:'cat /usr/sap/S4H/HDB00/s4hdb01/trace/backup.log',feedback:'백업 로그가 열렸습니다.'},
    ],
    freeform:{description:'backup.log에서 마지막 데이터 백업의 성공/실패 여부를 확인하세요.',goalState:{},hint:'cat /usr/sap/S4H/HDB00/s4hdb01/trace/backup.log'},
  },
  {
    id:'Q019',title:'ABAPReadSyslog 시스템 로그 확인',category:'C. 파일/로그 분석',difficulty:'중급',tab:'ap',
    description:'sapcontrol ABAPReadSyslog로 시스템 로그를 조회합니다.',
    initialState:{sapOn:true,dbOn:true},
    steps:[
      {instruction:'ABAPReadSyslog를 실행하여 시스템 로그를 확인하세요.',expect:{type:'cmd',pattern:/sapcontrol.+-function\s+ABAPReadSyslog/i},hint:'sapcontrol -nr 00 -function ABAPReadSyslog',feedback:'시스템 로그가 조회되었습니다.'},
      {instruction:'grep으로 ERROR 타입만 필터링하세요.',expect:{type:'cmd',pattern:/sapcontrol.+ABAPReadSyslog.*\|.*grep.*E\b|grep.*E.*sapcontrol.*ABAPReadSyslog/i},hint:'sapcontrol -nr 00 -function ABAPReadSyslog | grep "E,"',feedback:'오류 로그가 필터링되었습니다.'},
    ],
    freeform:{description:'ABAPReadSyslog로 시스템 로그를 확인하고, 오류(E 타입) 메시지를 grep으로 추출하세요.',goalState:{},hint:'sapcontrol -nr 00 -function ABAPReadSyslog'},
  },
  {
    id:'Q020',title:'find -size로 대용량 파일 검색',category:'C. 파일/로그 분석',difficulty:'중급',tab:'ap',
    description:'find -size 옵션으로 100MB 이상 파일을 검색합니다.',
    initialState:{sapOn:true,dbOn:true},
    steps:[
      {instruction:'find로 /usr/sap/trans에서 100MB 이상 파일을 검색하세요.',expect:{type:'cmd',pattern:/^find\s+.*-size\s+\+\d+[mMgG]/i},hint:'find /usr/sap/trans -size +100M',feedback:'대용량 파일이 검색되었습니다.'},
    ],
    freeform:{description:'find -size 옵션으로 전송 디렉토리(/usr/sap/trans)에서 100MB 이상인 파일을 찾으세요.',goalState:{},hint:'find /usr/sap/trans -size +100M'},
  },
  {
    id:'Q021',title:'find -mtime으로 최근 수정 파일 검색',category:'C. 파일/로그 분석',difficulty:'중급',tab:'ap',
    description:'find -mtime 옵션으로 최근 1일 이내 수정된 파일을 검색합니다.',
    initialState:{sapOn:true,dbOn:true},
    steps:[
      {instruction:'최근 1일 이내 수정된 파일을 /usr/sap/S4H/D00/work에서 검색하세요.',expect:{type:'cmd',pattern:/^find\s+.*-mtime\s+-\d+/i},hint:'find /usr/sap/S4H/D00/work -mtime -1',feedback:'최근 수정 파일 목록이 검색되었습니다.'},
    ],
    freeform:{description:'find -mtime 옵션으로 Work 디렉토리에서 최근 1일 이내 변경된 파일을 검색하세요.',goalState:{},hint:'find /usr/sap/S4H/D00/work -mtime -1'},
  },

  // ── D. 프로파일 파라미터 ──────────────────────
  {
    id:'Q022',title:'DEFAULT.PFL 파라미터 확인',category:'D. 프로파일 파라미터',difficulty:'초급',tab:'ap',
    description:'cat으로 DEFAULT.PFL 프로파일 파일을 조회합니다.',
    initialState:{sapOn:true,dbOn:true},
    steps:[
      {instruction:'DEFAULT.PFL 파일 내용을 출력하세요.',expect:{type:'cmd',pattern:/^(cat|vi|less)\s+.*DEFAULT\.PFL/i},hint:'cat /usr/sap/S4H/SYS/profile/DEFAULT.PFL',feedback:'DEFAULT.PFL 내용이 표시되었습니다.'},
      {instruction:'rdisp 파라미터만 grep으로 필터링하세요.',expect:{type:'cmd',pattern:/grep\s+.*rdisp.*DEFAULT\.PFL|DEFAULT\.PFL.*\|.*grep.*rdisp/i},hint:'grep rdisp /usr/sap/S4H/SYS/profile/DEFAULT.PFL',feedback:'rdisp 파라미터가 필터링되었습니다.'},
    ],
    freeform:{description:'DEFAULT.PFL 파일을 열어 Work Process 개수(rdisp/wp_no_dia 등)를 확인하세요.',goalState:{},hint:'cat /usr/sap/S4H/SYS/profile/DEFAULT.PFL'},
  },
  {
    id:'Q023',title:'sappfpar로 파라미터 조회',category:'D. 프로파일 파라미터',difficulty:'초급',tab:'ap',
    description:'sappfpar 명령어로 특정 파라미터 값을 조회합니다.',
    initialState:{sapOn:true,dbOn:true},
    steps:[
      {instruction:'sappfpar 로 DIA Work Process 개수(rdisp/wp_no_dia)를 조회하세요. (sappfpar <파라미터> pf=<프로파일>)',expect:{type:'cmd',pattern:/^sappfpar\s+(-v\s+)?rdisp\/wp_no_dia\s+pf=\S+$/i},hint:'sappfpar rdisp/wp_no_dia pf=/usr/sap/S4H/SYS/profile/S4H_D00_s4happ01',feedback:'6 — 값만 출력됩니다.'},
    ],
    freeform:{description:'sappfpar 명령어로 DIA Work Process 개수(rdisp/wp_no_dia) 파라미터 값을 조회하세요.',goalState:{},hint:'sappfpar rdisp/wp_no_dia pf=/usr/sap/S4H/SYS/profile/S4H_D00_s4happ01'},
  },
  {
    id:'Q024',title:'sappfpar check 전체 파라미터 점검',category:'D. 프로파일 파라미터',difficulty:'초급',tab:'ap',
    description:'sappfpar check로 전체 프로파일 파라미터 점검을 실행합니다.',
    initialState:{sapOn:true,dbOn:true},
    steps:[
      {instruction:'sappfpar check pf=<인스턴스 프로파일 경로>를 실행하세요.',expect:{type:'cmd',pattern:/sappfpar\s+check\s+pf=/i},hint:'sappfpar check pf=/usr/sap/S4H/SYS/profile/S4H_D00_s4happ01',feedback:'전체 파라미터 점검이 실행되었습니다.'},
    ],
    freeform:{description:'sappfpar check 명령으로 인스턴스 프로파일의 모든 파라미터를 점검하세요.',goalState:{},hint:'sappfpar check pf=/usr/sap/S4H/SYS/profile/S4H_D00_s4happ01'},
  },
  {
    id:'Q025',title:'sapcontrol ParameterValue 조회',category:'D. 프로파일 파라미터',difficulty:'초급',tab:'ap',
    description:'sapcontrol ParameterValue로 런타임 파라미터를 조회합니다.',
    initialState:{sapOn:true,dbOn:true},
    steps:[
      {instruction:'rdisp/wp_no_dia 파라미터 값을 sapcontrol로 조회하세요.',expect:{type:'cmd',pattern:/sapcontrol.+-function\s+ParameterValue\s+rdisp\/wp_no_dia/i},hint:'sapcontrol -nr 00 -function ParameterValue rdisp/wp_no_dia',feedback:'파라미터 값이 조회되었습니다.'},
    ],
    freeform:{description:'sapcontrol ParameterValue 함수로 em/initial_size_MB 파라미터 값을 조회하세요.',goalState:{},hint:'sapcontrol -nr 00 -function ParameterValue em/initial_size_MB'},
  },
  {
    id:'Q026',title:'인스턴스 프로파일 확인',category:'D. 프로파일 파라미터',difficulty:'초급',tab:'ap',
    description:'인스턴스 프로파일 파일을 열어 DB 연결 설정을 확인합니다.',
    initialState:{sapOn:true,dbOn:true},
    steps:[
      {instruction:'인스턴스 프로파일을 열어 dbs/hdb/dbhost 값을 확인하세요.',expect:{type:'cmd',pattern:/^(cat|vi|less)\s+.*S4H_D00_s4happ01/i},hint:'vi /usr/sap/S4H/SYS/profile/S4H_D00_s4happ01',feedback:'인스턴스 프로파일이 열렸습니다.'},
      {instruction:'grep으로 dbs/ 설정만 필터링하세요.',expect:{type:'cmd',pattern:/grep\s+.*dbs.*S4H_D00|S4H_D00.*\|.*grep.*dbs/i},hint:'grep dbs /usr/sap/S4H/SYS/profile/S4H_D00_s4happ01',feedback:'DB 연결 설정이 필터링되었습니다.'},
    ],
    freeform:{description:'인스턴스 프로파일에서 dbs/hdb/dbhost, dbs/hdb/dbname 설정을 확인하세요.',goalState:{},hint:'cat /usr/sap/S4H/SYS/profile/S4H_D00_s4happ01'},
  },

  // ── E. 네트워크/포트 ──────────────────────────
  {
    id:'Q027',title:'SAP 포트 상태 확인 (netstat)',category:'E. 네트워크/포트',difficulty:'초급',tab:'ap',
    description:'netstat -tlnp로 SAP 관련 포트 상태를 확인합니다.',
    initialState:{sapOn:true,dbOn:true},
    steps:[
      {instruction:'netstat -tlnp 로 포트 목록을 확인하세요.',expect:{type:'cmd',pattern:/^netstat\s+(-[a-z]+\s+)*-[tlnp]*t[lnp]*|^netstat\s+-tlnp/i},hint:'netstat -tlnp',feedback:'포트 목록이 표시되었습니다.'},
      {instruction:'grep으로 3200 포트만 필터링하세요.',expect:{type:'cmd',pattern:/netstat.*\|\s*grep\s+3200|grep\s+3200.*netstat/i},hint:'netstat -tlnp | grep 3200',feedback:'3200 포트(SAP Dispatcher)가 확인되었습니다.'},
    ],
    freeform:{description:'netstat -tlnp로 SAP Dispatcher 포트(3200)와 ICM 포트(8000, 44300)가 Listen 상태인지 확인하세요.',goalState:{},hint:'netstat -tlnp'},
  },
  {
    id:'Q028',title:'lsof로 특정 포트 점유 프로세스 확인',category:'E. 네트워크/포트',difficulty:'초급',tab:'ap',
    description:'lsof -i :3200으로 포트를 점유한 프로세스를 확인합니다.',
    initialState:{sapOn:true,dbOn:true},
    steps:[
      {instruction:'lsof -i :3200 으로 Dispatcher 포트 점유 프로세스를 확인하세요.',expect:{type:'cmd',pattern:/^lsof\s+-i\s+:3200/i},hint:'lsof -i :3200',feedback:'포트 3200 점유 프로세스가 표시되었습니다.'},
    ],
    freeform:{description:'lsof 명령어로 8000 포트(ICM HTTP)를 점유한 프로세스를 확인하세요.',goalState:{},hint:'lsof -i :8000'},
  },
  {
    id:'Q029',title:'lgtst 메시지 서버 연결 확인',category:'E. 네트워크/포트',difficulty:'중급',tab:'ap',
    description:'lgtst로 SAP 메시지 서버 연결을 테스트합니다.',
    initialState:{sapOn:true,dbOn:true},
    steps:[
      {instruction:'lgtst 명령어로 메시지 서버 연결을 테스트하세요.',expect:{type:'cmd',pattern:/^lgtst(\s|$)/i},hint:'lgtst -H s4happ01 -S sapmsS4H',feedback:'메시지 서버 연결이 확인되었습니다.'},
    ],
    freeform:{description:'lgtst 명령어로 Message Server(sapmsS4H)에 연결이 가능한지 테스트하세요.',goalState:{},hint:'lgtst -H s4happ01 -S sapmsS4H'},
  },
  {
    id:'Q030',title:'ping으로 호스트 연결 확인',category:'E. 네트워크/포트',difficulty:'초급',tab:'ap',
    description:'ping 명령어로 DB 서버와의 네트워크 연결을 확인합니다.',
    initialState:{sapOn:true,dbOn:true},
    steps:[
      {instruction:'ping으로 DB 서버(s4hdb01)에 연결 가능한지 확인하세요.',expect:{type:'cmd',pattern:/^ping\s+(-[cC]\s*\d+\s+)?s4hdb01/i},hint:'ping -c 4 s4hdb01',feedback:'s4hdb01로 ping이 전송되었습니다.'},
    ],
    freeform:{description:'ping 명령어로 s4hdb01 서버와의 네트워크 연결이 정상인지 확인하세요.',goalState:{},hint:'ping -c 4 s4hdb01'},
  },
  {
    id:'Q031',title:'R3trans DB 연결 테스트',category:'E. 네트워크/포트',difficulty:'초급',tab:'ap',
    description:'R3trans -d로 SAP에서 DB로의 연결을 테스트합니다.',
    initialState:{sapOn:false,dbOn:true},
    steps:[
      {instruction:'R3trans -d 를 실행하여 DB 연결을 테스트하세요.',expect:{type:'cmd',pattern:/^R3trans\s+-d$/i},hint:'R3trans -d',feedback:'R3trans DB 연결 테스트가 실행되었습니다.'},
    ],
    freeform:{description:'R3trans -d로 AP 서버에서 HANA DB(s4hdb01.corp.com)로의 연결을 테스트하세요.',goalState:{},hint:'R3trans -d'},
  },
  {
    id:'Q032',title:'HANA 포트 확인 (netstat)',category:'E. 네트워크/포트',difficulty:'초급',tab:'db',
    description:'DB 서버에서 netstat으로 HANA 포트를 확인합니다.',
    initialState:{sapOn:false,dbOn:true},
    steps:[
      {instruction:'netstat -tlnp | grep 30 으로 HANA 포트를 확인하세요.',expect:{type:'cmd',pattern:/netstat.*\|\s*grep\s+30|netstat.*30/i},hint:'netstat -tlnp | grep 30',feedback:'HANA 관련 포트(30001, 30003 등)가 확인되었습니다.'},
    ],
    freeform:{description:'netstat으로 HANA SQL 포트(30015)와 System DB 포트(30013)가 Listen 중인지 확인하세요.',goalState:{},hint:'netstat -tlnp | grep 30'},
  },

  // ── F. HANA DB 관리 ───────────────────────────
  {
    id:'Q033',title:'M_SERVICES 조회',category:'F. HANA DB 관리',difficulty:'초급',tab:'db',
    description:'hdbsql로 M_SERVICES 뷰를 조회하여 HANA 서비스 상태를 확인합니다.',
    initialState:{sapOn:false,dbOn:true},
    steps:[
      {instruction:'hdbsql로 M_SERVICES를 조회하세요.',expect:{type:'cmd',pattern:/hdbsql.*M_SERVICES/i},hint:'hdbsql -i 00 -u SYSTEM -p <pw> "SELECT * FROM M_SERVICES"',feedback:'HANA 서비스 목록이 조회되었습니다.'},
    ],
    freeform:{description:'hdbsql M_SERVICES 뷰에서 HANA 서비스 목록과 상태를 확인하세요.',goalState:{},hint:'hdbsql -i 00 -u SYSTEM -p <pw> "SELECT * FROM M_SERVICES"'},
  },
  {
    id:'Q034',title:'M_CONNECTIONS 조회',category:'F. HANA DB 관리',difficulty:'초급',tab:'db',
    description:'hdbsql M_CONNECTIONS로 현재 DB 연결 목록을 조회합니다.',
    initialState:{sapOn:true,dbOn:true},
    steps:[
      {instruction:'hdbsql로 M_CONNECTIONS를 조회하세요.',expect:{type:'cmd',pattern:/hdbsql.*M_CONNECTIONS/i},hint:'hdbsql -i 00 -u SYSTEM -p <pw> "SELECT * FROM M_CONNECTIONS"',feedback:'DB 연결 목록이 조회되었습니다.'},
    ],
    freeform:{description:'M_CONNECTIONS 뷰에서 SAPABAP1 사용자의 DB 연결 상태를 확인하세요.',goalState:{},hint:'hdbsql -i 00 -u SYSTEM -p <pw> "SELECT * FROM M_CONNECTIONS"'},
  },
  {
    id:'Q035',title:'M_SYSTEM_OVERVIEW 조회',category:'F. HANA DB 관리',difficulty:'초급',tab:'db',
    description:'hdbsql M_SYSTEM_OVERVIEW로 시스템 전반 상태를 확인합니다.',
    initialState:{sapOn:false,dbOn:true},
    steps:[
      {instruction:'M_SYSTEM_OVERVIEW를 hdbsql로 조회하세요.',expect:{type:'cmd',pattern:/hdbsql.*M_SYSTEM_OVERVIEW/i},hint:'hdbsql -i 00 -u SYSTEM -p <pw> "SELECT * FROM M_SYSTEM_OVERVIEW"',feedback:'시스템 개요가 조회되었습니다.'},
    ],
    freeform:{description:'M_SYSTEM_OVERVIEW에서 HANA 버전, 메모리 사용량, 알람 개수를 확인하세요.',goalState:{},hint:'hdbsql -i 00 -u SYSTEM -p <pw> "SELECT * FROM M_SYSTEM_OVERVIEW"'},
  },
  {
    id:'Q036',title:'hdbuserstore 키 관리',category:'F. HANA DB 관리',difficulty:'중급',tab:'db',
    description:'hdbuserstore로 사용자 키를 조회하고 신규 키를 추가합니다.',
    initialState:{sapOn:false,dbOn:true},
    steps:[
      {instruction:'hdbuserstore list로 현재 저장된 키 목록을 확인하세요.',expect:{type:'cmd',pattern:/^hdbuserstore\s+list$/i},hint:'hdbuserstore list',feedback:'저장된 키 목록이 표시되었습니다.'},
      {instruction:'BKPKEY 키 상세 정보를 조회하세요.',expect:{type:'cmd',pattern:/^hdbuserstore\s+get\s+BKPKEY$/i},hint:'hdbuserstore get BKPKEY',feedback:'BKPKEY 정보가 조회되었습니다.'},
      {instruction:'MONKEY라는 새 키를 추가하세요. (HOST:PORT USER PW 임의 지정)',expect:{type:'cmd',pattern:/^hdbuserstore\s+set\s+MONKEY\s+/i},hint:'hdbuserstore set MONKEY s4hdb01:30015 MONUSER MonP@ss1',feedback:'MONKEY 키가 추가되었습니다.'},
    ],
    freeform:{description:'hdbuserstore로 현재 키 목록을 확인하고, 신규 모니터링 키(MONKEY)를 추가하세요.',goalState:{},hint:'hdbuserstore list → hdbuserstore set MONKEY ...'},
  },
  {
    id:'Q037',title:'HANA 버전 확인',category:'F. HANA DB 관리',difficulty:'초급',tab:'db',
    description:'HDB version으로 HANA 버전 정보를 확인합니다.',
    initialState:{sapOn:false,dbOn:true},
    steps:[
      {instruction:'HDB version 을 실행하세요.',expect:{type:'cmd',pattern:/^HDB\s+version$/i},hint:'HDB version',feedback:'HANA 버전 정보가 표시되었습니다.'},
    ],
    freeform:{description:'HDB version 명령어로 현재 HANA 버전과 빌드 정보를 확인하세요.',goalState:{},hint:'HDB version'},
  },
  {
    id:'Q038',title:'M_DATABASES 조회',category:'F. HANA DB 관리',difficulty:'초급',tab:'db',
    description:'hdbsql M_DATABASES로 데이터베이스 목록을 조회합니다.',
    initialState:{sapOn:false,dbOn:true},
    steps:[
      {instruction:'M_DATABASES를 조회하세요.',expect:{type:'cmd',pattern:/hdbsql.*M_DATABASES/i},hint:'hdbsql -i 00 -u SYSTEM -p <pw> "SELECT * FROM M_DATABASES"',feedback:'데이터베이스 목록이 조회되었습니다.'},
    ],
    freeform:{description:'M_DATABASES에서 SYSTEMDB와 S4H 테넌트 DB의 상태를 확인하세요.',goalState:{},hint:'hdbsql -i 00 -u SYSTEM -p <pw> "SELECT * FROM M_DATABASES"'},
  },

  // ── G. HANA 백업 ──────────────────────────────
  {
    id:'Q039',title:'M_BACKUP_CATALOG 조회',category:'G. HANA 백업',difficulty:'초급',tab:'db',
    description:'hdbsql M_BACKUP_CATALOG로 최근 백업 이력을 확인합니다.',
    initialState:{sapOn:false,dbOn:true},
    steps:[
      {instruction:'M_BACKUP_CATALOG를 조회하여 백업 이력을 확인하세요.',expect:{type:'cmd',pattern:/hdbsql.*M_BACKUP_CATALOG/i},hint:'hdbsql -i 00 -u SYSTEM -p <pw> "SELECT * FROM M_BACKUP_CATALOG"',feedback:'백업 카탈로그가 조회되었습니다.'},
    ],
    freeform:{description:'M_BACKUP_CATALOG에서 마지막 데이터 백업 날짜와 성공 여부를 확인하세요.',goalState:{},hint:'hdbsql -i 00 -u SYSTEM -p <pw> "SELECT * FROM M_BACKUP_CATALOG"'},
  },
  {
    id:'Q040',title:'hdbbackupdiag 백업 진단',category:'G. HANA 백업',difficulty:'초급',tab:'db',
    description:'hdbbackupdiag --check로 백업 설정 전반을 진단합니다.',
    initialState:{sapOn:false,dbOn:true},
    steps:[
      {instruction:'hdbbackupdiag --check 를 실행하세요.',expect:{type:'cmd',pattern:/^hdbbackupdiag\s+--check$/i},hint:'hdbbackupdiag --check',feedback:'백업 진단이 실행되었습니다.'},
    ],
    freeform:{description:'hdbbackupdiag --check로 마지막 데이터 백업과 로그 백업 상태를 진단하세요.',goalState:{},hint:'hdbbackupdiag --check'},
  },
  {
    id:'Q041',title:'백업 디렉토리 파일 확인',category:'G. HANA 백업',difficulty:'초급',tab:'db',
    description:'ls로 /hana/backup 디렉토리 구조를 확인합니다.',
    initialState:{sapOn:false,dbOn:true},
    steps:[
      {instruction:'ls /hana/backup/data 로 데이터 백업 파일을 확인하세요.',expect:{type:'cmd',pattern:/^ls\s+(-[la]+\s+)?.*hana\/backup\/data/i},hint:'ls -l /hana/backup/data',feedback:'데이터 백업 파일 목록이 확인되었습니다.'},
      {instruction:'backup.log 파일을 열어 마지막 백업을 확인하세요.',expect:{type:'cmd',pattern:/^(cat|vi|tail)\s+.*backup\.log/i},hint:'cat /usr/sap/S4H/HDB00/s4hdb01/trace/backup.log',feedback:'백업 로그가 열렸습니다.'},
    ],
    freeform:{description:'/hana/backup 디렉토리 구조를 확인하고, 최근 완료된 백업 파일을 식별하세요.',goalState:{},hint:'ls /hana/backup/data → cat backup.log'},
  },
  {
    id:'Q042',title:'M_DISK_USAGE로 볼륨 사용량 확인',category:'G. HANA 백업',difficulty:'중급',tab:'db',
    description:'M_DISK_USAGE 뷰로 데이터/로그 볼륨 사용량을 확인합니다.',
    initialState:{sapOn:false,dbOn:true},
    steps:[
      {instruction:'M_DISK_USAGE를 조회하세요.',expect:{type:'cmd',pattern:/hdbsql.*M_DISK_USAGE/i},hint:'hdbsql -i 00 -u SYSTEM -p <pw> "SELECT * FROM M_DISK_USAGE"',feedback:'디스크 사용량이 조회되었습니다.'},
    ],
    freeform:{description:'M_DISK_USAGE로 DATA, LOG, TRACE 볼륨 사용량을 확인하세요.',goalState:{},hint:'hdbsql -i 00 -u SYSTEM -p <pw> "SELECT * FROM M_DISK_USAGE"'},
  },

  // ── H. 디스크/스토리지 ────────────────────────
  {
    id:'Q043',title:'df로 파일시스템 사용량 확인',category:'H. 디스크/스토리지',difficulty:'초급',tab:'ap',
    description:'df -h로 AP 서버 파일시스템 사용량을 확인합니다.',
    initialState:{sapOn:true,dbOn:true},
    steps:[
      {instruction:'df -h 를 실행하여 파일시스템 사용량을 확인하세요.',expect:{type:'cmd',pattern:/^df(\s+-[hH])?\s*$/i},hint:'df -h',feedback:'파일시스템 사용량이 표시되었습니다.'},
      {instruction:'/usr/sap 파티션의 사용률을 확인하세요. (grep 활용)',expect:{type:'cmd',pattern:/df.*\|\s*grep\s+sap|grep.*sap.*df/i},hint:'df -h | grep sap',feedback:'/usr/sap 사용률이 필터링되었습니다.'},
    ],
    freeform:{description:'df -h로 AP 서버의 각 파티션 사용률을 확인하고, /usr/sap가 어느 정도 사용 중인지 파악하세요.',goalState:{},hint:'df -h 또는 df -h | grep sap'},
  },
  {
    id:'Q044',title:'du로 디렉토리 크기 확인',category:'H. 디스크/스토리지',difficulty:'중급',tab:'ap',
    description:'du 명령어로 /usr/sap/trans 디렉토리 크기를 확인합니다.',
    initialState:{sapOn:true,dbOn:true},
    steps:[
      {instruction:'du -sh /usr/sap/trans 로 전송 디렉토리 총 크기를 확인하세요.',expect:{type:'cmd',pattern:/^du\s+(-[sh]+\s+)?.*trans/i},hint:'du -sh /usr/sap/trans',feedback:'전송 디렉토리 크기가 표시되었습니다.'},
      {instruction:'du -h --max-depth=1 /usr/sap/trans 로 하위 디렉토리별 크기를 확인하세요.',expect:{type:'cmd',pattern:/^du\s+.*--max-depth.*trans|^du\s+.*trans.*--max-depth/i},hint:'du -h --max-depth=1 /usr/sap/trans',feedback:'하위 디렉토리별 크기가 표시되었습니다.'},
    ],
    freeform:{description:'du 명령어로 /usr/sap/trans 전송 디렉토리와 그 하위 디렉토리(data, cofiles, log)별 크기를 확인하세요.',goalState:{},hint:'du -sh /usr/sap/trans → du -h --max-depth=1 /usr/sap/trans'},
  },
  {
    id:'Q045',title:'HANA 볼륨 사용량 (df)',category:'H. 디스크/스토리지',difficulty:'초급',tab:'db',
    description:'DB 서버에서 df -h로 HANA 볼륨 사용량을 확인합니다.',
    initialState:{sapOn:false,dbOn:true},
    steps:[
      {instruction:'df -h | grep hana 로 HANA 볼륨 사용량을 확인하세요.',expect:{type:'cmd',pattern:/df.*\|\s*grep\s+hana|df\s+-h\s*$/i},hint:'df -h | grep hana',feedback:'HANA 볼륨 사용량이 확인되었습니다.'},
    ],
    freeform:{description:'df -h로 /hana/data, /hana/log, /hana/shared 볼륨의 사용률을 확인하세요.',goalState:{},hint:'df -h | grep hana'},
  },
  {
    id:'Q046',title:'M_VOLUME_SIZES 볼륨 조회',category:'H. 디스크/스토리지',difficulty:'중급',tab:'db',
    description:'hdbsql M_VOLUME_SIZES로 HANA 내부 볼륨 크기를 조회합니다.',
    initialState:{sapOn:false,dbOn:true},
    steps:[
      {instruction:'M_VOLUME_SIZES를 조회하세요.',expect:{type:'cmd',pattern:/hdbsql.*M_VOLUME_SIZES/i},hint:'hdbsql -i 00 -u SYSTEM -p <pw> "SELECT * FROM M_VOLUME_SIZES"',feedback:'볼륨 크기 정보가 조회되었습니다.'},
    ],
    freeform:{description:'M_VOLUME_SIZES 뷰에서 DATA 볼륨의 총 크기(TOTAL_SIZE)와 사용량(USED_SIZE)을 확인하세요.',goalState:{},hint:'hdbsql -i 00 -u SYSTEM -p <pw> "SELECT * FROM M_VOLUME_SIZES"'},
  },
  {
    id:'Q047',title:'전송 디렉토리 파일 목록 확인',category:'H. 디스크/스토리지',difficulty:'초급',tab:'ap',
    description:'ls로 전송 data/cofiles 디렉토리 내용을 확인합니다.',
    initialState:{sapOn:true,dbOn:true},
    steps:[
      {instruction:'ls /usr/sap/trans/data 로 데이터 파일 목록을 확인하세요.',expect:{type:'cmd',pattern:/^ls\s+.*trans\/data/i},hint:'ls /usr/sap/trans/data',feedback:'전송 데이터 파일 목록이 확인되었습니다.'},
      {instruction:'ls /usr/sap/trans/cofiles 로 코파일 목록을 확인하세요.',expect:{type:'cmd',pattern:/^ls\s+.*trans\/cofiles/i},hint:'ls /usr/sap/trans/cofiles',feedback:'코파일 목록이 확인되었습니다.'},
    ],
    freeform:{description:'/usr/sap/trans/data와 /usr/sap/trans/cofiles 디렉토리의 파일 목록을 확인하세요.',goalState:{},hint:'ls /usr/sap/trans/data'},
  },

  // ── I. 메모리/성능 ────────────────────────────
  {
    id:'Q048',title:'free -m으로 메모리 사용량 확인',category:'I. 메모리/성능',difficulty:'초급',tab:'ap',
    description:'free -m으로 AP 서버 메모리 사용량을 확인합니다.',
    initialState:{sapOn:true,dbOn:true},
    steps:[
      {instruction:'free -m 을 실행하세요.',expect:{type:'cmd',pattern:/^free(\s+-[mMgGbBkK])?$/i},hint:'free -m',feedback:'메모리 사용량이 표시되었습니다.'},
    ],
    freeform:{description:'free -m으로 AP 서버의 총 메모리, 사용 중인 메모리, available 메모리를 확인하세요.',goalState:{},hint:'free -m'},
  },
  {
    id:'Q049',title:'top으로 CPU/메모리 사용 프로세스 확인',category:'I. 메모리/성능',difficulty:'초급',tab:'ap',
    description:'top 명령어로 CPU와 메모리를 많이 사용하는 프로세스를 확인합니다.',
    initialState:{sapOn:true,dbOn:true},
    steps:[
      {instruction:'top 명령어를 실행하여 프로세스 자원 사용량을 확인하세요.',expect:{type:'cmd',pattern:/^top$/i},hint:'top',feedback:'시스템 자원 현황이 표시되었습니다.'},
    ],
    freeform:{description:'top 명령어로 CPU 사용률이 가장 높은 프로세스를 확인하세요.',goalState:{},hint:'top'},
  },
  {
    id:'Q050',title:'vmstat으로 시스템 통계 확인',category:'I. 메모리/성능',difficulty:'중급',tab:'ap',
    description:'vmstat으로 CPU, 메모리, I/O 통계를 확인합니다.',
    initialState:{sapOn:true,dbOn:true},
    steps:[
      {instruction:'vmstat 을 실행하세요.',expect:{type:'cmd',pattern:/^vmstat(\s|$)/i},hint:'vmstat',feedback:'시스템 통계가 표시되었습니다.'},
    ],
    freeform:{description:'vmstat으로 swap in/out(si, so) 값을 확인하세요. 0이 정상입니다.',goalState:{},hint:'vmstat'},
  },
  {
    id:'Q051',title:'saposcol로 OS 자원 수집 확인',category:'I. 메모리/성능',difficulty:'중급',tab:'ap',
    description:'saposcol 명령어로 OS Collector 상태를 확인합니다.',
    initialState:{sapOn:true,dbOn:true},
    steps:[
      {instruction:'saposcol -s 로 OS Collector 상태를 확인하세요.',expect:{type:'cmd',pattern:/^saposcol\s+-s$/i},hint:'saposcol -s',feedback:'OS Collector 상태가 표시되었습니다.'},
      {instruction:'saposcol -d (dialog 모드)로 OS 자원 정보를 확인하세요. (실제 환경에서는 대화형 프롬프트가 열립니다 — help 로 명령 목록, exit 로 종료)',expect:{type:'cmd',pattern:/^saposcol\s+-d$/i},hint:'saposcol -d',feedback:'OS 자원 상세 정보가 표시되었습니다.'},
    ],
    freeform:{description:'saposcol 명령어로 CPU, 메모리, 디스크 사용 현황을 OS Collector에서 확인하세요.',goalState:{},hint:'saposcol -s → saposcol -d'},
  },
  {
    id:'Q052',title:'GetAlertTree로 SAP 알람 확인',category:'I. 메모리/성능',difficulty:'중급',tab:'ap',
    description:'sapcontrol GetAlertTree로 현재 SAP 알람 상태를 조회합니다.',
    initialState:{sapOn:true,dbOn:true},
    steps:[
      {instruction:'GetAlertTree를 실행하여 현재 알람을 확인하세요.',expect:{type:'cmd',pattern:/sapcontrol.+-function\s+GetAlertTree/i},hint:'sapcontrol -nr 00 -function GetAlertTree',feedback:'알람 트리가 조회되었습니다.'},
    ],
    freeform:{description:'sapcontrol GetAlertTree로 CPU, 메모리, Dispatcher WP 현황 알람을 확인하세요.',goalState:{},hint:'sapcontrol -nr 00 -function GetAlertTree'},
  },

  // ── J. 긴급대응 — 디스크풀 ───────────────────
  {
    id:'Q053',title:'디스크 풀 상태 진단',category:'J. 긴급대응 - 디스크풀',difficulty:'고급',tab:'ap',
    description:'/usr/sap 파티션이 95% 이상인 상황을 시뮬레이션하여 진단 절차를 실습합니다.',
    initialState:{sapOn:true,dbOn:true,diskFull:true},
    steps:[
      {instruction:'df -h 로 디스크 사용량을 확인하세요. (/usr/sap 95% 주목)',expect:{type:'cmd',pattern:/^df(\s+-h)?$/i},hint:'df -h — /usr/sap 파티션이 95%입니다.',feedback:'디스크 풀 상태가 확인되었습니다.'},
      {instruction:'find로 /usr/sap 아래 100MB 이상 파일을 검색하세요.',expect:{type:'cmd',pattern:/^find\s+.*-size\s+\+\d+[mMgG]/i},hint:'find /usr/sap -size +100M',feedback:'대용량 파일이 검색되었습니다.'},
      {instruction:'du -h --max-depth=1 /usr/sap/trans 로 전송 디렉토리 크기를 확인하세요.',expect:{type:'cmd',pattern:/^du\s+.*--max-depth.*trans|^du\s+.*trans.*--max-depth/i},hint:'du -h --max-depth=1 /usr/sap/trans',feedback:'전송 디렉토리 크기가 확인되었습니다.'},
    ],
    freeform:{description:'[디스크 풀 시뮬레이션]\n/usr/sap 파티션이 95% 이상입니다.\n1. df -h로 현황 파악\n2. find로 대용량 파일 탐색\n3. du로 디렉토리별 크기 확인',goalState:{},hint:'df -h → find /usr/sap -size +100M → du -h --max-depth=1 /usr/sap/trans'},
  },
  {
    id:'Q054',title:'HANA 데이터 볼륨 풀 진단',category:'J. 긴급대응 - 디스크풀',difficulty:'고급',tab:'db',
    description:'/hana/data 볼륨이 96% 사용된 상황을 시뮬레이션합니다.',
    initialState:{sapOn:false,dbOn:true,diskFull:true},
    steps:[
      {instruction:'df -h | grep hana 로 HANA 볼륨 사용률을 확인하세요.',expect:{type:'cmd',pattern:/df.*grep\s+hana|^df\s+-h\s*$/i},hint:'df -h | grep hana — /hana/data가 96%입니다.',feedback:'HANA 볼륨 상태가 확인되었습니다.'},
      {instruction:'M_DISK_USAGE를 조회하여 HANA 내부 사용량을 확인하세요.',expect:{type:'cmd',pattern:/hdbsql.*M_DISK_USAGE/i},hint:'hdbsql -i 00 -u SYSTEM -p <pw> "SELECT * FROM M_DISK_USAGE"',feedback:'HANA 디스크 사용량이 조회되었습니다.'},
      {instruction:'du -sh /hana/backup 로 백업 디렉토리 크기를 확인하세요.',expect:{type:'cmd',pattern:/^du\s+.*hana\/backup/i},hint:'du -sh /hana/backup',feedback:'백업 디렉토리 크기가 확인되었습니다.'},
    ],
    freeform:{description:'[디스크 풀 시뮬레이션]\n/hana/data 볼륨이 96% 가득 찼습니다.\ndf, M_DISK_USAGE, du를 활용하여 원인을 진단하세요.',goalState:{},hint:'df -h → M_DISK_USAGE → du -sh /hana/backup'},
  },

  // ── K. 긴급대응 — 메모리 ─────────────────────
  {
    id:'Q055',title:'메모리 부족 진단 (AP)',category:'K. 긴급대응 - 메모리',difficulty:'고급',tab:'ap',
    description:'AP 서버 메모리 부족(available ~94MB) 상황을 진단합니다.',
    initialState:{sapOn:true,dbOn:true,memLow:true},
    steps:[
      {instruction:'free -m 으로 메모리 상태를 확인하세요. (available 값 주목)',expect:{type:'cmd',pattern:/^free(\s+-[mMgGbBkK])?$/i},hint:'free -m — available이 매우 낮습니다.',feedback:'메모리 부족 상태가 확인되었습니다.'},
      {instruction:'top 으로 메모리를 많이 사용하는 프로세스를 확인하세요.',expect:{type:'cmd',pattern:/^top$/i},hint:'top — %MEM 열을 확인하세요.',feedback:'메모리 사용 프로세스가 확인되었습니다.'},
      {instruction:'vmstat 으로 swap 사용 현황을 확인하세요. (si, so 열)',expect:{type:'cmd',pattern:/^vmstat(\s|$)/i},hint:'vmstat — si, so 값이 높으면 swap 활발',feedback:'Swap 활용 현황이 확인되었습니다.'},
    ],
    freeform:{description:'[메모리 부족 시뮬레이션]\nAP 서버 available 메모리가 94MB로 매우 낮습니다.\nfree, top, vmstat으로 원인을 진단하세요.',goalState:{},hint:'free -m → top → vmstat'},
  },
  {
    id:'Q056',title:'HANA 메모리 부족 진단',category:'K. 긴급대응 - 메모리',difficulty:'고급',tab:'db',
    description:'HANA 서버 메모리 부족(available ~87MB, swap 활발) 상황을 진단합니다.',
    initialState:{sapOn:false,dbOn:true,memLow:true},
    steps:[
      {instruction:'free -m 으로 HANA 서버 메모리 상태를 확인하세요.',expect:{type:'cmd',pattern:/^free(\s+-[mMgGbBkK])?$/i},hint:'free -m',feedback:'메모리 상태가 확인되었습니다.'},
      {instruction:'M_SYSTEM_OVERVIEW로 HANA 내부 메모리 사용량을 확인하세요.',expect:{type:'cmd',pattern:/hdbsql.*M_SYSTEM_OVERVIEW/i},hint:'hdbsql -i 00 -u SYSTEM -p <pw> "SELECT * FROM M_SYSTEM_OVERVIEW"',feedback:'HANA 메모리 사용량이 조회되었습니다.'},
      {instruction:'top 으로 hdbindexserver의 메모리 사용률을 확인하세요.',expect:{type:'cmd',pattern:/^top$/i},hint:'top — hdbindexserver의 %MEM를 확인하세요.',feedback:'hdbindexserver 메모리 사용량이 확인되었습니다.'},
    ],
    freeform:{description:'[메모리 부족 시뮬레이션]\nHANA 서버가 메모리를 거의 다 사용했습니다.\nfree, M_SYSTEM_OVERVIEW, top으로 진단하세요.',goalState:{},hint:'free -m → M_SYSTEM_OVERVIEW → top'},
  },

  // ── L. 보안/감사 ──────────────────────────────
  {
    id:'Q057',title:'보안 감사 로그 조회',category:'L. 보안/감사',difficulty:'중급',tab:'ap',
    description:'SAP 보안 감사 로그 파일을 분석합니다.',
    initialState:{sapOn:true,dbOn:true},
    steps:[
      {instruction:'감사 로그 파일 목록을 확인하세요.',expect:{type:'cmd',pattern:/^ls\s+.*var\/log\/sap/i},hint:'ls /var/log/sap',feedback:'감사 로그 파일 목록이 표시되었습니다.'},
      {instruction:'오늘 날짜 감사 로그를 열어보세요.',expect:{type:'cmd',pattern:/^(cat|vi|less|tail)\s+.*sec_audit/i},hint:'cat /var/log/sap/sec_audit_20260508',feedback:'감사 로그가 열렸습니다.'},
      {instruction:'grep으로 로그인 실패(FAIL 또는 W/E 타입) 항목을 검색하세요.',expect:{type:'cmd',pattern:/grep\s+.*(FAIL|W\||E\|).*sec_audit|sec_audit.*\|.*grep.*(FAIL|W\||E\|)/i},hint:'grep "E|" /var/log/sap/sec_audit_20260508',feedback:'실패/오류 감사 항목이 필터링되었습니다.'},
    ],
    freeform:{description:'/var/log/sap/ 아래 보안 감사 로그에서 로그인 실패 및 권한 오류 이벤트를 찾으세요.',goalState:{},hint:'ls /var/log/sap → cat sec_audit_20260508 → grep "E|"'},
  },
  {
    id:'Q058',title:'시스템 로그 오류 분석',category:'L. 보안/감사',difficulty:'중급',tab:'ap',
    description:'/var/log/messages에서 오류 이벤트를 분석합니다.',
    initialState:{sapOn:true,dbOn:true},
    steps:[
      {instruction:'/var/log/messages에서 오류 관련 라인을 grep으로 추출하세요.',expect:{type:'cmd',pattern:/grep\s+.*(error|fail|dead).*messages|grep\s+-i\s+.*(error|fail).*messages/i},hint:'grep -i error /var/log/messages',feedback:'오류 라인이 추출되었습니다.'},
    ],
    freeform:{description:'/var/log/messages에서 SAP 관련 DEAD/error 이벤트를 분석하세요.',goalState:{},hint:'grep -i error /var/log/messages'},
  },

  // ── M. 서비스 관리 ────────────────────────────
  {
    id:'Q059',title:'systemctl로 SAP 서비스 상태 확인',category:'M. 서비스 관리',difficulty:'중급',tab:'ap',
    description:'systemctl status로 SAP 서비스 상태를 확인합니다.',
    initialState:{sapOn:true,dbOn:true},
    steps:[
      {instruction:'systemctl status SAPS4H_00 을 실행하세요. (인스턴스의 sapstartsrv 유닛 = SAP<SID>_<NR>.service)',expect:{type:'cmd',pattern:/^systemctl\s+status\s+SAPS4H_00(\.service)?$/},hint:'systemctl status SAPS4H_00',feedback:'D00 인스턴스의 sapstartsrv 유닛(SAPS4H_00.service) 상태가 표시되었습니다.'},
    ],
    freeform:{description:'systemctl status SAPS4H_00 으로 D00 인스턴스의 sapstartsrv 유닛이 active 인지 확인하세요.\n(systemctl list-units 로 이 호스트의 SAP 유닛 목록을 볼 수 있습니다)',goalState:{},hint:'systemctl status SAPS4H_00'},
  },
  {
    id:'Q060',title:'sapcontrol RestartService',category:'M. 서비스 관리',difficulty:'중급',tab:'ap',
    description:'sapcontrol RestartService로 sapstartsrv를 재시작합니다.',
    initialState:{sapOn:true,dbOn:true},
    steps:[
      {instruction:'RestartService를 실행하여 sapstartsrv를 재시작하세요.',expect:{type:'cmd',pattern:/sapcontrol.+-function\s+RestartService/i},hint:'sapcontrol -nr 00 -function RestartService',feedback:'sapstartsrv가 재시작되었습니다.'},
    ],
    freeform:{description:'sapcontrol RestartService로 sapstartsrv 서비스를 재시작하세요.',goalState:{},hint:'sapcontrol -nr 00 -function RestartService'},
  },
  {
    id:'Q061',title:'init.d 스크립트 확인',category:'M. 서비스 관리',difficulty:'중급',tab:'ap',
    description:'/etc/init.d/sapinit 스크립트를 확인합니다.',
    initialState:{sapOn:true,dbOn:true},
    steps:[
      {instruction:'/etc/init.d/ 디렉토리 내용을 확인하세요.',expect:{type:'cmd',pattern:/^ls\s+.*etc\/init\.d/i},hint:'ls /etc/init.d',feedback:'init.d 파일 목록이 표시되었습니다.'},
      {instruction:'sapinit 스크립트를 열어 기동/정지 로직을 확인하세요.',expect:{type:'cmd',pattern:/^(cat|vi|less)\s+.*init\.d\/sapinit/i},hint:'cat /etc/init.d/sapinit',feedback:'sapinit 스크립트가 열렸습니다.'},
    ],
    freeform:{description:'/etc/init.d/sapinit 스크립트를 열어 SAP 기동/정지 명령을 확인하세요.',goalState:{},hint:'cat /etc/init.d/sapinit'},
  },
  {
    id:'Q062',title:'systemctl HANA 서비스 상태 확인',category:'M. 서비스 관리',difficulty:'중급',tab:'db',
    description:'DB 서버에서 systemctl로 HANA 서비스 상태를 확인합니다.',
    initialState:{sapOn:false,dbOn:true},
    steps:[
      {instruction:'systemctl status SAPS4H_00 을 실행하세요. (HANA 인스턴스 HDB00 의 sapstartsrv 유닛)',expect:{type:'cmd',pattern:/^systemctl\s+status\s+SAPS4H_00(\.service)?$/},hint:'systemctl status SAPS4H_00',feedback:'SAPS4H_00.service 상태가 표시되었습니다. HANA 프로세스 자체의 상태는 HDB info / sapcontrol 로 확인합니다.'},
    ],
    freeform:{description:'systemctl status SAPS4H_00 으로 HANA 인스턴스의 sapstartsrv 유닛이 active 인지 확인하세요.',goalState:{},hint:'systemctl status SAPS4H_00'},
  },

  // ── N. 환경 설정 ──────────────────────────────
  {
    id:'Q063',title:'SAP 환경변수 확인',category:'N. 환경 설정',difficulty:'초급',tab:'ap',
    description:'env 명령어로 SAP 관련 환경변수를 확인합니다.',
    initialState:{sapOn:true,dbOn:true},
    steps:[
      {instruction:'env | grep SAP 로 SAP 환경변수를 확인하세요.',expect:{type:'cmd',pattern:/env.*\|\s*grep\s+SAP/i},hint:'env | grep SAP',feedback:'SAP 환경변수가 표시되었습니다.'},
    ],
    freeform:{description:'env | grep SAP으로 SAPSYSTEMNAME, SAPSYSTEM, SAPGLOBALHOST 환경변수를 확인하세요.',goalState:{},hint:'env | grep SAP'},
  },
  {
    id:'Q064',title:'.bash_profile 환경변수 설정 확인',category:'N. 환경 설정',difficulty:'초급',tab:'ap',
    description:'s4hadm 사용자의 .bash_profile을 확인합니다.',
    initialState:{sapOn:true,dbOn:true},
    steps:[
      {instruction:'.bash_profile 파일을 열어보세요.',expect:{type:'cmd',pattern:/^(cat|vi|less)\s+.*\.bash_profile/i},hint:'cat /home/s4hadm/.bash_profile',feedback:'.bash_profile이 열렸습니다.'},
    ],
    freeform:{description:'/home/s4hadm/.bash_profile에서 SAP 환경변수 설정 내용을 확인하세요.',goalState:{},hint:'cat /home/s4hadm/.bash_profile'},
  },
  {
    id:'Q065',title:'HANA 환경변수 확인',category:'N. 환경 설정',difficulty:'초급',tab:'db',
    description:'DB 서버에서 env | grep HDB로 HANA 환경변수를 확인합니다.',
    initialState:{sapOn:false,dbOn:true},
    steps:[
      {instruction:'env | grep HDB 로 HANA 환경변수를 확인하세요.',expect:{type:'cmd',pattern:/env.*\|\s*grep\s+HDB/i},hint:'env | grep HDB',feedback:'HANA 환경변수가 표시되었습니다.'},
    ],
    freeform:{description:'env | grep HDB로 HDB_NR, DIR_INSTANCE, SECUDIR 환경변수를 확인하세요.',goalState:{},hint:'env | grep HDB'},
  },
  {
    id:'Q066',title:'GetEnvironment로 SAP 런타임 환경 확인',category:'N. 환경 설정',difficulty:'중급',tab:'ap',
    description:'sapcontrol GetEnvironment로 SAP 프로세스 환경변수를 조회합니다.',
    initialState:{sapOn:true,dbOn:true},
    steps:[
      {instruction:'sapcontrol GetEnvironment 를 실행하세요.',expect:{type:'cmd',pattern:/sapcontrol.+-function\s+GetEnvironment/i},hint:'sapcontrol -nr 00 -function GetEnvironment',feedback:'SAP 환경변수가 조회되었습니다.'},
      {instruction:'dbs/hdb 관련 설정만 grep으로 필터링하세요.',expect:{type:'cmd',pattern:/sapcontrol.*GetEnvironment.*\|\s*grep\s+dbs|grep.*dbs.*sapcontrol.*GetEnvironment/i},hint:'sapcontrol -nr 00 -function GetEnvironment | grep dbs',feedback:'DB 연결 환경변수가 필터링되었습니다.'},
    ],
    freeform:{description:'GetEnvironment로 SAP의 DB 연결 설정(dbs/hdb/dbhost 등)을 확인하세요.',goalState:{},hint:'sapcontrol -nr 00 -function GetEnvironment | grep dbs'},
  },

  // ── O. 시스템 정보 ────────────────────────────
  {
    id:'Q067',title:'OS/커널 정보 확인',category:'O. 시스템 정보',difficulty:'초급',tab:'ap',
    description:'uname -a로 OS와 커널 버전을 확인합니다.',
    initialState:{sapOn:true,dbOn:true},
    steps:[
      {instruction:'uname -a 를 실행하여 OS 커널 정보를 확인하세요.',expect:{type:'cmd',pattern:/^uname\s+-a$/i},hint:'uname -a',feedback:'OS 커널 정보가 표시되었습니다.'},
    ],
    freeform:{description:'uname -a로 현재 OS 버전과 커널 버전을 확인하세요.',goalState:{},hint:'uname -a'},
  },
  {
    id:'Q068',title:'disp+work 버전 확인',category:'O. 시스템 정보',difficulty:'초급',tab:'ap',
    description:'disp+work -V로 SAP 커널 버전을 확인합니다.',
    initialState:{sapOn:true,dbOn:true},
    steps:[
      {instruction:'disp+work -V 를 실행하여 SAP 커널 버전을 확인하세요.',expect:{type:'cmd',pattern:/^disp\+work\s+-V$/i},hint:'disp+work -V',feedback:'SAP 커널 버전 정보가 표시되었습니다.'},
    ],
    freeform:{description:'disp+work -V로 SAP 커널 버전(SAP_BASIS), 빌드 일시, 플랫폼을 확인하세요.',goalState:{},hint:'disp+work -V'},
  },
  {
    id:'Q069',title:'M_LICENSE 라이선스 정보 확인',category:'O. 시스템 정보',difficulty:'중급',tab:'db',
    description:'hdbsql M_LICENSE로 HANA 라이선스 정보를 확인합니다.',
    initialState:{sapOn:false,dbOn:true},
    steps:[
      {instruction:'M_LICENSE를 조회하여 라이선스 유효 여부를 확인하세요.',expect:{type:'cmd',pattern:/hdbsql.*M_LICENSE/i},hint:'hdbsql -i 00 -u SYSTEM -p <pw> "SELECT * FROM M_LICENSE"',feedback:'라이선스 정보가 조회되었습니다.'},
    ],
    freeform:{description:'M_LICENSE에서 라이선스 만료일(EXPIRATION_DATE)과 사용량(PRODUCT_USAGE)을 확인하세요.',goalState:{},hint:'hdbsql -i 00 -u SYSTEM -p <pw> "SELECT * FROM M_LICENSE"'},
  },
  {
    id:'Q070',title:'GetSystemInstanceList로 인스턴스 조회',category:'O. 시스템 정보',difficulty:'초급',tab:'ap',
    description:'GetSystemInstanceList로 SAP 인스턴스 전체 목록을 조회합니다.',
    initialState:{sapOn:true,dbOn:true},
    steps:[
      {instruction:'GetSystemInstanceList를 실행하세요.',expect:{type:'cmd',pattern:/sapcontrol.+-function\s+GetSystemInstanceList/i},hint:'sapcontrol -nr 00 -function GetSystemInstanceList',feedback:'인스턴스 목록이 조회되었습니다.'},
    ],
    freeform:{description:'GetSystemInstanceList로 AP 서버와 DB 서버의 인스턴스 상태를 한 번에 확인하세요.',goalState:{},hint:'sapcontrol -nr 00 -function GetSystemInstanceList'},
  },

  // ── P. 종합 시나리오 ──────────────────────────
  {
    id:'Q071',title:'SAP 일상 점검 (AP)',category:'P. 종합 시나리오',difficulty:'중급',tab:'ap',
    description:'AP 서버 일상 운영 점검 항목을 순서대로 실행합니다.',
    initialState:{sapOn:true,dbOn:true},
    steps:[
      {instruction:'① WP 상태를 dpmon으로 확인하세요.',expect:{type:'cmd',pattern:/^(dpmon|sm50)(\s|$)/i},hint:'dpmon',feedback:'WP 상태가 확인되었습니다.'},
      {instruction:'② 시스템 로그를 ABAPReadSyslog로 확인하세요.',expect:{type:'cmd',pattern:/sapcontrol.+-function\s+ABAPReadSyslog/i},hint:'sapcontrol -nr 00 -function ABAPReadSyslog',feedback:'시스템 로그가 조회되었습니다.'},
      {instruction:'③ df -h로 디스크 사용량을 확인하세요.',expect:{type:'cmd',pattern:/^df(\s+-h)?$/i},hint:'df -h',feedback:'디스크 사용량이 확인되었습니다.'},
      {instruction:'④ free -m으로 메모리 상태를 확인하세요.',expect:{type:'cmd',pattern:/^free(\s+-[mMgGbBkK])?$/i},hint:'free -m',feedback:'메모리 상태가 확인되었습니다.'},
    ],
    freeform:{description:'AP 서버 일상 점검을 수행하세요:\n① WP 상태 (dpmon)\n② 시스템 로그 (ABAPReadSyslog)\n③ 디스크 (df -h)\n④ 메모리 (free -m)',goalState:{},hint:'dpmon → ABAPReadSyslog → df -h → free -m'},
  },
  {
    id:'Q072',title:'SAP 일상 점검 (DB)',category:'P. 종합 시나리오',difficulty:'중급',tab:'db',
    description:'DB 서버 일상 운영 점검을 순서대로 실행합니다.',
    initialState:{sapOn:false,dbOn:true},
    steps:[
      {instruction:'① HDB info로 프로세스 상태를 확인하세요.',expect:{type:'cmd',pattern:/^HDB\s+info$/i},hint:'HDB info',feedback:'HANA 프로세스 상태가 확인되었습니다.'},
      {instruction:'② M_BACKUP_CATALOG로 최근 백업을 확인하세요.',expect:{type:'cmd',pattern:/hdbsql.*M_BACKUP_CATALOG/i},hint:'hdbsql -i 00 -u SYSTEM -p <pw> "SELECT * FROM M_BACKUP_CATALOG"',feedback:'백업 이력이 조회되었습니다.'},
      {instruction:'③ df -h | grep hana 로 볼륨 사용률을 확인하세요.',expect:{type:'cmd',pattern:/df.*grep\s+hana|^df\s+-h\s*$/i},hint:'df -h | grep hana',feedback:'HANA 볼륨 사용률이 확인되었습니다.'},
      {instruction:'④ GetAlertTree로 알람을 확인하세요.',expect:{type:'cmd',pattern:/sapcontrol.+-function\s+GetAlertTree/i},hint:'sapcontrol -nr 00 -function GetAlertTree',feedback:'알람이 확인되었습니다.'},
    ],
    freeform:{description:'DB 서버 일상 점검을 수행하세요:\n① HDB info\n② M_BACKUP_CATALOG\n③ df -h\n④ GetAlertTree',goalState:{},hint:'HDB info → M_BACKUP_CATALOG → df -h → GetAlertTree'},
  },
  {
    id:'Q073',title:'SAP 기동 실패 트러블슈팅',category:'P. 종합 시나리오',difficulty:'고급',tab:'ap',
    description:'SAP 기동 실패 후 트레이스 파일을 분석하는 흐름을 실습합니다.',
    initialState:{sapOn:false,dbOn:false},
    steps:[
      {instruction:'① SAP 기동을 시도하세요. (실패할 것입니다)',expect:{type:'cmd',pattern:/sapcontrol.+-function\s+Start(System|Wait)?(\s|$)/i},hint:'sapcontrol -nr 00 -function Start — DB 없이 기동 시도',feedback:'기동 실패 오류가 발생했습니다.'},
      {instruction:'② dev_w0에서 ERROR를 grep으로 확인하세요.',expect:{type:'cmd',pattern:/grep\s+.*ERROR\s+.*dev_w0/i},hint:'grep ERROR /usr/sap/S4H/D00/work/dev_w0',feedback:'오류 원인이 확인되었습니다.'},
      {instruction:'③ R3trans -d로 DB 연결 상태를 테스트하세요.',expect:{type:'cmd',pattern:/^R3trans\s+-d$/i},hint:'R3trans -d — DB 연결 실패 확인',feedback:'DB 연결이 실패했습니다.'},
      {instruction:'④ ping으로 s4hdb01 네트워크 연결을 확인하세요.',expect:{type:'cmd',pattern:/^ping\s+.*s4hdb01/i},hint:'ping -c 4 s4hdb01',feedback:'네트워크는 정상입니다.'},
      {instruction:'⑤ DB 서버 탭으로 전환하세요.',expect:{type:'tab',value:'db'},hint:'상단 DB Server 탭으로 이동',haHint:'이중화 모드: DB1 (s4hdb01, Primary) 탭으로 이동',feedback:'DB 서버로 이동했습니다.'},
      {instruction:'⑥ HDB start로 정지된 HANA(DB)를 기동하세요.',expect:{type:'cmd',pattern:/^HDB\s+start$/i},hint:'HDB start — SAP 기동 실패의 원인이던 DB를 기동',feedback:'DB가 기동되었습니다. 이제 AP에서 SAP를 재기동할 수 있습니다.'},
    ],
    freeform:{description:'SAP 기동 실패 시 트러블슈팅:\n1. 기동 시도 → 오류 확인\n2. dev_w0 grep ERROR\n3. R3trans -d DB 연결 확인\n4. ping 네트워크 확인\n5. DB 기동 후 재시도',goalState:{},hint:'sapcontrol -nr 00 -function Start → grep ERROR dev_w0 → R3trans -d → ping s4hdb01 → (DB 탭) HDB start'},
  },
  {
    id:'Q074',title:'HANA 재기동 후 AP 복구',category:'P. 종합 시나리오',difficulty:'고급',tab:'either',
    description:'HANA가 비정상 종료된 상황에서 복구하는 전체 흐름을 실습합니다.',
    initialState:{sapOn:false,dbOn:false},
    steps:[
      {instruction:'① DB 서버로 전환하여 HANA 상태를 확인하세요.',expect:{type:'tab',value:'db'},hint:'DB 탭으로 전환 후 HDB info',haHint:'이중화 모드: DB1 (s4hdb01, Primary) 탭으로 전환 후 HDB info',feedback:'DB 서버로 전환되었습니다.'},
      {instruction:'② HDB info로 프로세스 상태를 확인하세요.',expect:{type:'cmd',pattern:/^HDB\s+info$/i},hint:'HDB info',feedback:'HANA가 정지된 것을 확인했습니다.'},
      {instruction:'③ HANA를 기동하세요.',expect:{type:'cmd',pattern:/^HDB\s+start$/i},hint:'HDB start',feedback:'HANA 기동 명령이 실행되었습니다.'},
      {instruction:'④ HANA 기동 완료를 확인하세요. (GetProcessList)',expect:{type:'cmd',pattern:/sapcontrol.+-function\s+GetProcessList/i},hint:'sapcontrol -nr 00 -function GetProcessList',feedback:'HANA 서비스가 모두 GREEN입니다.'},
      {instruction:'⑤ AP 서버로 전환하세요.',expect:{type:'tab',value:'ap'},hint:'AP 탭으로 전환',haHint:'이중화 모드: AP1 (s4happ01, D00) 탭으로 전환',feedback:'AP 서버로 전환되었습니다.'},
      {instruction:'⑥ SAP를 기동하세요.',expect:{type:'cmd',pattern:/sapcontrol.+-function\s+Start(System|Wait)?(\s|$)/i},hint:'sapcontrol -nr 00 -function Start — HANA 복구 후 SAP 재기동',feedback:'SAP가 기동되었습니다. 시스템 복구 완료.'},
    ],
    freeform:{description:'HANA와 SAP 모두 정지된 상태에서 전체 시스템을 복구하세요.',goalState:{sapOn:true,dbOn:true},hint:'DB 탭 → HDB start → (확인) → AP 탭 → sapcontrol -nr 00 -function Start'},
  },
  {
    id:'Q075',title:'전송 요청 확인 및 R3trans 테스트',category:'P. 종합 시나리오',difficulty:'중급',tab:'ap',
    description:'전송 디렉토리 확인 후 R3trans로 DB 연결을 검증합니다.',
    initialState:{sapOn:true,dbOn:true},
    steps:[
      {instruction:'① 전송 data 디렉토리 파일 목록을 확인하세요.',expect:{type:'cmd',pattern:/^ls\s+.*trans\/data/i},hint:'ls /usr/sap/trans/data',feedback:'전송 데이터 파일이 확인되었습니다.'},
      {instruction:'② find로 최근 2일 이내 수정된 전송 파일을 검색하세요.',expect:{type:'cmd',pattern:/^find\s+.*trans.*-mtime\s+-\d+/i},hint:'find /usr/sap/trans -mtime -2',feedback:'최근 전송 파일이 검색되었습니다.'},
      {instruction:'③ R3trans -d 로 DB 연결을 확인하세요.',expect:{type:'cmd',pattern:/^R3trans\s+-d$/i},hint:'R3trans -d',feedback:'DB 연결이 정상입니다.'},
    ],
    freeform:{description:'전송 디렉토리를 확인하고, R3trans -d로 DB 연결을 검증하세요.',goalState:{},hint:'ls /usr/sap/trans/data → find /usr/sap/trans -mtime -2 → R3trans -d'},
  },
  {
    id:'Q076',title:'사용자 전환 및 환경 확인',category:'P. 종합 시나리오',difficulty:'초급',tab:'ap',
    description:'su로 사용자를 전환하고 환경변수를 확인합니다.',
    initialState:{sapOn:true,dbOn:true},
    steps:[
      {instruction:'① root로 전환하세요.',expect:{type:'cmd',pattern:/^su\s+-\s*root$|^su\s+root$/i},hint:'su - root',feedback:'root로 전환되었습니다.'},
      {instruction:'② s4hadm으로 전환하세요.',expect:{type:'cmd',pattern:/^su\s+-\s*s4hadm$|^su\s+s4hadm$/i},hint:'su - s4hadm',feedback:'s4hadm으로 전환되었습니다.'},
      {instruction:'③ whoami로 현재 사용자를 확인하세요.',expect:{type:'cmd',pattern:/^whoami$/i},hint:'whoami',feedback:'현재 사용자가 표시되었습니다.'},
      {instruction:'④ env | grep SAP 로 환경변수를 확인하세요.',expect:{type:'cmd',pattern:/env.*\|\s*grep\s+SAP/i},hint:'env | grep SAP',feedback:'SAP 환경변수가 확인되었습니다.'},
    ],
    freeform:{description:'su 명령으로 사용자를 전환하면서 각 사용자의 환경변수가 올바르게 설정되어 있는지 확인하세요.',goalState:{},hint:'su - root → su - s4hadm → whoami → env | grep SAP'},
  },
  {
    id:'Q077',title:'HANA 전체 점검 (hdbcons + 백업)',category:'P. 종합 시나리오',difficulty:'고급',tab:'db',
    description:'HANA 복제 상태 확인, 백업 진단, 볼륨 확인을 종합 수행합니다.',
    initialState:{sapOn:false,dbOn:true},
    steps:[
      {instruction:'① hdbcons "replication info" 로 복제 상태를 확인하세요. (⚠ 전문가 전용 도구 — 프로덕션 환경에서 주의)',expect:{type:'cmd',pattern:/^hdbcons\s+"replication\s+info"/i},hint:'hdbcons "replication info"  ※ 전문가 전용 — 잘못된 명령은 시스템 장애 유발',feedback:'복제 상태가 확인되었습니다.'},
      {instruction:'② hdbbackupdiag --check 로 백업 상태를 진단하세요.',expect:{type:'cmd',pattern:/^hdbbackupdiag\s+--check$/i},hint:'hdbbackupdiag --check',feedback:'백업 진단이 완료되었습니다.'},
      {instruction:'③ M_DISK_USAGE를 조회하여 볼륨 사용량을 확인하세요.',expect:{type:'cmd',pattern:/hdbsql.*M_DISK_USAGE/i},hint:'hdbsql -i 00 -u SYSTEM -p <pw> "SELECT * FROM M_DISK_USAGE"',feedback:'볼륨 사용량이 확인되었습니다.'},
      {instruction:'④ systemctl status SAPS4H_00 으로 서비스 상태를 확인하세요.',expect:{type:'cmd',pattern:/^systemctl\s+status\s+SAPS4H_00(\.service)?$/},hint:'systemctl status SAPS4H_00',feedback:'SAPS4H_00.service 상태가 확인되었습니다.'},
    ],
    freeform:{description:'HANA 시스템 종합 점검:\n① 복제 상태 (hdbcons)\n② 백업 진단 (hdbbackupdiag)\n③ 볼륨 사용량 (M_DISK_USAGE)\n④ 서비스 상태 (systemctl)',goalState:{},hint:'hdbcons → hdbbackupdiag --check → M_DISK_USAGE → systemctl status SAPS4H_00'},
  },

  // ── Q. HA 이중화 (이중화 모드에서만 표시) ──────────────────────
  {
    id:'HA001',title:'HANA SR Primary 상태 확인',category:'Q. HA 이중화',difficulty:'초급',tab:'db',haOnly:true,
    description:'DB1(Primary) 서버에서 HANA System Replication 상태를 확인합니다.',
    initialState:{sapOn:true,dbOn:true},
    steps:[
      {instruction:'① DB1(Primary) 서버로 전환하세요.',expect:{type:'server',value:'db1'},hint:'이중화 모드 상단의 "DB1 (s4hdb01)" 탭을 클릭하세요.',feedback:'DB1 Primary 서버로 전환되었습니다.'},
      {instruction:'② hdbnsutil -sr_state 로 복제 상태를 확인하세요.',expect:{type:'cmd',pattern:/hdbnsutil\s+(-{1,2})sr_state/i},hint:'hdbnsutil -sr_state',feedback:'Primary SR 상태가 출력되었습니다.'},
      {instruction:'③ hdbnsutil -sr_stateConfiguration 으로 복제 설정을 확인하세요.',expect:{type:'cmd',pattern:/hdbnsutil\s+(-{1,2})sr_stateConfiguration/i},hint:'hdbnsutil -sr_stateConfiguration',feedback:'SR 복제 설정 정보가 출력되었습니다.'},
    ],
    freeform:{description:'DB1(Primary) 서버에서 HANA SR 상태를 점검하세요.\nmode: primary, operation mode: primary 가 출력되는지 확인합니다.',goalState:{},hint:'DB1 탭 → hdbnsutil -sr_state → hdbnsutil -sr_stateConfiguration'},
  },
  {
    id:'HA002',title:'HANA SR Secondary 상태 점검',category:'Q. HA 이중화',difficulty:'초급',tab:'db',haOnly:true,
    description:'DB2(Secondary) 서버에서 복제 동기화 상태를 확인합니다.',
    initialState:{sapOn:true,dbOn:true},
    steps:[
      {instruction:'① DB2(Secondary) 서버로 전환하세요.',expect:{type:'server',value:'db2'},hint:'이중화 모드 상단의 "DB2 (s4hdb02)" 탭을 클릭하세요.',feedback:'DB2 Secondary 서버로 전환되었습니다.'},
      {instruction:'② hdbnsutil -sr_state 로 Secondary 상태를 확인하세요.',expect:{type:'cmd',pattern:/hdbnsutil\s+(-{1,2})sr_state/i},hint:'hdbnsutil -sr_state',feedback:'Secondary mode: sync 상태가 출력되었습니다.'},
      {instruction:'③ HDB info 로 Secondary의 프로세스 상태를 확인하세요.',expect:{type:'cmd',pattern:/^HDB\s+info$/i},hint:'HDB info',feedback:'Secondary HANA 프로세스 목록이 출력되었습니다.'},
    ],
    freeform:{description:'DB2(Secondary) 서버에서 복제 동기화 상태를 점검하세요.\nmode: sync, operation mode: logreplay 가 출력되는지 확인합니다.',goalState:{},hint:'DB2 탭 → hdbnsutil -sr_state → HDB info'},
  },
  {
    id:'HA003',title:'DB Failover 시뮬레이션',category:'Q. HA 이중화',difficulty:'고급',tab:'db',haOnly:true,
    description:'Primary(DB1) 장애 상황에서 Secondary(DB2) 전환 절차를 실습합니다.',
    initialState:{sapOn:false,dbOn:true},
    steps:[
      {instruction:'① DB1(Primary)로 전환하여 SR 상태를 확인하세요.',expect:{type:'server',value:'db1'},hint:'DB1 탭을 클릭하세요.',feedback:'DB1 Primary 서버로 전환되었습니다.'},
      {instruction:'② Primary HANA를 정지하세요. (장애 시뮬레이션)',expect:{type:'cmd',pattern:/^HDB\s+stop$/i},hint:'HDB stop',feedback:'Primary HANA 정지 명령이 실행되었습니다.'},
      {instruction:'③ DB2(Secondary)로 전환하세요.',expect:{type:'server',value:'db2'},hint:'DB2 탭을 클릭하세요.',feedback:'DB2 Secondary 서버로 전환되었습니다.'},
      {instruction:'④ DB2에서 SR 상태를 확인하세요.',expect:{type:'cmd',pattern:/hdbnsutil\s+(-{1,2})sr_state/i},hint:'hdbnsutil -sr_state',feedback:'Secondary 상태가 확인되었습니다. 실제 환경에서는 hdbnsutil -sr_takeover 로 Takeover를 실행합니다.'},
      {instruction:'⑤ DB2에서 HDB info 로 서비스 상태를 확인하세요.',expect:{type:'cmd',pattern:/^HDB\s+info$/i},hint:'HDB info',feedback:'Secondary 서비스 상태가 확인되었습니다.'},
    ],
    freeform:{description:'Primary(DB1) 장애 시뮬레이션:\n① DB1 SR 상태 확인\n② DB1 HANA 정지 (HDB stop)\n③ DB2로 전환\n④ DB2 SR 상태 확인\n⑤ DB2 서비스 확인\n\n실제 환경에서는 ④ 후 hdbnsutil -sr_takeover 를 실행합니다.',goalState:{},hint:'DB1 탭 → hdbnsutil -sr_state → HDB stop → DB2 탭 → hdbnsutil -sr_state → HDB info'},
  },
  {
    id:'HA004',title:'AP2 서버 기동 및 확인',category:'Q. HA 이중화',difficulty:'초급',tab:'ap',haOnly:true,
    description:'AP2(s4happ02, D01) 서버에서 SAP 인스턴스를 기동하고 상태를 확인합니다.',
    initialState:{sapOn:false,dbOn:true},
    steps:[
      {instruction:'① AP2 서버(s4happ02)로 전환하세요.',expect:{type:'server',value:'ap2'},hint:'이중화 모드 상단의 "AP2 (s4happ02)" 탭을 클릭하세요.',feedback:'AP2 서버로 전환되었습니다.'},
      {instruction:'② GetProcessList로 현재 AP2 프로세스 상태를 확인하세요.',expect:{type:'cmd',pattern:/sapcontrol.+-function\s+GetProcessList/i},hint:'sapcontrol -nr 01 -function GetProcessList  (AP2 인스턴스 번호는 01)',feedback:'AP2 프로세스 목록이 조회되었습니다.'},
      {instruction:'③ AP2에서 SAP를 기동하세요. (인스턴스 번호 01)',expect:{type:'cmd',pattern:/sapcontrol.+-function\s+Start(System|Wait)?(\s|$)/i},hint:'sapcontrol -nr 01 -function Start  (AP2 인스턴스 번호는 01)',feedback:'AP2 SAP 기동 명령이 실행되었습니다.'},
      {instruction:'④ 기동 완료 후 GetProcessList로 상태를 재확인하세요.',expect:{type:'cmd',pattern:/sapcontrol.+-function\s+GetProcessList/i},hint:'sapcontrol -nr 01 -function GetProcessList',feedback:'AP2 SAP가 GREEN 상태로 기동되었습니다.'},
    ],
    freeform:{description:'AP2(s4happ02, D01) 서버에서 SAP를 기동하고 상태를 확인하세요.\nAP2 인스턴스 번호는 01 입니다.',goalState:{sapOn:true},hint:'AP2 탭 → sapcontrol -nr 01 -function GetProcessList → sapcontrol -nr 01 -function Start → (확인)'},
  },
  {
    id:'HA005',title:'전체 HA 시스템 점검 루틴',category:'Q. HA 이중화',difficulty:'중급',tab:'either',haOnly:true,
    description:'4개 서버(AP1/AP2/DB1/DB2)를 순서대로 점검하는 HA 점검 루틴을 실습합니다.',
    initialState:{sapOn:true,dbOn:true},
    steps:[
      {instruction:'① AP1(s4happ01)로 전환하여 SAP 프로세스를 확인하세요.',expect:{type:'server',value:'ap1'},hint:'AP1 탭을 클릭하세요.',feedback:'AP1 서버로 전환되었습니다.'},
      {instruction:'② AP1 GetProcessList 를 실행하세요.',expect:{type:'cmd',pattern:/sapcontrol.+-function\s+GetProcessList/i},hint:'sapcontrol -nr 00 -function GetProcessList',feedback:'AP1 프로세스 상태가 확인되었습니다.'},
      {instruction:'③ AP2(s4happ02)로 전환하세요.',expect:{type:'server',value:'ap2'},hint:'AP2 탭을 클릭하세요.',feedback:'AP2 서버로 전환되었습니다.'},
      {instruction:'④ AP2 GetProcessList 를 실행하세요.',expect:{type:'cmd',pattern:/sapcontrol.+-function\s+GetProcessList/i},hint:'sapcontrol -nr 01 -function GetProcessList',feedback:'AP2 프로세스 상태가 확인되었습니다.'},
      {instruction:'⑤ DB1(Primary)로 전환하세요.',expect:{type:'server',value:'db1'},hint:'DB1 탭을 클릭하세요.',feedback:'DB1 Primary 서버로 전환되었습니다.'},
      {instruction:'⑥ DB1 SR 상태를 확인하세요.',expect:{type:'cmd',pattern:/hdbnsutil\s+(-{1,2})sr_state/i},hint:'hdbnsutil -sr_state',feedback:'DB1 Primary 상태가 확인되었습니다.'},
      {instruction:'⑦ DB2(Secondary)로 전환하세요.',expect:{type:'server',value:'db2'},hint:'DB2 탭을 클릭하세요.',feedback:'DB2 Secondary 서버로 전환되었습니다.'},
      {instruction:'⑧ DB2 SR 상태를 확인하세요.',expect:{type:'cmd',pattern:/hdbnsutil\s+(-{1,2})sr_state/i},hint:'hdbnsutil -sr_state',feedback:'DB2 Secondary 복제 동기화 상태가 확인되었습니다.'},
    ],
    freeform:{description:'4개 서버를 순서대로 순회하며 HA 시스템 전체 점검을 수행하세요.\nAP1 → AP2 → DB1(SR) → DB2(SR) 순서로 점검합니다.',goalState:{},hint:'AP1→GetProcessList → AP2→GetProcessList → DB1→hdbnsutil -sr_state → DB2→hdbnsutil -sr_state'},
  },
  {
    id:'HA006',title:'복제 상태 점검 (systemReplicationStatus.py)',category:'Q. HA 이중화',difficulty:'중급',tab:'db',haOnly:true,
    description:'Primary 에서 복제 상태를 스크립트·SQL 로 확인하고 종료 코드의 의미를 익힙니다.',
    initialState:{servers:{db1:true,db2:true}},
    steps:[
      {instruction:'① DB1(Primary)로 전환하세요.',expect:{type:'server',value:'db1'},hint:'DB1 탭을 클릭하세요.',feedback:'DB1 서버입니다.'},
      {instruction:'② systemReplicationStatus.py 로 복제 상태를 확인하세요.',expect:{type:'cmd',pattern:/^(HDBSettings\.sh|python)\s+\S*systemReplicationStatus\.py$/},hint:'HDBSettings.sh systemReplicationStatus.py',feedback:'서비스별 Replication Status 와 overall status 가 출력되었습니다.'},
      {instruction:'③ 직전 명령의 종료 코드를 확인하세요. (15 = ACTIVE)',expect:{type:'cmd',pattern:/^echo\s+\$\?$/},hint:'echo $?',feedback:'15 = 복제 ACTIVE. (10 복제 없음, 11 ERROR, 12 UNKNOWN, 13 INITIALIZING, 14 SYNCING)'},
      {instruction:'④ 같은 정보를 SQL 로 조회하세요. (M_SERVICE_REPLICATION)',expect:{type:'cmd',pattern:/hdbsql.+M_SERVICE_REPLICATION/i},hint:'hdbsql -i 00 -u SYSTEM -p <password> "SELECT * FROM M_SERVICE_REPLICATION"',feedback:'REPLICATION_STATUS 가 ACTIVE, SECONDARY_ACTIVE_STATUS 가 YES 입니다.'},
      {instruction:'⑤ DB2(Secondary)로 전환하세요.',expect:{type:'server',value:'db2'},hint:'DB2 탭을 클릭하세요.',feedback:'DB2 서버입니다.'},
      {instruction:'⑥ Secondary 에서 같은 스크립트를 실행해 보세요. (Primary 가 아니면 상태 표가 없습니다)',expect:{type:'cmd',pattern:/^(HDBSettings\.sh|python)\s+\S*systemReplicationStatus\.py$/},hint:'HDBSettings.sh systemReplicationStatus.py',feedback:'"not the primary system replication site" — 복제 상태 표는 Primary 에서만 나옵니다. 종료 코드는 12.'},
    ],
    freeform:{description:'Primary 와 Secondary 양쪽에서 복제 상태를 점검하세요.\nPrimary: HDBSettings.sh systemReplicationStatus.py → echo $? (15)\nSecondary: 같은 스크립트가 무엇을 출력하는지 확인합니다.',goalState:{},hint:'DB1 → HDBSettings.sh systemReplicationStatus.py → echo $? → M_SERVICE_REPLICATION → DB2 → 같은 스크립트'},
    explain:'복제 감시는 Primary 에서 합니다. systemReplicationStatus.py 의 종료 코드(15=ACTIVE)는 모니터링 스크립트나 클러스터가 그대로 사용하므로 숫자의 의미를 알아 두어야 합니다.\n테이크오버 전에는 모든 서비스의 REPLICATION_STATUS 가 ACTIVE 인지 확인해야 데이터 손실 없이 넘어갈 수 있습니다.',
  },
  {
    id:'HA007',title:'계획된 테이크오버 (Primary 정지 후 승격)',category:'Q. HA 이중화',difficulty:'고급',tab:'db',haOnly:true,
    description:'점검 작업을 위해 Primary 를 내리고 Secondary 를 Primary 로 승격합니다.',
    initialState:{servers:{db1:true,db2:true}},
    steps:[
      {instruction:'① DB1(Primary)로 전환하세요.',expect:{type:'server',value:'db1'},hint:'DB1 탭을 클릭하세요.',feedback:'DB1 서버입니다.'},
      {instruction:'② 테이크오버 전에 복제가 ACTIVE 인지 확인하세요.',expect:{type:'cmd',pattern:/^(HDBSettings\.sh|python)\s+\S*systemReplicationStatus\.py$/},hint:'HDBSettings.sh systemReplicationStatus.py',feedback:'overall system replication status: ACTIVE — 넘겨도 되는 상태입니다.'},
      {instruction:'③ Primary(DB1)의 HANA 를 정지하세요.',expect:{type:'cmd',pattern:/^HDB\s+stop$/i},hint:'HDB stop',feedback:'정지 명령이 실행되었습니다.'},
      {instruction:'④ DB1 이 정지될 때까지 기다리세요.',expect:{type:'state',key:'dbOn',value:false},hint:'HDB stop 이 끝나면 자동으로 넘어갑니다.',feedback:'DB1 이 정지되었습니다.'},
      {instruction:'⑤ DB2(Secondary)로 전환하세요.',expect:{type:'server',value:'db2'},hint:'DB2 탭을 클릭하세요.',feedback:'DB2 서버입니다.'},
      {instruction:'⑥ DB2 에서 테이크오버를 실행하세요.',expect:{type:'cmd',pattern:/^hdbnsutil\s+-{1,2}sr_takeover$/},hint:'hdbnsutil -sr_takeover',feedback:'DB2 가 Primary 로 승격되었습니다.'},
      {instruction:'⑦ 승격 결과를 확인하세요. (mode: primary)',expect:{type:'cmd',pattern:/^hdbnsutil\s+-{1,2}sr_state$/},hint:'hdbnsutil -sr_state',feedback:'DB2 의 mode 가 primary 입니다.'},
      {instruction:'⑧ 이제 DB2 에서 SQL 접속이 되는지 확인하세요.',expect:{type:'cmd',pattern:/hdbsql.+M_DATABASES/i},hint:'hdbsql -i 00 -u SYSTEM -p <password> "SELECT * FROM M_DATABASES"',feedback:'Secondary 일 때는 접속이 막혔던 SQL 포트가 열렸습니다.'},
    ],
    freeform:{description:'계획된 테이크오버를 수행하세요.\nDB1 정지 → DB2 에서 hdbnsutil -sr_takeover → DB2 가 Primary 인지 확인',goalState:{'srRole.db2':'primary'},hint:'DB1: HDB stop → DB2: hdbnsutil -sr_takeover → hdbnsutil -sr_state'},
    explain:'테이크오버는 Secondary 에서 실행하며, 옛 Primary 를 자동으로 정지시키지 않습니다. 그래서 계획 작업에서는 Primary 를 먼저 내려 이중 Primary(스플릿 브레인)를 피합니다.\n테이크오버 뒤에는 애플리케이션이 새 Primary 를 바라보도록(가상 IP·호스트명 전환, hdbuserstore 의 다중 호스트 설정 등) 접속 경로가 바뀌어야 합니다.',
  },
  {
    id:'HA008',title:'Primary 장애 — 테이크오버로 서비스 복구',category:'Q. HA 이중화',difficulty:'고급',tab:'either',haOnly:true,
    description:'Primary(DB1)가 죽어 ABAP 이 DB 에 접속하지 못합니다. Secondary 를 승격해 서비스를 복구합니다.',
    initialState:{servers:{ap1:true,db1:false,db2:true}},
    steps:[
      {instruction:'① AP1 로 전환하세요.',expect:{type:'server',value:'ap1'},hint:'AP1 탭을 클릭하세요.',feedback:'AP1 서버입니다.'},
      {instruction:'② ABAP 이 DB 에 접속할 수 있는지 확인하세요. (실패할 것입니다)',expect:{type:'cmd',pattern:/^R3trans\s+-d$/},hint:'R3trans -d',feedback:'R3trans finished (0012) — DB 접속 실패입니다.'},
      {instruction:'③ 디스패처 상태를 확인하세요. (YELLOW — DB 접속 불가)',expect:{type:'cmd',pattern:/sapcontrol.+-function\s+GetProcessList/i},hint:'sapcontrol -nr 00 -function GetProcessList',feedback:'disp+work 가 YELLOW 입니다. 원인은 DB 쪽입니다.'},
      {instruction:'④ DB2(Secondary)로 전환하세요.',expect:{type:'server',value:'db2'},hint:'DB2 탭을 클릭하세요.',feedback:'DB2 서버입니다.'},
      {instruction:'⑤ DB2 가 Secondary 로 살아 있는지 확인하세요.',expect:{type:'cmd',pattern:/^hdbnsutil\s+-{1,2}sr_state$/},hint:'hdbnsutil -sr_state',feedback:'online: true, mode: sync — 승격할 수 있는 상태입니다.'},
      {instruction:'⑥ 테이크오버를 실행하세요.',expect:{type:'cmd',pattern:/^hdbnsutil\s+-{1,2}sr_takeover$/},hint:'hdbnsutil -sr_takeover',feedback:'DB2 가 Primary 가 되었습니다.'},
      {instruction:'⑦ AP1 로 돌아가세요.',expect:{type:'server',value:'ap1'},hint:'AP1 탭을 클릭하세요.',feedback:'AP1 서버입니다.'},
      {instruction:'⑧ DB 접속이 복구됐는지 확인하세요.',expect:{type:'cmd',pattern:/^R3trans\s+-d$/},hint:'R3trans -d',feedback:'R3trans finished (0000) — 새 Primary 로 접속됩니다.'},
      {instruction:'⑨ 디스패처가 GREEN 으로 돌아왔는지 확인하세요.',expect:{type:'cmd',pattern:/sapcontrol.+-function\s+GetProcessList/i},hint:'sapcontrol -nr 00 -function GetProcessList',feedback:'서비스가 복구되었습니다.'},
    ],
    freeform:{description:'Primary(DB1)가 정지해 ABAP 이 DB 에 접속하지 못합니다.\nSecondary(DB2)를 Primary 로 승격해 AP 에서 R3trans -d 가 성공하도록 복구하세요.',goalState:{dbAvail:true,'srRole.db2':'primary'},hint:'AP1: R3trans -d (실패 확인) → DB2: hdbnsutil -sr_takeover → AP1: R3trans -d'},
    explain:'증상은 AP 에서(R3trans 0012, 디스패처 YELLOW) 나타나지만 조치는 DB 의 Secondary 에서 합니다. 장애 테이크오버는 복제가 끊기기 직전까지 받은 로그만 반영되므로, 동기(sync) 모드가 아니면 데이터 손실 가능성을 함께 판단해야 합니다.\n옛 Primary 는 복구되더라도 그대로 기동하면 안 되고 sr_register 로 Secondary 로 다시 등록해야 합니다(HA009).',
  },
  {
    id:'HA009',title:'옛 Primary 재등록 (sr_register)',category:'Q. HA 이중화',difficulty:'고급',tab:'db',haOnly:true,
    description:'테이크오버가 끝났습니다. 정지해 있는 옛 Primary(DB1)를 새 Primary(DB2)의 Secondary 로 다시 등록합니다.',
    initialState:{servers:{db1:false,db2:true},srRole:{db1:'primary',db2:'primary'}},
    steps:[
      {instruction:'① DB1(옛 Primary, 정지 상태)로 전환하세요.',expect:{type:'server',value:'db1'},hint:'DB1 탭을 클릭하세요.',feedback:'DB1 서버입니다.'},
      {instruction:'② 현재 설정을 확인하세요. (아직 mode: primary 로 남아 있습니다)',expect:{type:'cmd',pattern:/^hdbnsutil\s+-{1,2}sr_state$/},hint:'hdbnsutil -sr_state',feedback:'online: false, mode: primary — 이대로 기동하면 Primary 가 둘이 됩니다.'},
      {instruction:'③ DB1 을 DB2 의 Secondary 로 등록하세요. (정지 상태에서 실행)',expect:{type:'cmd',pattern:/^hdbnsutil\s+-{1,2}sr_register\s+.*--remoteHost=s4hdb02(\.corp\.com)?\b.*--name=\S+/},hint:'hdbnsutil -sr_register --remoteHost=s4hdb02 --remoteInstance=00 --replicationMode=sync --operationMode=logreplay --name=SITE_1',feedback:'등록 명령이 실행되었습니다.'},
      {instruction:'④ 등록이 반영됐는지 확인됩니다.',expect:{type:'state',key:'srRole.db1',value:'secondary'},hint:'옵션(remoteHost·remoteInstance·replicationMode·name)이 맞으면 자동으로 넘어갑니다.',feedback:'DB1 이 Secondary 로 설정되었습니다.'},
      {instruction:'⑤ DB1 을 기동하세요. (Secondary 로 올라와 동기화를 시작합니다)',expect:{type:'cmd',pattern:/^HDB\s+start$/i},hint:'HDB start',feedback:'기동 명령이 실행되었습니다.'},
      {instruction:'⑥ 기동이 끝날 때까지 기다리세요.',expect:{type:'state',key:'dbOn',value:true},hint:'HDB start 가 끝나면 자동으로 넘어갑니다.',feedback:'DB1 이 기동되었습니다.'},
      {instruction:'⑦ DB2(새 Primary)로 전환하세요.',expect:{type:'server',value:'db2'},hint:'DB2 탭을 클릭하세요.',feedback:'DB2 서버입니다.'},
      {instruction:'⑧ 복제가 다시 ACTIVE 인지 확인하세요.',expect:{type:'cmd',pattern:/^(HDBSettings\.sh|python)\s+\S*systemReplicationStatus\.py$/},hint:'HDBSettings.sh systemReplicationStatus.py',feedback:'overall system replication status: ACTIVE — 이중화가 복원되었습니다.'},
    ],
    freeform:{description:'DB2 가 Primary 로 운영 중이고, 옛 Primary DB1 은 정지해 있습니다.\nDB1 을 Secondary 로 재등록하고 기동해 복제를 ACTIVE 로 되돌리세요.',goalState:{replActive:true,'srRole.db1':'secondary'},hint:'DB1: hdbnsutil -sr_register --remoteHost=s4hdb02 --remoteInstance=00 --replicationMode=sync --operationMode=logreplay --name=SITE_1 → HDB start → DB2: HDBSettings.sh systemReplicationStatus.py'},
    explain:'sr_register 는 등록할 쪽(새 Secondary)에서, 인스턴스가 정지한 상태로 실행합니다. remoteHost 에는 현재 Primary 를 적습니다.\n등록 후 기동하면 Primary 와의 차이를 따라잡는 동기화가 진행되고, 끝나야 다시 테이크오버가 가능한 ACTIVE 상태가 됩니다.',
  },
  {
    id:'HA010',title:'이중 Primary 정리 (스플릿 브레인 방지)',category:'Q. HA 이중화',difficulty:'고급',tab:'db',haOnly:true,
    description:'옛 Primary 를 정지하지 않고 테이크오버한 결과 DB1·DB2 가 모두 Primary 로 떠 있습니다. 한쪽을 정리합니다.',
    initialState:{servers:{db1:true,db2:true},srRole:{db1:'primary',db2:'primary'}},
    steps:[
      {instruction:'① DB1 로 전환하세요.',expect:{type:'server',value:'db1'},hint:'DB1 탭을 클릭하세요.',feedback:'DB1 서버입니다.'},
      {instruction:'② DB1 의 복제 상태를 확인하세요.',expect:{type:'cmd',pattern:/^hdbnsutil\s+-{1,2}sr_state$/},hint:'hdbnsutil -sr_state',feedback:'mode: primary 인데 붙어 있는 Secondary 가 없습니다.'},
      {instruction:'③ DB2 로 전환하세요.',expect:{type:'server',value:'db2'},hint:'DB2 탭을 클릭하세요.',feedback:'DB2 서버입니다.'},
      {instruction:'④ DB2 의 복제 상태를 확인하세요.',expect:{type:'cmd',pattern:/^hdbnsutil\s+-{1,2}sr_state$/},hint:'hdbnsutil -sr_state',feedback:'DB2 도 mode: primary — Primary 가 둘입니다.'},
      {instruction:'⑤ 운영은 DB2 로 계속합니다. DB1 로 전환하세요.',expect:{type:'server',value:'db1'},hint:'DB1 탭을 클릭하세요.',feedback:'DB1 서버입니다.'},
      {instruction:'⑥ DB1 의 HANA 를 정지하세요.',expect:{type:'cmd',pattern:/^HDB\s+stop$/i},hint:'HDB stop',feedback:'정지 명령이 실행되었습니다.'},
      {instruction:'⑦ 정지가 끝날 때까지 기다리세요.',expect:{type:'state',key:'dbOn',value:false},hint:'HDB stop 이 끝나면 자동으로 넘어갑니다.',feedback:'DB1 이 정지되었습니다.'},
      {instruction:'⑧ DB1 을 DB2 의 Secondary 로 등록하세요.',expect:{type:'cmd',pattern:/^hdbnsutil\s+-{1,2}sr_register\s+.*--remoteHost=s4hdb02(\.corp\.com)?\b.*--name=\S+/},hint:'hdbnsutil -sr_register --remoteHost=s4hdb02 --remoteInstance=00 --replicationMode=sync --operationMode=logreplay --name=SITE_1',feedback:'등록 명령이 실행되었습니다.'},
      {instruction:'⑨ DB1 을 기동하세요.',expect:{type:'cmd',pattern:/^HDB\s+start$/i},hint:'HDB start',feedback:'기동 명령이 실행되었습니다.'},
      {instruction:'⑩ 복제가 정상화될 때까지 기다리세요.',expect:{type:'state',key:'replActive',value:true},hint:'DB1 이 Secondary 로 기동하면 자동으로 넘어갑니다.',feedback:'Primary 1 · Secondary 1 구성으로 돌아왔습니다.'},
    ],
    freeform:{description:'DB1 과 DB2 가 모두 Primary 로 기동 중입니다(복제 끊김).\nDB2 를 Primary 로 유지하고 DB1 을 Secondary 로 되돌려 복제를 정상화하세요.',goalState:{replActive:true,'srRole.db1':'secondary','srRole.db2':'primary'},hint:'DB1: HDB stop → hdbnsutil -sr_register --remoteHost=s4hdb02 --remoteInstance=00 --replicationMode=sync --operationMode=logreplay --name=SITE_1 → HDB start'},
    explain:'두 사이트가 모두 Primary 이면 각자 따로 쓰기를 받아 데이터가 갈라집니다(스플릿 브레인). 어느 쪽을 살릴지 먼저 정하고, 버리는 쪽은 정지 → sr_register 로 Secondary 가 되어 살리는 쪽의 데이터를 다시 받아야 합니다.\n그동안 버리는 쪽에만 들어간 변경은 사라지므로, 테이크오버 전에 옛 Primary 를 확실히 내리는 절차가 중요합니다.',
  },

  // ── R. 장애 대응 (장애 주입 시나리오) ──────────────────────────
  {
    id:'F001',title:'Work Process 크래시 추적',category:'R. 장애 대응',difficulty:'고급',tab:'ap',
    description:'"작업 중 세션이 끊겼다"는 신고가 들어왔습니다. 어떤 Work Process 가 왜 죽었는지 OS 에서 추적합니다.',
    initialState:{sapOn:true,dbOn:true,faults:['wpCrash']},
    steps:[
      {instruction:'① Work Process 표에서 이상한 행을 찾으세요. (Err 열, PID)',expect:{type:'cmd',pattern:/sapcontrol.+-function\s+ABAPGetWPTable/i},hint:'sapcontrol -nr 00 -function ABAPGetWPTable',feedback:'W2 의 Err 가 1 이고 PID 가 다른 WP 와 동떨어져 있습니다 — 재시작된 프로세스입니다.'},
      {instruction:'② 디스패처 트레이스에서 죽은 Work Process 기록을 찾으세요.',expect:{type:'cmd',pattern:/^grep\s+.*DpHdlDeadWp\s+\S*dev_disp$/},hint:'grep DpHdlDeadWp /usr/sap/S4H/D00/work/dev_disp',feedback:'W2 (pid 28493) died … status=11 — 신호 11(SIGSEGV)로 죽었습니다.'},
      {instruction:'③ 디스패처가 새 프로세스를 만든 기록을 확인하세요.',expect:{type:'cmd',pattern:/^grep\s+.*DpWpDynCreate\s+\S*dev_disp$/},hint:'grep DpWpDynCreate /usr/sap/S4H/D00/work/dev_disp',feedback:'created new work process W2-31544 — 표에서 본 새 PID 와 일치합니다.'},
      {instruction:'④ 죽은 Work Process 자신의 트레이스에서 신호 기록을 찾으세요.',expect:{type:'cmd',pattern:/^grep\s+(-\w+\s+)*signal\s+\S*dev_w2$/i},hint:'grep -i signal /usr/sap/S4H/D00/work/dev_w2',feedback:'SigIGenAction, signal ( 11) 과 ThSigHandler 행이 보입니다.'},
      {instruction:'⑤ OS 커널 로그에도 흔적이 있는지 확인하세요.',expect:{type:'cmd',pattern:/^grep\s+(-\w+\s+)*segfault\s+\/var\/log\/messages$/i},hint:'grep segfault /var/log/messages',feedback:'커널이 기록한 segfault 행의 PID 가 죽은 Work Process 와 같습니다.'},
    ],
    freeform:{description:'Work Process 하나가 비정상 종료 후 재시작됐습니다.\n어느 WP 가, 어떤 신호로, 언제 죽었는지 ABAPGetWPTable · dev_disp · dev_w<번호> · /var/log/messages 로 확인하세요.',goalState:{},hint:'ABAPGetWPTable → grep DpHdlDeadWp dev_disp → grep -i signal dev_w2 → grep segfault /var/log/messages'},
    explain:'Work Process 가 죽으면 디스패처가 자동으로 새 프로세스를 띄우므로 시스템은 계속 돌지만, 그 순간 처리 중이던 사용자 작업은 끊깁니다.\n추적 순서는 "표(누가) → dev_disp(언제·어떤 신호) → dev_w<번호>(직전에 하던 일) → OS 로그"입니다. 신호 11 이 반복되면 커널 패치 수준과 관련 SAP Note 를 확인합니다.',
  },
  {
    id:'F002',title:'WP 크래시 — 영향 범위 파악',category:'R. 장애 대응',difficulty:'고급',tab:'ap',
    description:'죽은 Work Process 가 누구의 어떤 작업을 처리하고 있었는지, 지금은 정상인지 확인합니다.',
    initialState:{sapOn:true,dbOn:true,faults:['wpCrash']},
    steps:[
      {instruction:'① ABAP 시스템 로그에서 Work Process 중단/재시작 기록을 확인하세요.',expect:{type:'cmd',pattern:/sapcontrol.+-function\s+ABAPReadSyslog/i},hint:'sapcontrol -nr 00 -function ABAPReadSyslog',feedback:'Stop Workproc 2 / Start Workproc 2 기록이 있습니다.'},
      {instruction:'② 죽기 직전 어떤 사용자·프로그램을 처리 중이었는지 트레이스에서 찾으세요.',expect:{type:'cmd',pattern:/^grep\s+.*ThStepStart\s+\S*dev_w2$/},hint:'grep ThStepStart /usr/sap/S4H/D00/work/dev_w2',feedback:'user BASISADM, program RSBDCSUB — 이 사용자의 작업이 끊겼습니다.'},
      {instruction:'③ 재시작된 프로세스가 OS 에 떠 있는지 확인하세요.',expect:{type:'cmd',pattern:/^ps\s+(-ef|aux)\s*\|\s*grep\s+31544$/},hint:'ps -ef | grep 31544',feedback:'새 PID 31544 의 dw.sapS4H_D00 프로세스가 실행 중입니다.'},
      {instruction:'④ 새 Work Process 가 DB 에 다시 접속했는지 트레이스로 확인하세요.',expect:{type:'cmd',pattern:/^tail\s+(-n\s*\d+\s+|-\d+\s+)?\S*dev_w2$/},hint:'tail -5 /usr/sap/S4H/D00/work/dev_w2',feedback:'*** connected to DB *** — 재시작한 프로세스가 정상 초기화됐습니다.'},
      {instruction:'⑤ 인스턴스 전체 상태가 GREEN 인지 확인하세요.',expect:{type:'cmd',pattern:/sapcontrol.+-function\s+GetProcessList/i},hint:'sapcontrol -nr 00 -function GetProcessList',feedback:'인스턴스는 정상입니다. 크래시는 한 프로세스에 국한됐습니다.'},
    ],
    freeform:{description:'Work Process 크래시의 영향 범위를 파악하세요.\n누구의 작업이 끊겼는지, 재시작된 프로세스가 정상인지, 인스턴스 전체는 괜찮은지 확인합니다.',goalState:{},hint:'ABAPReadSyslog → grep ThStepStart dev_w2 → ps -ef | grep 31544 → tail -5 dev_w2 → GetProcessList'},
    explain:'장애 보고에는 원인만큼 "영향"이 필요합니다. 어떤 사용자·프로그램이 끊겼는지(dev_w<번호> 의 직전 단계), 자동 복구가 됐는지(새 프로세스의 DB 재접속), 다른 프로세스는 무사한지를 함께 적습니다.\n같은 프로그램에서 크래시가 반복되면 해당 프로그램의 덤프(ST22)와 함께 SAP 에 문의합니다.',
  },
  {
    id:'F003',title:'로그온 불가 — 메시지 서버 단절 진단',category:'R. 장애 대응',difficulty:'고급',tab:'ap',
    description:'로그온 그룹으로 접속이 안 된다는 신고입니다. 애플리케이션 서버는 떠 있는데 무엇이 문제인지 좁혀 갑니다.',
    initialState:{sapOn:true,dbOn:true,ascsOn:false},
    steps:[
      {instruction:'① ABAP 인스턴스(D00) 상태를 확인하세요.',expect:{type:'cmd',pattern:/sapcontrol\s+-nr\s+00\s+-function\s+GetProcessList/i},hint:'sapcontrol -nr 00 -function GetProcessList',feedback:'disp+work 가 YELLOW — "Running but not connected to Message Server".'},
      {instruction:'② 메시지 서버에 로그온 그룹을 물어보세요. (접속에 실패할 것입니다)',expect:{type:'cmd',pattern:/^lgtst(\s|$)/},hint:'lgtst -H s4happ01 -S sapmsS4H',feedback:'메시지 서버에 접속하지 못합니다.'},
      {instruction:'③ ASCS 인스턴스(-nr 01) 상태를 확인하세요.',expect:{type:'cmd',pattern:/sapcontrol\s+-nr\s+01\s+-function\s+GetProcessList/i},hint:'sapcontrol -nr 01 -function GetProcessList',feedback:'msg_server 와 enq_server 가 GRAY, Stopped — ASCS 가 내려가 있습니다.'},
      {instruction:'④ 메시지 서버 포트(3601)가 열려 있는지 세어 보세요.',expect:{type:'cmd',pattern:/^(netstat|ss)\s+\S+\s*\|\s*grep\s+-c\s+3601$/},hint:'netstat -tlnp | grep -c 3601',feedback:'0 — 포트를 열고 있는 프로세스가 없습니다.'},
      {instruction:'⑤ 디스패처 트레이스에서 메시지 서버 접속 실패 기록을 찾으세요.',expect:{type:'cmd',pattern:/^grep\s+.*MsIAttachEx\s+\S*dev_disp$/},hint:'grep MsIAttachEx /usr/sap/S4H/D00/work/dev_disp',feedback:'NiBufConnect to s4happ01/3901 failed (rc=NIECONN_REFUSED) — 내부 포트 3901 접속이 거부됩니다.'},
    ],
    freeform:{description:'애플리케이션 서버는 떠 있는데 로그온 그룹 접속이 되지 않습니다.\nGetProcessList(-nr 00, -nr 01), lgtst, netstat, dev_disp 로 원인이 어디인지 진단하세요.',goalState:{},hint:'GetProcessList -nr 00 (YELLOW) → lgtst → GetProcessList -nr 01 (GRAY) → netstat | grep -c 3601 → grep MsIAttachEx dev_disp'},
    explain:'메시지 서버는 로그온 그룹 분배와 애플리케이션 서버 간 통신의 중심이고, 같은 ASCS 인스턴스의 엔큐 서버는 락을 관리합니다. ASCS 가 내려가면 애플리케이션 서버 프로세스가 살아 있어도 디스패처는 YELLOW 가 됩니다.\n포트는 ASCS 인스턴스 번호를 따릅니다(ASCS01 → 3601 외부, 3901 내부). D00 의 번호(00)와 헷갈리지 않아야 합니다.',
  },
  {
    id:'F004',title:'메시지 서버 복구 (ASCS 기동)',category:'R. 장애 대응',difficulty:'고급',tab:'ap',
    description:'ASCS01 이 내려가 있습니다. ASCS 를 기동하고 애플리케이션 서버가 정상으로 돌아오는지 확인합니다.',
    initialState:{sapOn:true,dbOn:true,ascsOn:false},
    steps:[
      {instruction:'① ASCS 인스턴스(-nr 01)의 현재 상태를 확인하세요.',expect:{type:'cmd',pattern:/sapcontrol\s+-nr\s+01\s+-function\s+GetProcessList/i},hint:'sapcontrol -nr 01 -function GetProcessList',feedback:'msg_server, enq_server 모두 GRAY, Stopped 입니다.'},
      {instruction:'② ASCS 인스턴스를 기동하세요.',expect:{type:'cmd',pattern:/sapcontrol\s+-nr\s+01\s+-function\s+Start(Wait)?(\s|$)/i},hint:'sapcontrol -nr 01 -function Start',feedback:'기동 요청이 접수되었습니다(OK).'},
      {instruction:'③ ASCS 가 올라올 때까지 기다리세요.',expect:{type:'state',key:'ascsOn',value:true},hint:'잠시 후 자동으로 넘어갑니다.',feedback:'메시지 서버와 엔큐 서버가 기동되었습니다.'},
      {instruction:'④ ASCS 프로세스가 GREEN 인지 확인하세요.',expect:{type:'cmd',pattern:/sapcontrol\s+-nr\s+01\s+-function\s+GetProcessList/i},hint:'sapcontrol -nr 01 -function GetProcessList',feedback:'msg_server, enq_server 가 GREEN, Running 입니다.'},
      {instruction:'⑤ 애플리케이션 서버(D00)가 메시지 서버에 다시 붙었는지 확인하세요.',expect:{type:'cmd',pattern:/sapcontrol\s+-nr\s+00\s+-function\s+GetProcessList/i},hint:'sapcontrol -nr 00 -function GetProcessList',feedback:'disp+work 가 GREEN — "Message Server connection ok".'},
      {instruction:'⑥ 로그온 그룹 조회가 되는지 확인하세요.',expect:{type:'cmd',pattern:/^lgtst(\s|$)/},hint:'lgtst -H s4happ01 -S sapmsS4H',feedback:'메시지 서버가 응답합니다. 복구 완료입니다.'},
    ],
    freeform:{description:'ASCS01(메시지 서버·엔큐 서버)이 내려가 있습니다.\nASCS 를 기동해 애플리케이션 서버가 GREEN 으로 돌아오게 하세요.',goalState:{ascsOn:true},hint:'sapcontrol -nr 01 -function Start → sapcontrol -nr 00 -function GetProcessList → lgtst'},
    explain:'ASCS 는 ABAP 인스턴스와 별개의 인스턴스이므로 번호(-nr 01)를 지정해 따로 기동합니다. 디스패처는 메시지 서버 접속을 주기적으로 다시 시도하므로 ASCS 가 올라오면 애플리케이션 서버를 재기동하지 않아도 복구됩니다.\n단, ASCS 가 내려가 있던 동안 엔큐 서버의 락 테이블은 사라지므로(복제 구성이 없다면) 진행 중이던 업무의 정합성 확인이 필요할 수 있습니다.',
  },
  {
    id:'F005',title:'DB 접속 불가 — AP 에서 진단하고 복구',category:'R. 장애 대응',difficulty:'고급',tab:'either',
    description:'"시스템이 멈췄다"는 신고입니다. AP 서버에서 증상을 확인해 원인이 DB 임을 밝히고 복구합니다.',
    initialState:{sapOn:true,dbOn:false},
    steps:[
      {instruction:'① 인스턴스 상태를 확인하세요.',expect:{type:'cmd',pattern:/sapcontrol.+-function\s+GetProcessList/i},hint:'sapcontrol -nr 00 -function GetProcessList',feedback:'disp+work 가 YELLOW — DB connect without progress.'},
      {instruction:'② OS 에서 DB 접속을 직접 테스트하세요. (실패할 것입니다)',expect:{type:'cmd',pattern:/^R3trans\s+-d$/},hint:'R3trans -d',feedback:'R3trans finished (0012) — ABAP 과 무관하게 DB 접속 자체가 안 됩니다.'},
      {instruction:'③ 실패 원인을 trans.log 에서 확인하세요.',expect:{type:'cmd',pattern:/^(cat|tail|less|grep\s+\S+)\s+(\S*\/)?trans\.log$/},hint:'cat trans.log',feedback:'rc=111:Connection refused (s4hdb01.corp.com:30015) — DB 포트에 접속이 거부됩니다.'},
      {instruction:'④ Work Process 트레이스에서도 같은 오류가 남았는지 확인하세요.',expect:{type:'cmd',pattern:/^grep\s+.*10709\s+\S*dev_w0$/},hint:'grep 10709 /usr/sap/S4H/D00/work/dev_w0',feedback:'sql error -10709 performing CON — Work Process 도 DB 재접속에 실패하고 있습니다.'},
      {instruction:'⑤ DB 서버로 전환하세요.',expect:{type:'tab',value:'db'},hint:'상단의 DB Server 탭을 클릭하세요.',haHint:'이중화 모드: DB1 탭을 클릭하세요.',feedback:'DB 서버입니다.'},
      {instruction:'⑥ HANA 프로세스를 확인하세요. (서비스 프로세스가 없을 것입니다)',expect:{type:'cmd',pattern:/^HDB\s+info$/i},hint:'HDB info',feedback:'hdb.sap… 데몬과 hdb* 프로세스가 없습니다 — HANA 가 정지 상태입니다.'},
      {instruction:'⑦ HANA 를 기동하세요.',expect:{type:'cmd',pattern:/^HDB\s+start$/i},hint:'HDB start',feedback:'기동 명령이 실행되었습니다.'},
      {instruction:'⑧ 기동이 끝날 때까지 기다리세요.',expect:{type:'state',key:'dbOn',value:true},hint:'HDB start 가 끝나면 자동으로 넘어갑니다.',feedback:'HANA 가 기동되었습니다.'},
      {instruction:'⑨ AP 서버로 돌아가세요.',expect:{type:'tab',value:'ap'},hint:'상단의 AP Server 탭을 클릭하세요.',haHint:'이중화 모드: AP1 탭을 클릭하세요.',feedback:'AP 서버입니다.'},
      {instruction:'⑩ DB 접속이 복구됐는지 확인하세요.',expect:{type:'cmd',pattern:/^R3trans\s+-d$/},hint:'R3trans -d',feedback:'R3trans finished (0000) — 복구되었습니다.'},
    ],
    freeform:{description:'SAP 인스턴스는 떠 있지만 업무가 멈췄습니다.\nAP 에서 증상을 확인(GetProcessList, R3trans -d, trans.log)하고 원인을 찾아 복구하세요.',goalState:{dbAvail:true},hint:'AP: GetProcessList → R3trans -d → cat trans.log → DB: HDB info → HDB start → AP: R3trans -d'},
    explain:'R3trans -d 는 ABAP 을 거치지 않고 OS 에서 DB 접속만 시험하므로 "SAP 문제인가 DB 문제인가"를 가르는 첫 도구입니다. 종료 코드 0000 이 정상, 0012 가 실패이고 상세 원인은 실행한 디렉터리의 trans.log 에 남습니다.\nDB 가 돌아오면 Work Process 는 스스로 재접속하므로 보통 SAP 를 재기동할 필요가 없습니다.',
  },
  {
    id:'F006',title:'HANA 서비스 기동 실패 진단 (RED)',category:'R. 장애 대응',difficulty:'고급',tab:'db',
    description:'HANA 인스턴스는 떠 있는데 업무 DB 에 접속이 되지 않습니다. 어느 서비스가 왜 올라오지 못했는지 찾습니다.',
    initialState:{sapOn:true,dbOn:true,faults:['hanaSvcFail']},
    steps:[
      {instruction:'① HANA 프로세스 상태를 확인하세요.',expect:{type:'cmd',pattern:/sapcontrol.+-function\s+GetProcessList/i},hint:'sapcontrol -nr 00 -function GetProcessList',feedback:'hdbindexserver 가 RED, Stopped, pid -1 — 기동에 실패한 서비스입니다.'},
      {instruction:'② OS 프로세스 목록에서도 확인하세요.',expect:{type:'cmd',pattern:/^HDB\s+info$/i},hint:'HDB info',feedback:'hdbindexserver 프로세스가 없습니다. 나머지 서비스는 떠 있습니다.'},
      {instruction:'③ SYSTEMDB 에 접속해 서비스 상태를 조회하세요.',expect:{type:'cmd',pattern:/hdbsql.+-d\s+SYSTEMDB.+M_SERVICES/i},hint:'hdbsql -i 00 -d SYSTEMDB -u SYSTEM -p <password> "SELECT * FROM M_SERVICES"',feedback:'indexserver 의 ACTIVE_STATUS 가 NO 입니다. SYSTEMDB 는 살아 있어 조회가 됩니다.'},
      {instruction:'④ 데몬 트레이스에서 indexserver 재기동 시도 기록을 확인하세요.',expect:{type:'cmd',pattern:/^grep\s+.*hdbindexserver\s+\S*daemon\.trc$/},hint:'grep hdbindexserver /usr/sap/S4H/HDB00/s4hdb01/trace/daemon.trc',feedback:'exited … status 1 이 반복되다 "too many restarts" 로 재시도를 멈췄습니다.'},
      {instruction:'⑤ indexserver 트레이스에서 오류(e) 행을 찾으세요.',expect:{type:'cmd',pattern:/^grep\s+.*(denied|Cannot open|FATAL)\S*\s+\S*indexserver\S*\.trc$/i},hint:'grep -i denied /usr/sap/S4H/HDB00/s4hdb01/trace/indexserver_s4hdb01.30003.000.trc',feedback:'데이터 볼륨 파일을 열지 못했습니다 — rc=13: Permission denied.'},
      {instruction:'⑥ 그 파일의 소유자를 확인하세요.',expect:{type:'cmd',pattern:/^ls\s+-\w*l\w*\s+\/hana\/data\/S4H\/mnt00001\/hdb00003\.00003\/?$/},hint:'ls -l /hana/data/S4H/mnt00001/hdb00003.00003',feedback:'datavolume_0000.dat 의 소유자가 root 입니다 — s4hadm 이 열 수 없습니다. (복구는 F007)'},
    ],
    freeform:{description:'HANA 인스턴스는 기동돼 있지만 테넌트 DB(S4H)가 서비스되지 않습니다.\nGetProcessList · HDB info · M_SERVICES · 트레이스로 실패한 서비스와 원인을 찾으세요.',goalState:{},hint:'GetProcessList (RED) → HDB info → hdbsql -d SYSTEMDB … M_SERVICES → grep hdbindexserver daemon.trc → grep -i denied indexserver_*.trc → ls -l 데이터 볼륨'},
    explain:'dispstatus RED 는 "기동에 실패해 떠 있지 않은 서비스"입니다(정지시킨 것은 GRAY). 데몬은 실패한 서비스를 몇 번 다시 띄워 보고 포기하므로, 원인을 없애지 않으면 인스턴스를 재기동해도 같은 결과가 납니다.\n트레이스는 daemon(언제·몇 번 죽었나) → 해당 서비스(왜 죽었나) 순으로 봅니다. 이 시나리오의 원인(데이터 볼륨 파일 권한)은 시뮬레이터가 구성한 예시입니다.',
  },
  {
    id:'F007',title:'HANA 서비스 기동 실패 복구',category:'R. 장애 대응',difficulty:'고급',tab:'db',
    description:'원인은 데이터 볼륨 파일의 소유자가 root 로 바뀐 것입니다. 소유자를 되돌리고 HANA 를 재기동합니다.',
    initialState:{sapOn:true,dbOn:true,faults:['hanaSvcFail']},
    steps:[
      {instruction:'① 문제 파일의 소유자를 확인하세요.',expect:{type:'cmd',pattern:/^ls\s+-\w*l\w*\s+\/hana\/data\/S4H\/mnt00001\/hdb00003\.00003\/?$/},hint:'ls -l /hana/data/S4H/mnt00001/hdb00003.00003',feedback:'datavolume_0000.dat 의 소유자가 root 입니다.'},
      {instruction:'② 소유자 변경에는 root 권한이 필요합니다. root 로 전환하세요.',expect:{type:'cmd',pattern:/^su\s+-\s+root$/},hint:'su - root',feedback:'root 로 전환되었습니다.'},
      {instruction:'③ 파일 소유자를 s4hadm:sapsys 로 되돌리세요.',expect:{type:'cmd',pattern:/^chown\s+s4hadm:sapsys\s+\/hana\/data\/S4H\/mnt00001\/hdb00003\.00003\/datavolume_0000\.dat$/},hint:'chown s4hadm:sapsys /hana/data/S4H/mnt00001/hdb00003.00003/datavolume_0000.dat',feedback:'소유자를 되돌렸습니다.'},
      {instruction:'④ HANA 는 <sid>adm 으로 다룹니다. root 에서 빠져나오세요.',expect:{type:'cmd',pattern:/^(exit|su\s+-\s+s4hadm)$/},hint:'exit',feedback:'s4hadm 으로 돌아왔습니다.'},
      {instruction:'⑤ HANA 를 정지하세요.',expect:{type:'cmd',pattern:/^HDB\s+stop$/i},hint:'HDB stop',feedback:'정지 명령이 실행되었습니다.'},
      {instruction:'⑥ 정지가 끝날 때까지 기다리세요.',expect:{type:'state',key:'dbOn',value:false},hint:'HDB stop 이 끝나면 자동으로 넘어갑니다.',feedback:'HANA 가 정지되었습니다.'},
      {instruction:'⑦ HANA 를 기동하세요.',expect:{type:'cmd',pattern:/^HDB\s+start$/i},hint:'HDB start',feedback:'기동 명령이 실행되었습니다.'},
      {instruction:'⑧ indexserver 가 정상 기동할 때까지 기다리세요.',expect:{type:'state',key:'fault.hanaSvcFail',value:false},hint:'원인이 해소됐다면 기동 후 자동으로 넘어갑니다.',feedback:'indexserver 가 올라왔습니다.'},
      {instruction:'⑨ 모든 서비스가 GREEN 인지 확인하세요.',expect:{type:'cmd',pattern:/sapcontrol.+-function\s+GetProcessList/i},hint:'sapcontrol -nr 00 -function GetProcessList',feedback:'hdbindexserver 가 GREEN, Running 입니다. 복구 완료입니다.'},
    ],
    freeform:{description:'hdbindexserver 가 데이터 볼륨 파일 권한 문제로 기동하지 못합니다.\n소유자를 s4hadm:sapsys 로 되돌리고(root 필요) HANA 를 재기동해 정상화하세요.',goalState:{'fault.hanaSvcFail':false,dbOn:true},hint:'su - root → chown s4hadm:sapsys /hana/data/S4H/mnt00001/hdb00003.00003/datavolume_0000.dat → exit → HDB stop → HDB start'},
    explain:'복구는 "원인 제거 → 재기동 → 확인" 순서입니다. 원인을 그대로 두고 재기동만 반복하면 같은 실패가 되풀이됩니다.\nHANA 의 파일은 <sid>adm:sapsys 소유여야 하며, root 로 작업하다 소유자가 바뀌는 것이 실제로 흔한 사고 원인입니다. 소유자 수정만 root 로 하고 기동/정지는 반드시 <sid>adm 으로 합니다.',
  },
  {
    id:'F008',title:'sapcontrol 접속 거부 — sapstartsrv 복구',category:'R. 장애 대응',difficulty:'고급',tab:'ap',
    description:'sapcontrol 이 NIECONN_REFUSED 로 실패합니다. 인스턴스가 죽은 것인지, 관리 서비스만 죽은 것인지 가려내고 복구합니다.',
    initialState:{sapOn:true,dbOn:true,faults:['startsrvDown']},
    steps:[
      {instruction:'① 인스턴스 상태를 조회해 보세요. (접속이 거부될 것입니다)',expect:{type:'cmd',pattern:/sapcontrol\s+-nr\s+00\s+-function\s+GetProcessList/i},hint:'sapcontrol -nr 00 -function GetProcessList',feedback:'FAIL: NIECONN_REFUSED — sapstartsrv(포트 50013)에 접속하지 못합니다.'},
      {instruction:'② 인스턴스 프로세스(디스패처·Work Process)는 살아 있는지 세어 보세요.',expect:{type:'cmd',pattern:/^ps\s+(-ef|aux)\s*\|\s*grep\s+-c\s+dw\.sap$/},hint:'ps -ef | grep -c dw.sap',feedback:'14 — 인스턴스는 살아 있습니다. 죽은 것은 관리 서비스입니다.'},
      {instruction:'③ sapstartsrv 프로세스 목록을 확인하세요.',expect:{type:'cmd',pattern:/^ps\s+(-ef|aux)\s*\|\s*grep\s+sapstartsrv$/},hint:'ps -ef | grep sapstartsrv',feedback:'ASCS01 과 Host Agent 의 sapstartsrv 만 있고 D00 의 것이 없습니다.'},
      {instruction:'④ systemd 유닛 상태를 확인하세요.',expect:{type:'cmd',pattern:/^systemctl\s+status\s+SAPS4H_00(\.service)?$/},hint:'systemctl status SAPS4H_00',feedback:'Active: failed — 유닛이 실패 상태입니다.'},
      {instruction:'⑤ <sid>adm 권한으로 sapstartsrv 를 다시 시작하세요.',expect:{type:'cmd',pattern:/sapcontrol\s+-nr\s+00\s+-function\s+StartService\s+S4H$/i},hint:'sapcontrol -nr 00 -function StartService S4H',feedback:'StartService OK.'},
      {instruction:'⑥ 서비스가 복구될 때까지 기다리세요.',expect:{type:'state',key:'fault.startsrvDown',value:false},hint:'StartService 가 성공하면 자동으로 넘어갑니다.',feedback:'sapstartsrv 가 다시 응답합니다.'},
      {instruction:'⑦ 이제 인스턴스 상태가 조회되는지 확인하세요.',expect:{type:'cmd',pattern:/sapcontrol\s+-nr\s+00\s+-function\s+GetProcessList/i},hint:'sapcontrol -nr 00 -function GetProcessList',feedback:'GREEN, Running — 인스턴스는 처음부터 정상이었습니다.'},
    ],
    freeform:{description:'sapcontrol 이 NIECONN_REFUSED 로 실패합니다.\n인스턴스 프로세스가 살아 있는지 확인하고, sapstartsrv 를 복구해 sapcontrol 이 다시 응답하게 하세요.',goalState:{'fault.startsrvDown':false},hint:'ps -ef | grep -c dw.sap → ps -ef | grep sapstartsrv → systemctl status SAPS4H_00 → sapcontrol -nr 00 -function StartService S4H'},
    explain:'NIECONN_REFUSED 는 "인스턴스가 죽었다"가 아니라 "sapstartsrv 에 접속하지 못했다"는 뜻입니다. sapstartsrv 는 인스턴스를 감시·제어하는 별도 프로세스라서, 이것만 죽으면 업무는 계속되지만 sapcontrol·SAP MC·모니터링이 모두 눈이 멉니다.\nps 로 실제 프로세스를 먼저 확인하면 불필요한 재기동을 피할 수 있습니다. 복구는 StartService <SID>(<sid>adm) 또는 systemctl start SAP<SID>_<NR>(root)입니다.',
  },
  // ── S. Host Agent / OS 점검 ──────────────────────────
  {
    id:'S001',title:'SAP Host Agent 상태 확인',category:'S. Host Agent/OS 점검',difficulty:'초급',tab:'ap',
    description:'SAP 인스턴스와 별개로 호스트마다 떠 있는 SAP Host Agent 를 확인합니다.',
    initialState:{sapOn:true,dbOn:true},
    steps:[
      {instruction:'① Host Agent 의 실행 파일이 PATH 에 있는지 확인하세요. (없다는 오류가 나옵니다)',expect:{type:'cmd',pattern:/^which\s+saphostexec$/},hint:'which saphostexec',feedback:'PATH 에 없습니다 — Host Agent 도구는 /usr/sap/hostctrl/exe 에 있어 전체 경로로 실행합니다.'},
      {instruction:'② 전체 경로로 Host Agent 상태를 확인하세요.',expect:{type:'cmd',pattern:/^\/usr\/sap\/hostctrl\/exe\/saphostexec\s+-status$/},hint:'/usr/sap/hostctrl/exe/saphostexec -status',feedback:'saphostexec · sapstartsrv · saposcol 세 프로세스가 running 입니다.'},
      {instruction:'③ Host Agent 가 알고 있는 이 호스트의 SAP 인스턴스를 조회하세요.',expect:{type:'cmd',pattern:/^\/usr\/sap\/hostctrl\/exe\/saphostctrl\s+-function\s+ListInstances$/},hint:'/usr/sap/hostctrl/exe/saphostctrl -function ListInstances',feedback:'S4H 의 인스턴스 00(D00)과 01(ASCS01)이 나옵니다.'},
      {instruction:'④ systemd 에서 Host Agent 유닛 상태를 확인하세요.',expect:{type:'cmd',pattern:/^systemctl\s+status\s+saphostagent(\.service)?$/},hint:'systemctl status saphostagent',feedback:'saphostagent.service 가 active (running) 입니다.'},
    ],
    freeform:{description:'SAP Host Agent 가 정상인지 확인하세요.\n/usr/sap/hostctrl/exe/saphostexec -status, saphostctrl -function ListInstances, systemctl status saphostagent',goalState:{},hint:'/usr/sap/hostctrl/exe/saphostexec -status → /usr/sap/hostctrl/exe/saphostctrl -function ListInstances → systemctl status saphostagent'},
    explain:'SAP Host Agent 는 SAP 인스턴스와 무관하게 호스트당 하나씩 root 권한으로 떠 있으며, OS 수집기(saposcol)와 인스턴스·DB 검색, 원격 관리(SAP LaMa, SUM, Solution Manager)의 창구 역할을 합니다.\n인스턴스가 모두 내려가 있어도 Host Agent 는 살아 있어야 하고, 실행 파일은 <sid>adm 의 PATH 밖(/usr/sap/hostctrl/exe)에 있습니다.',
  },
  {
    id:'S002',title:'파일시스템 마운트 점검 (로컬 / NFS)',category:'S. Host Agent/OS 점검',difficulty:'중급',tab:'ap',
    description:'SAP 디렉터리가 어떤 장치·공유에 올라가 있는지 확인합니다.',
    initialState:{sapOn:true,dbOn:true},
    steps:[
      {instruction:'① NFS 로 마운트된 파일시스템을 찾으세요.',expect:{type:'cmd',pattern:/^mount\s*\|\s*grep\s+nfs4?$/},hint:'mount | grep nfs',feedback:'/sapmnt 와 /usr/sap/trans 가 NFS(공유)입니다.'},
      {instruction:'② 전송 디렉터리가 속한 파일시스템의 사용량을 확인하세요.',expect:{type:'cmd',pattern:/^df\s+-h\s+\/usr\/sap\/trans\/?$/},hint:'df -h /usr/sap/trans',feedback:'NFS 공유 10.10.1.60:/export/trans 의 사용량입니다.'},
      {instruction:'③ 로컬 디스크의 파티션 구성을 확인하세요.',expect:{type:'cmd',pattern:/^lsblk$/},hint:'lsblk',feedback:'/usr/sap 는 로컬 파티션(sda3)입니다. NFS 는 블록 장치가 아니라 여기에 나오지 않습니다.'},
      {instruction:'④ 부팅 시 마운트 설정을 확인하세요.',expect:{type:'cmd',pattern:/^cat\s+\/etc\/fstab$/},hint:'cat /etc/fstab',feedback:'/sapmnt·/usr/sap/trans 는 nfs4, /usr/sap 는 xfs 로 정의돼 있습니다.'},
    ],
    freeform:{description:'SAP 관련 파일시스템이 로컬인지 NFS 인지, 사용량은 얼마인지 확인하세요.\nmount, df -h <경로>, lsblk, /etc/fstab',goalState:{},hint:'mount | grep nfs → df -h /usr/sap/trans → lsblk → cat /etc/fstab'},
    explain:'/sapmnt(프로파일·실행 파일·global)와 /usr/sap/trans(전송)는 여러 애플리케이션 서버가 함께 쓰므로 NFS 공유로 두고, 인스턴스 work 디렉터리가 있는 /usr/sap/<SID> 는 로컬 디스크에 둡니다.\nNFS 서버가 끊기면 프로파일을 읽지 못해 기동이 안 되거나 전송이 멈추므로, 장애 시 "어떤 경로가 공유인가"를 바로 답할 수 있어야 합니다.',
  },
  {
    id:'S003',title:'OS 자원 한도와 커널 파라미터 점검',category:'S. Host Agent/OS 점검',difficulty:'중급',tab:'ap',
    description:'SAP 설치 요건으로 자주 확인하는 사용자 한도와 커널 파라미터를 조회합니다.',
    initialState:{sapOn:true,dbOn:true},
    steps:[
      {instruction:'① <sid>adm 이 열 수 있는 파일 수 한도를 확인하세요.',expect:{type:'cmd',pattern:/^ulimit\s+-n$/},hint:'ulimit -n',feedback:'1048576 — SAP 권장값입니다.'},
      {instruction:'② 전체 한도를 한 번에 확인하세요.',expect:{type:'cmd',pattern:/^ulimit\s+-a$/},hint:'ulimit -a',feedback:'core file size, max user processes 등 전체 한도가 표시됩니다.'},
      {instruction:'③ 프로세스가 가질 수 있는 메모리 매핑 수를 확인하세요.',expect:{type:'cmd',pattern:/^sysctl\s+vm\.max_map_count$/},hint:'sysctl vm.max_map_count',feedback:'vm.max_map_count = 2147483647.'},
      {instruction:'④ 세마포어 설정을 확인하세요.',expect:{type:'cmd',pattern:/^sysctl\s+kernel\.sem$/},hint:'sysctl kernel.sem',feedback:'kernel.sem 의 네 값은 SEMMSL SEMMNS SEMOPM SEMMNI 입니다.'},
      {instruction:'⑤ 이 값들을 맞춰 주는 SAP 튜닝 패키지가 설치돼 있는지 확인하세요.',expect:{type:'cmd',pattern:/^rpm\s+-qa\s*\|\s*grep\s+sap\w*$/},hint:'rpm -qa | grep sap',feedback:'saptune 과 sapconf 가 설치돼 있습니다.'},
    ],
    freeform:{description:'SAP 요건과 관련된 OS 한도·커널 파라미터를 점검하세요.\nulimit -n / -a, sysctl vm.max_map_count, sysctl kernel.sem, rpm -qa | grep sap',goalState:{},hint:'ulimit -n → ulimit -a → sysctl vm.max_map_count → sysctl kernel.sem → rpm -qa | grep sap'},
    explain:'SAP 커널과 HANA 는 많은 파일·공유 메모리·메모리 매핑을 쓰기 때문에 OS 기본값으로는 부족합니다. SLES 에서는 saptune(또는 sapconf)이 SAP Note 기준값을 적용합니다.\n값은 시스템 크기와 Note 개정에 따라 달라지므로, 여기 숫자를 외우기보다 "어디서 확인하고 무엇이 맞춰 주는지"를 익히는 것이 목적입니다.',
  },
  {
    id:'S004',title:'남은 공유 메모리 정리 (cleanipc)',category:'S. Host Agent/OS 점검',difficulty:'고급',tab:'ap',
    description:'인스턴스가 비정상 종료한 뒤 기동이 되지 않습니다. 남아 있는 IPC 자원을 확인하고 정리합니다.',
    initialState:{sapOn:false,dbOn:true,ipcLeft:true},
    steps:[
      {instruction:'① 인스턴스 프로세스가 정말 없는지 세어 보세요.',expect:{type:'cmd',pattern:/^ps\s+(-ef|aux)\s*\|\s*grep\s+-c\s+dw\.sap$/},hint:'ps -ef | grep -c dw.sap',feedback:'0 — 인스턴스는 정지 상태입니다.'},
      {instruction:'② 그런데 s4hadm 의 공유 메모리가 남아 있는지 확인하세요.',expect:{type:'cmd',pattern:/^ipcs\s+-m$/},hint:'ipcs -m',feedback:'s4hadm 소유 세그먼트가 nattch 0 으로 남아 있습니다 — 주인 없는 공유 메모리입니다.'},
      {instruction:'③ 인스턴스 00 이 남긴 IPC 자원 수를 확인하세요.',expect:{type:'cmd',pattern:/^cleanipc\s+00(\s+show)?$/},hint:'cleanipc 00 show',feedback:'IPC 자원이 남아 있습니다.'},
      {instruction:'④ 남은 IPC 자원을 제거하세요. (인스턴스가 정지 상태일 때만!)',expect:{type:'cmd',pattern:/^cleanipc\s+00\s+remove$/},hint:'cleanipc 00 remove',feedback:'제거되었습니다.'},
      {instruction:'⑤ 정리가 반영됐는지 확인됩니다.',expect:{type:'state',key:'ipcLeft',value:false},hint:'cleanipc 00 remove 가 성공하면 자동으로 넘어갑니다.',feedback:'남은 IPC 자원이 없습니다.'},
      {instruction:'⑥ 인스턴스를 기동하세요.',expect:{type:'cmd',pattern:/sapcontrol\s+-nr\s+00\s+-function\s+Start(Wait|System)?(\s|$)/i},hint:'sapcontrol -nr 00 -function Start',feedback:'기동 요청이 접수되었습니다.'},
      {instruction:'⑦ 기동이 끝날 때까지 기다리세요.',expect:{type:'state',key:'sapOn',value:true},hint:'잠시 후 자동으로 넘어갑니다.',feedback:'인스턴스가 기동되었습니다.'},
    ],
    freeform:{description:'인스턴스(D00)가 비정상 종료한 뒤 기동되지 않습니다.\nipcs -m 으로 남은 공유 메모리를 확인하고, cleanipc 로 정리한 뒤 인스턴스를 기동하세요.',goalState:{sapOn:true,ipcLeft:false},hint:'ipcs -m → cleanipc 00 show → cleanipc 00 remove → sapcontrol -nr 00 -function Start'},
    explain:'인스턴스가 정상 종료하면 공유 메모리·세마포어를 스스로 지우지만, 강제 종료(kill -9, 크래시)되면 남을 수 있고 다음 기동을 막습니다. SAP 인스턴스의 키는 10000 + 인스턴스번호×100 + 번호 규칙이라 ipcs 에서 구분할 수 있습니다.\ncleanipc 는 반드시 인스턴스가 완전히 정지한 뒤에만 씁니다 — 실행 중인 인스턴스에 쓰면 그 자리에서 죽습니다. 출력 형식은 시뮬레이터가 요약한 것입니다.',
  },
  {
    id:'S005',title:'네트워크 구성 점검 (ip · 라우팅 · 이름 해석)',category:'S. Host Agent/OS 점검',difficulty:'초급',tab:'ap',
    description:'서버의 IP·기본 경로·호스트 이름 해석을 확인하고 DB 서버까지의 연결을 시험합니다.',
    initialState:{sapOn:true,dbOn:true},
    steps:[
      {instruction:'① 이 서버의 IP 주소를 확인하세요.',expect:{type:'cmd',pattern:/^ip\s+(-4\s+)?a(ddr(ess)?)?$/},hint:'ip a',feedback:'eth0 에 10.10.1.51/24 가 할당돼 있습니다.'},
      {instruction:'② 기본 게이트웨이를 확인하세요.',expect:{type:'cmd',pattern:/^ip\s+r(oute)?$/},hint:'ip r',feedback:'default via 10.10.1.1 — 같은 대역(10.10.1.0/24)은 직접 통신합니다.'},
      {instruction:'③ DB 서버 이름이 어떤 IP 로 해석되는지 hosts 파일에서 찾으세요.',expect:{type:'cmd',pattern:/^grep\s+s4hdb01\s+\/etc\/hosts$/},hint:'grep s4hdb01 /etc/hosts',feedback:'s4hdb01 = 10.10.1.52 입니다.'},
      {instruction:'④ DB 서버까지 도달하는지 확인하세요.',expect:{type:'cmd',pattern:/^ping\s+(-c\s*\d+\s+)?s4hdb01(\.corp\.com)?$/},hint:'ping -c 3 s4hdb01',feedback:'응답이 옵니다 — 네트워크 도달성은 정상입니다.'},
      {instruction:'⑤ DB 의 SQL 포트가 열려 있는지 확인하세요.',expect:{type:'cmd',pattern:/^telnet\s+s4hdb01(\.corp\.com)?\s+30015$/},hint:'telnet s4hdb01 30015',feedback:'Connected — 포트까지 열려 있습니다.'},
    ],
    freeform:{description:'AP 서버의 네트워크 구성을 확인하고 DB 서버(s4hdb01)의 SQL 포트 30015 까지 연결되는지 점검하세요.',goalState:{},hint:'ip a → ip r → grep s4hdb01 /etc/hosts → ping -c 3 s4hdb01 → telnet s4hdb01 30015'},
    explain:'연결 문제는 아래 계층부터 확인합니다: 내 IP·경로(ip a, ip r) → 이름 해석(/etc/hosts, DNS) → 도달성(ping) → 포트(telnet). ping 이 돼도 포트가 닫혀 있으면 서비스는 안 되고, 반대로 ping 이 막혀 있어도 포트는 열려 있을 수 있습니다.\nSAP 은 호스트 이름으로 통신하므로 /etc/hosts 와 DNS 의 내용이 서버마다 일치하는지가 특히 중요합니다.',
  },
  /* ═══════════════════════════════════════════
     T. 커널 패치 — SAP 커널(ABAP) 패치 절차: 확인 → 풀기 → 정지 → 백업 → 교체 → 권한 → 기동 → 검증 (Note 19466)
  ═══════════════════════════════════════════ */
  {
    id:'T001',title:'커널 패치 레벨 확인',category:'T. 커널 패치',difficulty:'초급',tab:'ap',
    description:'패치 전에 지금 커널이 몇 번 패치인지, 내려받은 아카이브가 무엇인지 확인합니다.',
    initialState:{sapOn:true,dbOn:true},
    steps:[
      {instruction:'① 현재 커널의 릴리스와 패치 번호를 확인하세요.',expect:{type:'cmd',pattern:/^disp\+work\s+(-version|--version|-V)$/},hint:'disp+work -version',feedback:'kernel release 793, patch number 100 입니다.'},
      {instruction:'② 인스턴스가 쓰는 실행 파일별 버전을 조회하세요.',expect:{type:'cmd',pattern:/sapcontrol\s+-nr\s+00\s+-function\s+GetVersionInfo/i},hint:'sapcontrol -nr 00 -function GetVersionInfo',feedback:'disp+work·gwrd·icman(SAPEXE)과 R3trans·tp(SAPEXEDB) 모두 patch 100 입니다.'},
      {instruction:'③ 커널 디렉터리(중앙)로 이동하세요.',expect:{type:'cmd',pattern:/^(cdexe|cd\s+(\/usr\/sap\/S4H\/SYS\/exe\/(run|uc\/linuxx86_64)|\/sapmnt\/S4H\/exe\/uc\/linuxx86_64)\/?)$/},hint:'cdexe',feedback:'/usr/sap/S4H/SYS/exe/run — 실제 위치는 /sapmnt/S4H/exe/uc/linuxx86_64 (NFS) 입니다.'},
      {instruction:'④ 커널 매니페스트에서 패치 번호를 찾으세요.',expect:{type:'cmd',pattern:/^(cat|grep\s+.+)\s+\S*sapmanifest\.mf$/},hint:'grep patch sapmanifest.mf',feedback:'kernel patch number: 100 — 디렉터리에 들어 있는 커널의 레벨입니다.'},
      {instruction:'⑤ 내려받아 둔 패치 아카이브를 확인하세요.',expect:{type:'cmd',pattern:/^ls\s+(-\w+\s+)?\/sapmnt\/S4H\/kernel_patch\/?$/},hint:'ls -l /sapmnt/S4H/kernel_patch',feedback:'SAPEXE_200-…SAR(DB 독립)와 SAPEXEDB_200-…SAR(DB 의존) — 이름의 200 이 패치 레벨입니다.'},
      {instruction:'⑥ DB 의존 아카이브에 무엇이 들어 있는지 풀지 말고 목록만 보세요.',expect:{type:'cmd',pattern:/^SAPCAR\s+-t\w*f\w*\s+\S*SAPEXEDB_200-70007806\.SAR$/},hint:'SAPCAR -tvf /sapmnt/S4H/kernel_patch/SAPEXEDB_200-70007806.SAR',feedback:'R3trans, tp, dbhdbslib.so — DB 와 직접 통신하는 도구와 라이브러리입니다.'},
    ],
    freeform:{description:'현재 커널의 패치 레벨을 확인하고, /sapmnt/S4H/kernel_patch 의 아카이브가 어떤 레벨인지 살펴보세요.',goalState:{},hint:'disp+work -version → sapcontrol -nr 00 -function GetVersionInfo → cdexe → grep patch sapmanifest.mf → SAPCAR -tvf <SAR>'},
    explain:'커널은 두 아카이브로 나뉩니다 — SAPEXE.SAR(DB 와 무관한 실행 파일)와 SAPEXEDB.SAR(DB 종류별 파일). 커널을 온전히 바꾸려면 둘을 같은 레벨로 함께 적용해야 합니다(Note 19466).\n패치 레벨은 100·200·300 이 SP Stack Kernel, 그 사이 번호가 핫픽스입니다. 실행 파일은 중앙 디렉터리(DIR_CT_RUN)에 두고, 인스턴스는 기동할 때 자기 디렉터리(DIR_EXECUTABLE)로 복사한 사본으로 돕니다.',
  },
  {
    id:'T002',title:'커널 패치 적용 (patch 100 → 200)',category:'T. 커널 패치',difficulty:'고급',tab:'ap',
    description:'아카이브를 임시 디렉터리에 풀고, 시스템을 내린 뒤 커널 디렉터리를 백업·교체하고 다시 기동합니다.',
    initialState:{sapOn:true,dbOn:true},
    steps:[
      {instruction:'① 패치를 풀 임시 디렉터리를 만드세요.',expect:{type:'cmd',pattern:/^mkdir\s+(-p\s+)?\/tmp\/k200\/?$/},hint:'mkdir /tmp/k200',feedback:'/tmp/k200 을 만들었습니다.'},
      {instruction:'② DB 독립 아카이브(SAPEXE)를 임시 디렉터리에 푸세요.',expect:{type:'cmd',pattern:/^SAPCAR\s+-x\w*f\w*\s+\S*SAPEXE_200-70007807\.SAR\s+-R\s+\/tmp\/k200\/?$/},hint:'SAPCAR -xvf /sapmnt/S4H/kernel_patch/SAPEXE_200-70007807.SAR -R /tmp/k200',feedback:'disp+work 등 DB 독립 파일이 풀렸습니다.'},
      {instruction:'③ DB 의존 아카이브(SAPEXEDB)도 같은 곳에 푸세요.',expect:{type:'cmd',pattern:/^SAPCAR\s+-x\w*f\w*\s+\S*SAPEXEDB_200-70007806\.SAR\s+-R\s+\/tmp\/k200\/?$/},hint:'SAPCAR -xvf /sapmnt/S4H/kernel_patch/SAPEXEDB_200-70007806.SAR -R /tmp/k200',feedback:'R3trans·tp·dbhdbslib.so 가 풀렸습니다. 이제 커널 전체가 준비됐습니다.'},
      {instruction:'④ SAP 시스템 전체를 정지하세요.',expect:{type:'cmd',pattern:/sapcontrol\s+-nr\s+00\s+-function\s+StopSystem/i},hint:'sapcontrol -nr 00 -function StopSystem',feedback:'정지 요청이 접수되었습니다.'},
      {instruction:'⑤ 정지가 끝날 때까지 기다리세요.',expect:{type:'state',key:'sapOn',value:false},hint:'정지가 끝나면 자동으로 넘어갑니다.',feedback:'인스턴스가 정지했습니다.'},
      {instruction:'⑥ 인스턴스 서비스(sapstartsrv)도 내리세요.',expect:{type:'cmd',pattern:/sapcontrol\s+-nr\s+00\s+-function\s+StopService/i},hint:'sapcontrol -nr 00 -function StopService',feedback:'sapstartsrv 가 종료되었습니다.'},
      {instruction:'⑦ 지금의 커널 디렉터리를 통째로 백업하세요. (-p: 권한·시각 유지, -r: 디렉터리째)',expect:{type:'cmd',pattern:/^cp\s+-\w*[rRa]\w*\s+(\/usr\/sap\/S4H\/SYS\/exe\/(run|uc\/linuxx86_64)|\/sapmnt\/S4H\/exe\/uc\/linuxx86_64)\/?\s+\/sapmnt\/S4H\/exe\/uc\/linuxx86_64_bak\/?$/},hint:'cp -pr /usr/sap/S4H/SYS/exe/run /sapmnt/S4H/exe/uc/linuxx86_64_bak',feedback:'문제가 생기면 이 백업으로 되돌릴 수 있습니다.'},
      {instruction:'⑧ 풀어 둔 새 커널 파일을 커널 디렉터리로 복사하세요.',expect:{type:'cmd',pattern:/^cp\s+(-\w+\s+)?\/tmp\/k200\/\*\s+(\/usr\/sap\/S4H\/SYS\/exe\/(run|uc\/linuxx86_64)|\/sapmnt\/S4H\/exe\/uc\/linuxx86_64)\/?$/},hint:'cp -p /tmp/k200/* /usr/sap/S4H/SYS/exe/run',feedback:'중앙 커널 디렉터리가 patch 200 이 되었습니다.'},
      {instruction:'⑨ 권한 정리는 root 로 합니다. root 로 전환하세요.',expect:{type:'cmd',pattern:/^su\s+-\s+root$/},hint:'su - root',feedback:'root 로 전환되었습니다.'},
      {instruction:'⑩ 커널 디렉터리로 이동하세요.',expect:{type:'cmd',pattern:/^cd\s+(\/usr\/sap\/S4H\/SYS\/exe\/(run|uc\/linuxx86_64)|\/sapmnt\/S4H\/exe\/uc\/linuxx86_64)\/?$/},hint:'cd /usr/sap/S4H/SYS/exe/run',feedback:'커널 디렉터리입니다.'},
      {instruction:'⑪ saproot.sh 로 setuid 가 필요한 파일의 소유자·권한을 맞추세요.',expect:{type:'cmd',pattern:/^\.\/saproot\.sh\s+S4H$/},hint:'./saproot.sh S4H',feedback:'icmbnd·sapuxuserchk 가 root 소유 + s-bit 으로 바뀌었습니다.'},
      {instruction:'⑫ root 에서 빠져나오세요.',expect:{type:'cmd',pattern:/^(exit|su\s+-\s+s4hadm)$/},hint:'exit',feedback:'s4hadm 으로 돌아왔습니다.'},
      {instruction:'⑬ sapstartsrv 를 다시 띄우세요.',expect:{type:'cmd',pattern:/sapcontrol\s+-nr\s+00\s+-function\s+StartService\s+S4H/i},hint:'sapcontrol -nr 00 -function StartService S4H',feedback:'sapstartsrv 가 응답합니다.'},
      {instruction:'⑭ SAP 시스템 전체를 기동하세요.',expect:{type:'cmd',pattern:/sapcontrol\s+-nr\s+00\s+-function\s+StartSystem/i},hint:'sapcontrol -nr 00 -function StartSystem',feedback:'기동 요청이 접수되었습니다. 기동 때 sapcpe 가 새 커널을 인스턴스 디렉터리로 복사합니다.'},
      {instruction:'⑮ 기동이 끝날 때까지 기다리세요.',expect:{type:'state',key:'sapOn',value:true},hint:'기동이 끝나면 자동으로 넘어갑니다.',feedback:'인스턴스가 기동했습니다.'},
      {instruction:'⑯ 새 패치 레벨로 올라갔는지 확인하세요.',expect:{type:'cmd',pattern:/^disp\+work\s+(-version|--version|-V)$/},hint:'disp+work -version',feedback:'patch number 200 — 패치가 적용되었습니다.'},
    ],
    freeform:{description:'/sapmnt/S4H/kernel_patch 의 SAPEXE·SAPEXEDB(patch 200)를 적용하세요.\n백업을 남기고, saproot.sh 를 실행하고, 기동 후 인스턴스가 patch 200 으로 도는 것이 목표입니다.',goalState:{'kernel.inst':200,'kernel.instDb':200,'kernel.root':true,sapOn:true},hint:'SAPCAR -xvf 두 아카이브 → StopSystem · StopService → cp -pr 로 백업 → 새 파일 복사 → root 로 ./saproot.sh S4H → StartService S4H · StartSystem → disp+work -version'},
    explain:'절차(Note 19466): 패치를 임시 디렉터리에 푼다 → SAP 시스템과 sapstartsrv 를 내린다 → 커널 디렉터리를 백업한다 → 새 파일을 커널 디렉터리에 넣는다 → 기동한다. 기동할 때 sapcpe 가 중앙 디렉터리에서 인스턴스 디렉터리로 복사합니다(프로파일의 Execute_00 줄).\n그래서 파일을 넣은 직후에는 중앙 디렉터리만 patch 200 이고, 재기동해야 인스턴스가 새 커널로 돕니다. DB 는 내릴 필요가 없습니다.\nsaproot.sh 를 빠뜨리면 어떻게 되는지는 T005 에서 다룹니다.',
  },
  {
    id:'T003',title:'한쪽만 적용된 커널 바로잡기',category:'T. 커널 패치',difficulty:'중급',tab:'ap',
    description:'SAPEXE 만 적용하고 SAPEXEDB 를 빠뜨린 상태입니다. 버전 정보에서 불일치를 찾아 바로잡습니다.',
    initialState:{sapOn:true,dbOn:true,kernel:{central:{exe:200,db:100},inst:{exe:200,db:100},root:true,sux:true}},
    steps:[
      {instruction:'① 실행 파일별 버전을 조회해 레벨이 다른 파일을 찾으세요.',expect:{type:'cmd',pattern:/sapcontrol\s+-nr\s+00\s+-function\s+GetVersionInfo/i},hint:'sapcontrol -nr 00 -function GetVersionInfo',feedback:'disp+work 는 patch 200 인데 R3trans·tp 는 patch 100 — DB 의존 부분(SAPEXEDB)이 빠졌습니다.'},
      {instruction:'② 빠진 DB 의존 아카이브를 커널 디렉터리에 푸세요.',expect:{type:'cmd',pattern:/^SAPCAR\s+-x\w*f\w*\s+\S*SAPEXEDB_200-70007806\.SAR\s+-R\s+(\/usr\/sap\/S4H\/SYS\/exe\/(run|uc\/linuxx86_64)|\/sapmnt\/S4H\/exe\/uc\/linuxx86_64)\/?$/},hint:'SAPCAR -xvf /sapmnt/S4H/kernel_patch/SAPEXEDB_200-70007806.SAR -R /usr/sap/S4H/SYS/exe/run',feedback:'중앙 디렉터리는 맞춰졌습니다. 실행 중인 인스턴스는 아직 옛 사본을 쓰고 있습니다.'},
      {instruction:'③ 인스턴스를 정지하세요.',expect:{type:'cmd',pattern:/sapcontrol\s+-nr\s+00\s+-function\s+Stop$/i},hint:'sapcontrol -nr 00 -function Stop',feedback:'정지 요청이 접수되었습니다.'},
      {instruction:'④ 정지가 끝날 때까지 기다리세요.',expect:{type:'state',key:'sapOn',value:false},hint:'정지가 끝나면 자동으로 넘어갑니다.',feedback:'인스턴스가 정지했습니다.'},
      {instruction:'⑤ 인스턴스를 기동하세요. (sapcpe 가 새 파일을 복사합니다)',expect:{type:'cmd',pattern:/sapcontrol\s+-nr\s+00\s+-function\s+Start$/i},hint:'sapcontrol -nr 00 -function Start',feedback:'기동 요청이 접수되었습니다.'},
      {instruction:'⑥ 기동이 끝날 때까지 기다리세요.',expect:{type:'state',key:'sapOn',value:true},hint:'기동이 끝나면 자동으로 넘어갑니다.',feedback:'인스턴스가 기동했습니다.'},
      {instruction:'⑦ 모든 파일이 같은 레벨인지 다시 확인하세요.',expect:{type:'cmd',pattern:/sapcontrol\s+-nr\s+00\s+-function\s+GetVersionInfo/i},hint:'sapcontrol -nr 00 -function GetVersionInfo',feedback:'R3trans·tp 도 patch 200 — 커널이 일관된 상태가 되었습니다.'},
    ],
    freeform:{description:'커널이 한쪽(SAPEXE)만 patch 200 입니다. 빠진 SAPEXEDB 를 적용하고 재기동해 모든 실행 파일을 같은 레벨로 맞추세요.',goalState:{'kernel.consistent':true,'kernel.instDb':200,sapOn:true},hint:'GetVersionInfo 로 확인 → SAPCAR -xvf SAPEXEDB…SAR -R /usr/sap/S4H/SYS/exe/run → Stop → Start → GetVersionInfo'},
    explain:'SAPEXE 와 SAPEXEDB 는 한 벌입니다. 다운로드 화면에서도 "#DATABASE INDEPENDENT" 와 DB 별 디렉터리에 따로 있어 한쪽을 빠뜨리기 쉽습니다(Note 19466: 두 디렉터리 모두에서 받아야 커널 전체가 갱신된다).\n중앙 디렉터리는 시스템이 돌고 있어도 바꿀 수 있습니다 — 실행 중인 프로세스는 인스턴스 디렉터리의 사본을 쓰기 때문입니다. 대신 재기동 전에는 다른 애플리케이션 서버를 새로 띄우면 안 됩니다(Note 2350788).',
  },
  {
    id:'T004',title:'실패한 커널 패치 롤백',category:'T. 커널 패치',difficulty:'고급',tab:'ap',
    description:'압축 해제가 중간에 끊겨 커널 디렉터리가 깨졌고 인스턴스가 뜨지 않습니다. 백업으로 되돌립니다.',
    initialState:{sapOn:false,dbOn:true,kernel:{backup:true,central:{exe:'partial',db:100},root:false}},
    steps:[
      {instruction:'① 인스턴스를 기동해 보세요. (실패할 것입니다)',expect:{type:'cmd',pattern:/sapcontrol\s+-nr\s+00\s+-function\s+Start$/i},hint:'sapcontrol -nr 00 -function Start',feedback:'기동 실패 — 커널 실행 파일이 온전하지 않습니다.'},
      {instruction:'② 패치 전에 남겨 둔 백업이 있는지 확인하세요.',expect:{type:'cmd',pattern:/^ls\s+(-\w+\s+)?\/sapmnt\/S4H\/exe\/uc\/?$/},hint:'ls /sapmnt/S4H/exe/uc',feedback:'linuxx86_64_bak — 패치 전 커널의 백업입니다.'},
      {instruction:'③ 깨진 커널 디렉터리의 내용을 비우세요.',expect:{type:'cmd',pattern:/^rm\s+-\w*r\w*\s+(\/usr\/sap\/S4H\/SYS\/exe\/(run|uc\/linuxx86_64)|\/sapmnt\/S4H\/exe\/uc\/linuxx86_64)\/\*$/},hint:'rm -rf /usr/sap/S4H/SYS/exe/run/*',feedback:'커널 디렉터리를 비웠습니다.'},
      {instruction:'④ 백업의 파일을 커널 디렉터리로 되돌리세요.',expect:{type:'cmd',pattern:/^cp\s+(-\w+\s+)?\/sapmnt\/S4H\/exe\/uc\/linuxx86_64_bak\/\*\s+(\/usr\/sap\/S4H\/SYS\/exe\/(run|uc\/linuxx86_64)|\/sapmnt\/S4H\/exe\/uc\/linuxx86_64)\/?$/},hint:'cp -p /sapmnt/S4H/exe/uc/linuxx86_64_bak/* /usr/sap/S4H/SYS/exe/run',feedback:'패치 전 커널(patch 100)로 되돌렸습니다.'},
      {instruction:'⑤ 커널 파일을 바꿨으니 권한을 다시 맞춥니다. root 로 전환하세요.',expect:{type:'cmd',pattern:/^su\s+-\s+root$/},hint:'su - root',feedback:'root 로 전환되었습니다.'},
      {instruction:'⑥ 커널 디렉터리로 이동하세요.',expect:{type:'cmd',pattern:/^cd\s+(\/usr\/sap\/S4H\/SYS\/exe\/(run|uc\/linuxx86_64)|\/sapmnt\/S4H\/exe\/uc\/linuxx86_64)\/?$/},hint:'cd /usr/sap/S4H/SYS/exe/run',feedback:'커널 디렉터리입니다.'},
      {instruction:'⑦ saproot.sh 를 실행하세요.',expect:{type:'cmd',pattern:/^\.\/saproot\.sh\s+S4H$/},hint:'./saproot.sh S4H',feedback:'소유자·권한을 다시 맞췄습니다.'},
      {instruction:'⑧ root 에서 빠져나오세요.',expect:{type:'cmd',pattern:/^(exit|su\s+-\s+s4hadm)$/},hint:'exit',feedback:'s4hadm 으로 돌아왔습니다.'},
      {instruction:'⑨ 인스턴스를 다시 기동하세요.',expect:{type:'cmd',pattern:/sapcontrol\s+-nr\s+00\s+-function\s+Start$/i},hint:'sapcontrol -nr 00 -function Start',feedback:'기동 요청이 접수되었습니다.'},
      {instruction:'⑩ 기동이 끝날 때까지 기다리세요.',expect:{type:'state',key:'sapOn',value:true},hint:'기동이 끝나면 자동으로 넘어갑니다.',feedback:'인스턴스가 기동했습니다.'},
      {instruction:'⑪ 어느 패치 레벨로 돌아왔는지 확인하세요.',expect:{type:'cmd',pattern:/^disp\+work\s+(-version|--version|-V)$/},hint:'disp+work -version',feedback:'patch number 100 — 패치 전 상태로 복구되었습니다.'},
    ],
    freeform:{description:'커널 디렉터리가 깨져 D00 이 기동하지 않습니다. /sapmnt/S4H/exe/uc/linuxx86_64_bak 백업으로 되돌리고 인스턴스를 기동하세요.',goalState:{sapOn:true,'kernel.inst':100,'kernel.instDb':100},hint:'rm -rf /usr/sap/S4H/SYS/exe/run/* → cp -p …/linuxx86_64_bak/* /usr/sap/S4H/SYS/exe/run → root 로 ./saproot.sh S4H → sapcontrol -nr 00 -function Start'},
    explain:'백업이 없으면 롤백도 없습니다. 그래서 절차에 "커널 디렉터리 백업"이 들어 있습니다(Note 19466: 새 패치에 문제가 생기면 언제든 옛 커널로 돌아갈 수 있도록).\n되돌릴 때도 순서는 같습니다 — 커널 디렉터리를 바꾼다 → 권한을 맞춘다 → 기동한다. 기동할 때 sapcpe 가 인스턴스 디렉터리를 다시 맞춥니다.\n(시뮬레이터: "압축 해제가 끊긴 커널"의 증상은 교육용으로 구성한 것입니다.)',
  },
  {
    id:'T005',title:'saproot.sh 를 빠뜨린 패치 — sapuxuserchk 권한 복구',category:'T. 커널 패치',difficulty:'중급',tab:'ap',
    description:'커널 디렉터리에 saproot.sh 를 실행하지 않고 기동해, 인스턴스의 sapuxuserchk 가 root 소유·s-bit 을 잃었습니다.',
    initialState:{sapOn:true,dbOn:true,kernel:{central:{exe:200,db:200},inst:{exe:200,db:200},root:false,sux:false}},
    steps:[
      {instruction:'① 인스턴스 디렉터리의 sapuxuserchk 권한을 확인하세요.',expect:{type:'cmd',pattern:/^ls\s+-\w*l\w*\s+\/usr\/sap\/S4H\/D00\/exe\/sapuxuserchk$/},hint:'ls -l /usr/sap/S4H/D00/exe/sapuxuserchk',feedback:'-rwxr-xr-x s4hadm sapsys — root 소유도 s-bit 도 아닙니다.'},
      {instruction:'② root 로 전환하세요.',expect:{type:'cmd',pattern:/^su\s+-\s+root$/},hint:'su - root',feedback:'root 로 전환되었습니다.'},
      {instruction:'③ 인스턴스의 실행 파일 디렉터리로 이동하세요.',expect:{type:'cmd',pattern:/^cd\s+\/usr\/sap\/S4H\/D00\/exe\/?$/},hint:'cd /usr/sap/S4H/D00/exe',feedback:'D00 의 exe 디렉터리입니다.'},
      {instruction:'④ 소유자를 root, 그룹을 sapsys 로 바꾸세요.',expect:{type:'cmd',pattern:/^chown\s+root:sapsys\s+sapuxuserchk$/},hint:'chown root:sapsys sapuxuserchk',feedback:'소유자가 root 가 되었습니다.'},
      {instruction:'⑤ s-bit 을 켜고 그 밖의 사용자 권한을 없애세요.',expect:{type:'cmd',pattern:/^chmod\s+(u\+s,o-rwx|4750)\s+sapuxuserchk$/},hint:'chmod u+s,o-rwx sapuxuserchk',feedback:'s-bit 이 설정되었습니다.'},
      {instruction:'⑥ 권한이 바뀌었는지 확인하세요.',expect:{type:'cmd',pattern:/^ls\s+-\w*l\w*\s+(\/usr\/sap\/S4H\/D00\/exe\/)?sapuxuserchk$/},hint:'ls -l sapuxuserchk',feedback:'-rwsr-x--- root sapsys — 정상입니다.'},
      {instruction:'⑦ 원인도 없앱니다. 커널 디렉터리(중앙)로 이동하세요.',expect:{type:'cmd',pattern:/^cd\s+(\/usr\/sap\/S4H\/SYS\/exe\/(run|uc\/linuxx86_64)|\/sapmnt\/S4H\/exe\/uc\/linuxx86_64)\/?$/},hint:'cd /usr/sap/S4H/SYS/exe/run',feedback:'커널 디렉터리입니다.'},
      {instruction:'⑧ 빠뜨렸던 saproot.sh 를 실행하세요.',expect:{type:'cmd',pattern:/^\.\/saproot\.sh\s+S4H$/},hint:'./saproot.sh S4H',feedback:'중앙 디렉터리의 파일도 root 소유 + s-bit 이 되었습니다. 다음 기동 때 sapcpe 가 덮어쓰지 않습니다.'},
      {instruction:'⑨ root 에서 빠져나오세요.',expect:{type:'cmd',pattern:/^(exit|su\s+-\s+s4hadm)$/},hint:'exit',feedback:'s4hadm 으로 돌아왔습니다.'},
    ],
    freeform:{description:'/usr/sap/S4H/D00/exe/sapuxuserchk 가 s4hadm 소유에 s-bit 이 없습니다. root 소유 + s-bit(-rwsr-x---)으로 되돌리고,\n커널 디렉터리에도 saproot.sh 를 실행해 다시 덮어써지지 않게 하세요.',goalState:{'kernel.sux':true,'kernel.root':true},hint:'su - root → cd /usr/sap/S4H/D00/exe → chown root:sapsys sapuxuserchk → chmod u+s,o-rwx sapuxuserchk → cd /usr/sap/S4H/SYS/exe/run → ./saproot.sh S4H'},
    explain:'sapuxuserchk 는 sapstartsrv 가 OS 사용자·비밀번호를 검사할 때 쓰는 도구라 root 소유 + s-bit 이어야 합니다. SAPEXE 전체를 교체하는 커널 패치에서는 sapcpe 가 새 sapuxuserchk 로 덮어쓰면서 이 설정이 사라질 수 있고, sapcpe 는 s-bit 을 스스로 설정하지 못합니다(Note 927637). 조치가 위의 chown root:sapsys → chmod u+s,o-rwx 입니다.\n그대로 두면 사용자·비밀번호 인증이 필요한 sapcontrol 호출이 "Invalid Credentials" 로 실패합니다.\n커널 디렉터리에 saproot.sh 를 적용해 두면 원본이 root 소유가 되어 sapcpe 가 그 파일을 건너뜁니다(work/sapcpe.log 의 WARNING — KBA 3844459). (시뮬레이터: 두 문서를 이어 붙여 구성한 동작입니다.)',
  },
];

/* ───────────────────────────────────────────
   카테고리 공통 완료 해설 — 퀴즈에 고유 explain 이 없을 때 표시 (QuizEngine._complete → quizExplain)
─────────────────────────────────────────── */
const QUIZ_CAT_EXPLAIN={
  'A. SAP 기동/정지':'기동은 DB → (A)SCS → 애플리케이션 서버, 정지는 그 반대 순서입니다. Work Process 는 기동할 때 DB 에 접속하므로 DB 가 먼저 떠 있어야 합니다.\nstartsap/stopsap 은 deprecated 이고 sapcontrol(sapstartsrv 웹서비스 호출)이 표준입니다.',
  'B. 프로세스 모니터링':'GetProcessList 는 인스턴스를 구성하는 프로세스 단위 상태, ABAPGetWPTable/dpmon 은 Work Process 단위 상태를 봅니다.\nOS 의 ps 에는 disp+work 가 dw.sap<SID>_<인스턴스> 라는 이름으로 보인다는 점을 기억하세요.',
  'C. 파일/로그 분석':'장애 분석은 work 디렉터리의 dev_* 트레이스(dev_disp·dev_w<n>·dev_ms)와 /var/log/messages 에서 시작합니다.\n파일 전체를 열기보다 grep·tail 로 시각과 키워드(ERROR, 신호 번호)를 좁혀 가는 습관이 중요합니다.',
  'D. 프로파일 파라미터':'파라미터 값은 DEFAULT.PFL(시스템 공통) → 인스턴스 프로파일 순으로 덮어씁니다. 파일에 적힌 값과 실행 중인 값이 다를 수 있으므로\nsappfpar(파일 기준)와 sapcontrol ParameterValue(실행 중 값)를 구분해서 확인합니다.',
  'E. 네트워크/포트':'SAP 포트는 인스턴스 번호로 정해집니다 — 디스패처 32<NR>, 게이트웨이 33<NR>, 메시지 서버 36<NR>, sapstartsrv 5<NR>13, HANA SQL 3<NR>13/15.\n"접속이 안 된다"는 신고는 이름 해석(nslookup) → 도달성(ping) → 포트(telnet/netstat) 순으로 좁힙니다.',
  'F. HANA DB 관리':'HANA 상태는 OS 에서 HDB info / sapcontrol 로, 내부 상태는 hdbsql 로 M_* 모니터링 뷰를 조회해 확인합니다.\nMDC(테넌트) 구조에서는 SYSTEMDB 와 테넌트 DB 가 별도 서비스·포트를 가진다는 점에 유의하세요.',
  'G. HANA 백업':'백업은 "성공했다"가 아니라 "복구할 수 있다"가 기준입니다. M_BACKUP_CATALOG 로 최근 성공 백업과 로그 백업 연속성을 확인하고,\nhdbbackupdiag/hdbbackupcheck 로 카탈로그와 파일 무결성을 점검합니다.',
  'H. 디스크/스토리지':'df 는 파일시스템 단위, du 는 디렉터리 단위 사용량입니다. /usr/sap·/sapmnt·/hana/data·/hana/log 가 가득 차면 인스턴스가 멈추므로\n임계치(보통 80~90%) 이전에 원인 디렉터리를 du 로 찾아 정리합니다.',
  'I. 메모리/성능':'free 의 available 과 swap 사용량, vmstat 의 si/so(스왑 인/아웃), top 의 상위 프로세스를 함께 봅니다.\nHANA 서버는 메모리 대부분을 쓰는 것이 정상이므로 "used 가 높다"만으로 장애로 판단하지 않습니다.',
  'J. 긴급대응 - 디스크풀':'디스크 풀은 원인 파일시스템 확인(df) → 큰 디렉터리 추적(du) → 지워도 되는 대상 판단(오래된 트레이스·코어·백업) 순서로 대응합니다.\n운영 중인 데이터/로그 볼륨 파일을 OS 에서 직접 지우면 안 됩니다.',
  'K. 긴급대응 - 메모리':'메모리 부족은 어떤 프로세스가 쓰는지(top) → 스왑이 실제로 도는지(vmstat si/so) → SAP/HANA 내부 한도 설정 순으로 봅니다.\n스왑이 지속적으로 발생하면 응답 시간이 급격히 나빠집니다.',
  'L. 보안/감사':'보안 감사 로그와 OS 사용자·권한은 "누가, 언제, 무엇을" 했는지 추적하는 근거입니다. <sid>adm 과 sapsys 그룹, 프로파일·키 파일의 권한을 주기적으로 점검합니다.',
  'M. 서비스 관리':'systemd 는 sapstartsrv(SAP Start Service)와 SAP Host Agent 같은 "서비스"를 관리하고, SAP 인스턴스 자체의 기동/정지는 sapcontrol 로 합니다.\n두 계층을 구분하면 "서비스는 active 인데 인스턴스는 내려가 있다" 같은 상황을 이해할 수 있습니다.',
  'N. 환경 설정':'<sid>adm 의 환경변수(SAPSYSTEMNAME, DIR_*, PATH)는 로그인 스크립트가 설정합니다. su 뒤에 - 를 붙여야 로그인 셸로 전환되어 이 환경이 적용됩니다.',
  'O. 시스템 정보':'커널 릴리스·패치 레벨(disp+work -version), OS 버전(uname), 호스트 정보는 SAP 지원 요청이나 Note 적용 가능 여부 판단에 가장 먼저 필요한 정보입니다.',
  'P. 종합 시나리오':'실무 점검은 한 명령으로 끝나지 않습니다. 인스턴스 상태 → 프로세스 → 로그 → OS 자원 → DB 순으로 범위를 넓혀 가며, 정상일 때의 모습을 알고 있어야 이상을 알아볼 수 있습니다.',
  'Q. HA 이중화':'HANA System Replication 에서 Secondary 는 로그를 받아 재생만 하며(읽기 허용 구성이 아니면) SQL 접속을 받지 않습니다.\n장애 시 Secondary 에서 테이크오버하고, 복구된 옛 Primary 는 sr_register 로 Secondary 로 다시 등록합니다.',
  'S. Host Agent/OS 점검':'SAP 은 OS 위에서 돌아가므로 Host Agent·파일시스템·커널 파라미터·네트워크 같은 기반이 어긋나면 SAP 쪽 증상으로 나타납니다. 평소의 정상값을 알아 두는 것이 점검의 시작입니다.',
  'T. 커널 패치':'커널 패치는 확인 → 풀기 → 정지 → 백업 → 교체 → 권한 → 기동 → 검증 순서입니다(Note 19466). SAPEXE 와 SAPEXEDB 를 같은 레벨로 함께 적용하고, 백업을 남겨 언제든 되돌릴 수 있게 합니다.',
  'R. 장애 대응':'장애 대응은 증상 확인 → 범위 좁히기(SAP 인가, DB 인가, OS 인가) → 원인 제거 → 복구 확인 순서로 진행합니다. 트레이스에서 시각과 프로세스 번호를 맞춰 보는 것이 핵심입니다.',
};
