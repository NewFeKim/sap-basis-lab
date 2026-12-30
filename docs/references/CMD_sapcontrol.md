# sapcontrol / startsap / stopsap

## 기준 환경
SLES 15 SP4 / SAP S/4HANA 2023 / Kernel 793

## GetProcessList 실제 출력 (공식 문서 확인)

```
GetProcessList
OK
name, description, dispstatus, textstatus, starttime, elapsedtime, pid
disp+work, Dispatcher, GREEN, Running, 2015 03 23 23:51:35, 263:27:26, 25549
igswd_mt, IGS Watchdog, GREEN, Running, 2015 03 23 23:51:35, 263:27:26, 25550
gwrd, Gateway, GREEN, Running, 2015 03 23 23:51:36, 263:27:25, 25590
icman, ICM, GREEN, Running, 2015 03 23 23:51:36, 263:27:25, 25591
```

**⚠️ 차이점**: starttime 형식이 `YYYY MM DD HH:MM:SS` (공백 구분)  
현재 구현: `2026/04/23 06:20:11` (슬래시 구분) → **수정 필요**

## GetSystemInstanceList 실제 출력 (공식 문서 확인)

```
GetSystemInstanceList
OK
hostname, instanceNr, httpPort, httpsPort, startPriority, features, dispstatus
testserver001, 0, 50013, 50014, 3, ABAP|GATEWAY|ICMAN|IGS, GREEN
testserver001, 1, 50113, 50114, 1, MESSAGESERVER|ENQUE, GREEN
```

**⚠️ 차이점**: features 값이 파이프(`|`)로 연결  
현재 구현: `MESSAGESERVER|ENQUE` (일치) / `ABAP` 단독 → **`ABAP|GATEWAY|ICMAN|IGS`로 수정 필요**

## ABAPGetWPTable 실제 출력 (공식 문서 확인)

```
ABAPGetWPTable
OK
No, Typ, Pid, Status, Reason, Start, Err, Sem, Cpu, Time, Program, Client, User, Action, Table
 0, DIA, 28473, Wait,   ,    ,   , , 0.02, 1:25,          , 000,       ,
 1, DIA, 28474, Wait,   ,    ,   , , 0.12, 2:41, SAPMV45A , 100, TESTUSER,
```

**✅ 현재 구현과 일치**

## startsap 실제 출력 순서 (커뮤니티 확인)

```
Starting SAP System S4H ...
Checking smda97 (SAP Start Dialog) ... not running
Starting instance ASCS01
  Message Server .... ok
  Enqueue Server .... ok
Starting instance D00
  Dispatcher     .... ok
  ICM            .... ok
  Work Processes .... ok
SAP System S4H started.
```

**✅ 현재 구현과 대체로 일치** (smda97 체크 라인 없음 — 무시 가능)

## stopsap 실제 출력 순서

```
Stopping SAP System S4H ...
Stopping instance D00 ...
  Stopping Work Processes .... stopped
  Stopping ICM            .... stopped
  Stopping Dispatcher     .... stopped
Stopping instance ASCS01 ...
  Stopping Enqueue Server .... stopped
  Stopping Message Server .... stopped
SAP System S4H stopped.
```

**✅ 현재 구현과 일치 (역순 정지 순서 정확)**

## 출처
- https://buddysap.com/list-sapcontrol-command-startsystem-stopsystem-getprocesslist/
- https://sapbasissolutions.wordpress.com/2018/05/01/sapcontrols-instance-management-commands/
- https://help.sap.com/docs/SLTOOLSET/4fbd902c7c76410bb82c6311dd4dc94b/0a2f54809e064ee68b02fb9fb392bafd.html
- https://community.sap.com/t5/technology-blog-posts-by-sap/useful-sapcontrol-command-to-check-status-of-application-server/ba-p/13237593

---

## 추가 검수 (2026-12-31) — 정지 상태 / 접속 거부 / 프로세스명

> 1차: SAP KBA 공개 프리뷰(Symptom 부) 기준. 2차(같은 날): aside 로 SAP for Me 에 로그인된 상태에서 KBA·Note **본문**으로 재검수.

### 인스턴스 정지 시 GetProcessList — 접속 거부가 아니라 GRAY/Stopped
sapstartsrv 는 인스턴스가 내려가도 계속 응답한다. 정지된 프로세스는 `starttime`·`elapsedtime` 이 비고 pid 만 남는다.

```
GetProcessList
OK
name, description, dispstatus, textstatus, starttime, elapsedtime, pid
disp+work, Dispatcher, GRAY, Stopped, , , <pid>
igswd_mt, IGS Watchdog, GRAY, Stopped, , , <pid>
gwrd, Gateway, GRAY, Stopped, , , <pid>
icman, ICM, GRAY, Stopped, , , <pid>
```
- 메시지 서버 행: `msg_server, MessageServer, GRAY, Stopped, , , <pid>` — 이때 sapcontrol ReturnCode 는 4
- 출처: KBA 3800178 (Application Server went to Gray status), KBA 1984140, KBA 1936475

