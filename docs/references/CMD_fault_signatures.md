# 장애 시그니처 — 트레이스·콘솔에 실제로 찍히는 문구

> 검수일 2026-12-31. aside 로 SAP for Me 에 로그인된 상태에서 Note/KBA **본문**을 확인.
> 아래 행은 형식 확인용 최소 발췌이며 긴 값은 `<…>` 로 바꿨다. 시뮬레이터는 이 형식에 자체 값(PID·시각)을 넣어 쓴다.

## 1. Work Process 크래시 / 재시작

| 위치 | 형식 | 근거 |
|---|---|---|
| dev_disp | `*** ERROR => DpHdlDeadWp: W<n> (pid <pid>) died (severity=0, status=11) [dpxxwp.c <line>]` | KBA 2809934, 3192698, 2207756 |
| dev_disp | `DpTraceWpStatus: child (pid=<pid>) killed with signal 11` | KBA 2809934 |
| dev_disp | `DpWpDynCreate: created new work process W<n>-<새 pid>` | KBA 3192698 |
| dev_w<n> | `M  ------------------ C-STACK ----------------------` / `M  ***LOG Q0E=> SigIGenAction, signal ( 11) [sigux.c <line>]` / `M  ThSigHandler: signal (step 4, th_errno 11, action 4)` | Note 1696493, 867400 |
| ABAPGetWPTable | `No, Typ, Pid, Status, Reason, Start, Err, Sem, Cpu, Time, Program, Client, User, Action, Table` — 값 예: `0, DIA, <pid>, New, , yes, , 50, 0:00:02, 1385, , , SAPSYS, ,` | KBA 2791392 |

- `status=11` = 신호 번호. 메모리 한도로 인한 정상 재시작은 `terminated automatically` 로 찍힌다 (KBA 3622289).
- **✅ 반영**: 장애 주입 `wpCrash` — dev_disp / dev_w2 / `/var/log/messages` 덧붙임, `ABAPGetWPTable` 의 값 형식(Start=yes, Cpu=h:mm:ss, Time=초)
- **⬜** Err 열에 재시작 횟수가 찍힌 실제 행, ABAP syslog(Q0E/Q02/Q01) 문구는 Note 에서 찾지 못함 — 시뮬레이터 구성

## 2. 디스패처 → 메시지 서버 접속 실패

```
***LOG Q0I=> NiPConnect2: <MS IP>:39<nr>: connect (111: Connection refused) [nixxi.cpp <line>]
*** ERROR => MsIAttachEx: NiBufConnect to <MS host>/39<nr> failed (rc=NIECONN_REFUSED) [msxxi.c <line>]
*** WARNING => DpMsAttach: failed to attach to Message Server (rc=-100) [dpMessageSer <line>]
***LOG Q0L=> DpLoopInit, nomscon () [dpxxdisp.c <line>]
```
- 근거: KBA 2310450, 1512766, 3303514. 디스패처는 메시지 서버의 **내부 포트 39<ASCS NR>** 에 붙는다.
- GetProcessList: `disp+work, Dispatcher, YELLOW, Running but not connected to Message Server` (Note 2083478, KBA 3303514)
- **✅ 반영**: ASCS01 정지 시(`ascsOn=false`) dev_disp 덧붙임, D00·D01 의 YELLOW, `lgtst` 실패, 포트 3601/3901/8101 미개방
- 메시지 서버 포트는 **ASCS 인스턴스 번호**를 따른다 → ASCS01 = 3601(외부) / 3901(내부) / 8101(HTTP). 이전 판의 3600/8100 은 오류였다.

## 3. ABAP → HANA 접속 실패

`R3trans -d` 콘솔 (KBA 2939586 실패 / KBA 2461656 성공):
```
This is R3trans version 6.26 (release <rel> - <date> - <time>).
unicode enabled version
2EETW169 no connect possible: "DBMS = HDB --- SERVER = '' PORT = ''"
R3trans finished (0012).          ← 성공이면 이 줄만 (0000)
```
trans.log:
```
4 ETW000 [dbhdbsql.cpp,00000] *** ERROR => Connect to database failed, rc=1, rcSQL=-10709
4 ETW000 [ dev trc,00000] SQLERRTEXT : Connection failed (RTE:[89006] System call 'connect' failed, rc=111:Connection refused (<host>:<port>))
4 ETW000 [ dblink ,00000] ***LOG BY2=>sql error -10709 performing CON
```
dev_w<n> (KBA 3330337): `C  *** ERROR => Connect to database failed, rc=1, rcSQL=-10709` / `B  ***LOG BV3=> severe db error -10709; work process is stopped` / `B  ***LOG BY2=> sql error -10709 performing CON`

- **✅ 반영**: `R3trans -d` 출력·종료 코드(12)·`trans.log` 생성(현재 디렉터리), dev_w0 덧붙임
- GetProcessList 의 YELLOW `DB connect without progress […]` 는 `CMD_sapcontrol.md` 참조 (커널 796+ 서식)

## 4. HANA 서비스 기동 실패

- GetProcessList: `<서비스>, <설명>, RED, Stopped, , , -1` (Note 2649558, KBA 3860510)
- `HDB start` 타임아웃 (KBA 3235561): … `StartWait` / `FAIL: Timeout`
- 데몬 자체 실패 (KBA 3616754): `FAIL: process hdbdaemon HDB Daemon not running`
- **✅ 반영**: 장애 주입 `hanaSvcFail` — indexserver RED/-1, `HDB info`·`ps` 에서 프로세스 없음, SYSTEMDB 는 조회 가능·테넌트 접속 거부
- **⬜ 시뮬레이터 구성**: 원인(데이터 볼륨 파일 소유자 root → `Permission denied`)과 indexserver/daemon 트레이스 행은 Note 근거가 아니라 교육용으로 만든 예시

## 5. sapstartsrv 다운

- `FAIL: NIECONN_REFUSED (Connection refused), NiRawConnect failed in plugin_fopen()` (KBA 2738531)
- 복구: `sapcontrol -nr <NR> -function StartService <SID>` (KBA 3028932). 실행 중 재시작은 `RestartService`
- systemd 유닛: `SAP<SID>_<NR>.service`, `SAP.slice` (Note 3139184, 3115048 — 커널 788+)
- 권한 없는 사용자의 유닛 조작: `… failed: Interactive authentication required.` (KBA 3369963)
- 실패 상태 표시 형식: KBA 3423956
- **✅ 반영**: 장애 주입 `startsrvDown`, `systemctl status/start/stop/list-units`, 유닛 파일 `/etc/systemd/system/SAPS4H_<NR>.service`
- **⬜** `StartService`·`RestartService` 단독 실행의 콘솔 출력 전문, 정상(active) 상태의 `systemctl status` 샘플은 Note 에 없음
