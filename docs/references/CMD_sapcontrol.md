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

> 근거는 SAP KBA **공개 프리뷰(Symptom 부)** 기준. 본문 전체는 SAP for Me 로그인 필요 (이번 세션은 미로그인).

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
**⬜ 미확인: ENSA2 엔큐 서버의 `enq.sap…` 표기, HANA 데몬의 `hdb.sap<SID>_HDB<NR>` 표기**

### 확인 필요 — dispstatus RED
이전 세션에서 "RED 는 비표준"으로 보고 YELLOW 로 교정했으나, SAP 문서 *Generic process status monitoring in sapstartsrv*
검색 요약에는 상태값이 `GREEN|YELLOW|GRAY|RED` 로 나온다 (원문 PDF 미열람). disp+work 의 DB 미연결 표시는 YELLOW 유지,
"RED 값 자체가 존재하지 않는다"는 서술은 재검수 대상.