**✅ 반영: `sapcontrol -function GetProcessList` 정지 분기 (AP / ASCS01)**

### NIECONN_REFUSED 는 sapstartsrv 에 접속하지 못할 때
`FAIL: NIECONN_REFUSED (Connection refused), NiRawConnect failed in plugin_fopen()` — 포트 5<NR>13 이 LISTEN 중이 아닐 때.
- 출처: KBA 1916333, KBA 3028932, KBA 2738531

**✅ 반영: 호스트에 없는 `-nr` 지정 시 접속 거부 / `netstat` 에 sapstartsrv 5<NR>13 상시 표시**

### OS 프로세스명 — sapstart 가 붙이는 이름
`ps` 에는 disp+work 가 아니라 `dw.sap<SID>_<INSTANCE> pf=/usr/sap/<SID>/SYS/profile/<SID>_<INSTANCE>_<host>` 로 보인다.
접두어: `dw`=Dispatcher(disp+work), `ms`=Message Server, `en`=Enqueue Server, `ig`=IGS.
- 출처: KBA 2525902 (Failed to Start Local Command)

**✅ 반영: `ps` (dw.sap… / ms.sap… / ig.sap…), `netstat`·`lsof`·`top` 프로그램명, Q009 (`grep dw`)**
**✅ ENSA2 엔큐 서버 `enq.sap<SID>_<INST>`** — ASCS 프로파일이 `_ENQ = enq.sap$(SAPSYSTEMNAME)_$(INSTANCE_NAME)` 로
`enq_server` 를 링크해 `$(_ENQ) pf=$(_PF)` 로 실행 (Note 2501860, KBA 3326532, KBA 3398189). ENSA1 은 `_EN = en.sap…`(enserver),
Enqueue Replicator 2 는 `_ENQR = enqr.sap…`(enq_replicator). `ps` 한 줄 자체를 인용한 Note 는 찾지 못했다(프로파일 정의에서 도출).
- GetProcessList 표기: `enq_server, Enqueue Server 2, …` (KBA 3722491, 3322843) / `enq_replicator, Enqueue Replicator 2, …` (KBA 3196926)
- HANA 데몬 `hdb.sap<SID>_HDB<NR>` → `CMD_HDB.md` 참조 (KBA 2095794)

### dispstatus 값 — GRAY / GREEN / YELLOW / RED 4종 (재검수 완료)
- 값 집합: `SAPControl-GRAY, SAPControl-GREEN, SAPControl-RED, SAPControl-YELLOW` (KBA 3601681). **RED 는 유효한 값이다.**
- GetProcessList 의 RED: HANA 서비스가 기동에 실패했을 때 `…, RED, Stopped, , , -1` (KBA 2649558, 3860510, 2686437).
  GetSystemInstanceList 에도 `…, HDB, RED` 가 나온다 (KBA 2261671).
- 정지된 NetWeaver 프로세스는 RED 가 아니라 GRAY: `disp+work, Dispatcher, GRAY, Stopped, , , <pid>` (KBA 2535340, 1984140).
  ABAP/Java 프로세스에 RED 가 찍힌 예는 찾지 못했다.
- YELLOW textstatus 예: `Running but not connected to Message Server`(KBA 3303514), `Running but Dialog Queue info unavailable`(KBA 2237021),
  `Running but not responding`(KBA 2513365), `Running but status info unavailable`(KBA 2431472), HANA `Initializing`/`Scheduled`(KBA 3860510).
- KBA 3303514·2237021 은 YELLOW 만 다루며 RED 를 부정하지 않는다 → 이전 세션의 "RED 는 비표준" 서술은 **오류**. 정정함.
- **시뮬레이터**: AP 인스턴스의 정지=GRAY, 비정상=YELLOW 는 근거와 일치해 유지. HANA 서비스 기동 실패(RED) 시나리오는 미구현.

### disp+work 의 textstatus (KBA 본문 기준)
| dispstatus | textstatus | 근거 |
|---|---|---|
| GREEN | `Running, Message Server connection ok, Dialog Queue time: 0.00 sec` | KBA 3468158, 2265399, 3780693 |
| GREEN | `Running` (단독) | KBA 1653278, 2631116 |
| YELLOW | `Running but Dialog Queue info unavailable` | KBA 2237021 |
| YELLOW | `Running but not connected to Message Server` | KBA 3303514 |
| YELLOW | `Running but bad dialog queue time: <n> sec` | KBA 2791392 |
| YELLOW | `Request handling without progress` | KBA 2610358, 2738625 |
| YELLOW | `Server in state STARTING` | KBA 3280937, 3509622 |
| YELLOW | `DB connect without progress [<n> WPs/W<no> = <n>sec] <시각>` | KBA 3415975 (커널 796+), 3435211 |
| GRAY | `Stopped` | KBA 3800178, 2535340 |

- KBA 3415975: 디스패처가 보고하는 상태는 GREEN / YELLOW / GRAY 3종 (RED 는 HANA 서비스 쪽 — 위 항목).
- `Waiting for DB`, `Running but Dialog Queue standstill` 은 어떤 Note 에도 GetProcessList 출력으로 나오지 않는다.
- **✅ 반영**: 정상 시 `Running, Message Server connection ok, Dialog Queue time: 0.00 sec`,
  DB 정지 시 YELLOW `DB connect without progress […]` (이전의 `Waiting for DB` 는 근거 없는 문구라 교체).
- **⬜** `DB connect without progress` 의 `<reason> [details] <time>` 서식은 커널 796+ 기준 — 기준 커널 793 에서의 정확한 문구는 미확인.

### Start 계열 함수의 콘솔 출력
- `sapcontrol -function Start`: 타임스탬프 줄 → `Start` → `OK` 만 출력하고 즉시 반환 (KBA 3770726, 2192740). 타임아웃 시 `StartWait` / `FAIL: Timeout` (KBA 3235561).
- 시뮬레이터가 그 뒤에 덧붙이는 `Dispatcher .... started` 류의 진행 줄은 학습용 표시(실제 출력 아님).
- `startsap` 의 DB 확인 단계: `Checking <SID> Database` → `Database is running` (Note 1762827) / `Database is not available via R3trans` (KBA 1902347, 2274077).
  **⬜ 미반영** — 시뮬레이터의 startsap 은 이 줄 없이 WP 기동 단계에서 실패를 표시한다.

---

## 3차 검수 (2026-12-31) — 기동/정지 반환, 종료 코드, 나머지 함수 형식

> aside 로 SAP for Me 에 로그인된 상태에서 Note/KBA 본문 확인.

### Start / Stop 은 'OK' 만 돌려준다
`sapcontrol -function Start` 의 출력은 타임스탬프 → `Start` → `OK` 세 줄이고 즉시 반환한다 (KBA 3770726, 2192740). 실제 기동은 비동기.
`StartWait <timeout> <delay>` 는 끝까지 기다린 뒤 `OK` 또는 `FAIL: Timeout` (KBA 3235561).
- **✅ 반영**: 예전의 `Dispatcher .... started` 류 진행 줄을 제거. 결과 안내는 괄호 친 시뮬레이터 설명 줄로만 표시

### GetProcessList 종료 코드
정지 상태의 GetProcessList 는 종료 코드 4 (KBA 1984140). 시뮬레이터: 3 = 전부 기동, 4 = 전부 정지, 2 = 그 외 → `echo $?` 로 확인
- **⬜** 3·2 의 의미는 sapcontrol 도움말 기준(일반적으로 알려진 값) — Note 본문으로는 4 만 확인

### GetSystemInstanceList 값 형식 (KBA 2261671)
`<host>, 1, <port>, 0, 0.3, HDB, RED` — instanceNr 는 0 채움 없는 숫자, HANA 의 startPriority 는 0.3.
- **✅ 반영**: instanceNr `0`/`1`, HANA `0.3`, features `HDB|HDB_WORKER`(PRIMARY/SECONDARY 꼬리표 제거), ASCS startPriority 1

### 그 밖의 함수
| 함수 | 형식 | 근거 |
|---|---|---|
| GetVersionInfo | `Filename, VersionInfo, Time` / `<path>/sapstartsrv, 722, patch <n>, changelist <n>, opt (<date>), linuxx86_64, <time>` | KBA 3318846, 2508911 |
| GetAccessPointList | `address, port, protocol, processname, active` / `<ip>, 5<NR>13, HTTP, sapstartsrv, Yes` | KBA 2818099 |
| GetAlertTree | `name, parent, ActualValue, description, Time, AnalyseTool, VisibleLevel, HighAlertValue, AlDescription, AlTime, Tid` | KBA 3227051 |
| ABAPGetWPTable | `No, Typ, Pid, Status, Reason, Start, Err, Sem, Cpu, Time, Program, Client, User, Action, Table` | KBA 2791392 |

- **✅ 반영** (AP·DB). GetAlertTree 의 노드 구성은 시뮬레이터 요약.
- **⬜** GetQueueStatistic, GetInstanceProperties, HAGetFailoverConfig 의 정상 출력 샘플은 Note 에 없음 (뒤 두 함수는 미구현)
- DB 인스턴스의 `ParameterValue` 는 **인스턴스 프로파일** 파라미터만 읽는다 — 예전의 HANA ini 값(indexserver/max_sessions 등) 제거

### HANA 2.0 프로세스 구성 (KBA 3156329)
`hdbdaemon, HDB Daemon` / `hdbcompileserver, HDB Compileserver` / `hdbindexserver, HDB Indexserver-<SID>` / `hdbnameserver, HDB Nameserver` / `hdbpreprocessor, HDB Preprocessor` / `hdbwebdispatcher, HDB Web Dispatcher` (+ 선택: xsengine, diserver, scriptserver)
- 독립 statisticsserver 는 1.00.93 부터 indexserver 에 내장돼 프로세스로 존재하지 않는다 (KBA 2477204, 2147247)
- **✅ 반영**: `hdbstatisticsserver` 제거, `hdbcompileserver` 추가 (GetProcessList · ps · HDB info · netstat · M_SERVICES)
