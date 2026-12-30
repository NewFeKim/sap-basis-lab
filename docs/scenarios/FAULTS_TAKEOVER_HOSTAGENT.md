# 시나리오 명세 — 장애 대응(R) · HA 테이크오버(Q 추가) · Host Agent/OS 점검(S)

> 작성 2026-12-31. 퀴즈 18개(F001~F008, HA006~HA010, S001~S005)의 설계 근거.
> 출력 형식의 근거는 `docs/references/CMD_fault_signatures.md`, `CMD_HDB.md`, `CMD_hostagent_os.md` 참조.

## 1. 장애 상태 모델

| 장애 | 구현 | 거는 방법 | 증상이 보이는 곳 | 복구 |
|---|---|---|---|---|
| Work Process 크래시 | `faults.wpCrash` | `initialState.faults:['wpCrash']` / `fault on wpcrash` | ABAPGetWPTable(W2 새 PID·Err 1), dev_disp, dev_w2, /var/log/messages, ABAPReadSyslog, ps | 자동 복구된 상태 — 진단만 |
| 메시지 서버 단절 | `ascsOn=false` | `initialState.ascsOn:false` / `fault on msdown` | GetProcessList(-nr 00/01), lgtst, netstat(3601/3901), dev_disp, AP2 도 YELLOW | `sapcontrol -nr 01 -function Start` |
| DB 접속 불가 | `db1On=false` | `initialState.dbOn:false` / `fault on dbdown` | GetProcessList YELLOW, R3trans -d(0012)+trans.log, dev_w0 | DB 탭 `HDB start` |
| HANA 서비스 기동 실패 | `faults.hanaSvcFail` | `faults:['hanaSvcFail']` / `fault on hanasvc` | GetProcessList(RED, -1), HDB info, M_SERVICES(NO), 테넌트 접속 거부, daemon/indexserver 트레이스, ls -l(소유자 root) | root 로 `chown s4hadm:sapsys <파일>` → `HDB stop` → `HDB start` |
| sapstartsrv 다운 | `faults.startsrvDown` | `faults:['startsrvDown']` / `fault on startsrv` | sapcontrol NIECONN_REFUSED, ps, netstat(50013), systemctl status | `sapcontrol -nr 00 -function StartService S4H` 또는 root 로 `systemctl start SAPS4H_00` |
| IPC 잔존 | `ipcLeft` | `initialState.ipcLeft:true` | ipcs -m(nattch 0), cleanipc 00 show, 기동 실패 | `cleanipc 00 remove` 후 기동 |
| 디스크 풀 / 메모리 부족 | `diskFullSim` / `memLowSim` | 기존과 동일 / `fault on diskfull|memlow` | df, du / free, top, vmstat | (진단) |

설계 원칙
- **같은 상태를 모든 명령이 보여 준다.** 상태 변경은 `setSapState`/`setDbState`/`setAscsState`/`setFault` 만 쓰고, 이들이 `_stateChanged()` 로 화면 플래그·로그 덧붙임·퀴즈를 한 번에 동기화한다.
- **로그는 붙였다 뗀다.** `LOG_OVERLAYS` 에 {조건, 파일, 덧붙일 행}을 등록하면 조건이 참인 동안만 파일 끝에 나타난다.
- **원인을 없애야 복구된다.** hanaSvcFail 은 재기동만으로 풀리지 않는다(원인 미해소 시 다시 RED).
- 퀴즈가 끝나면(완료·중단) 장애 플래그는 해제하고, 새 퀴즈를 시작하면 ASCS·HSR 역할·IPC 잔존을 기본값으로 되돌린다.

## 2. HSR 역할 모델

- `srRole = {db1:'primary'|'secondary', db2:…}` — 사이트 ID·이름은 호스트에 고정(DB1=1/SITE_1, DB2=2/SITE_2)
- `-sr_takeover`: 실행한 쪽을 primary 로. 옛 Primary 는 그대로(둘 다 primary 가능 → 경고)
- `-sr_register`: 정지 상태에서만, remoteHost 가 "기동 중인 Primary" 여야 성공 → secondary
- `dbAvail()`: Primary 역할 사이트가 기동 중이면 ABAP 이 접속 가능 (테이크오버 후에는 DB2)
- `replActive()`: Primary 1 · Secondary 1 이고 둘 다 기동 중

## 3. 퀴즈 목록

| ID | 제목 | 난이도 | 초기 상태 | 완료 조건(자유 모드) |
|---|---|---|---|---|
| F001 | Work Process 크래시 추적 | 고급 | wpCrash | 수동 완료 |
| F002 | WP 크래시 — 영향 범위 파악 | 고급 | wpCrash | 수동 완료 |
| F003 | 로그온 불가 — 메시지 서버 단절 진단 | 고급 | ascsOn=false | 수동 완료 |
| F004 | 메시지 서버 복구 (ASCS 기동) | 고급 | ascsOn=false | ascsOn=true |
| F005 | DB 접속 불가 — AP 에서 진단하고 복구 | 고급 | dbOn=false | dbAvail=true |
| F006 | HANA 서비스 기동 실패 진단 (RED) | 고급 | hanaSvcFail | 수동 완료 |
| F007 | HANA 서비스 기동 실패 복구 | 고급 | hanaSvcFail | fault 해제 + dbOn |
| F008 | sapcontrol 접속 거부 — sapstartsrv 복구 | 고급 | startsrvDown | fault 해제 |
| HA006 | 복제 상태 점검 (systemReplicationStatus.py) | 중급 | 정상 | 수동 완료 |
| HA007 | 계획된 테이크오버 | 고급 | 정상 | srRole.db2=primary |
| HA008 | Primary 장애 — 테이크오버로 서비스 복구 | 고급 | db1 정지 | dbAvail + db2 primary |
| HA009 | 옛 Primary 재등록 (sr_register) | 고급 | db1 정지, 둘 다 primary | replActive + db1 secondary |
| HA010 | 이중 Primary 정리 | 고급 | 둘 다 primary·기동 | replActive, db1 secondary, db2 primary |
| S001 | SAP Host Agent 상태 확인 | 초급 | 정상 | 수동 완료 |
| S002 | 파일시스템 마운트 점검 (로컬 / NFS) | 중급 | 정상 | 수동 완료 |
| S003 | OS 자원 한도와 커널 파라미터 점검 | 중급 | 정상 | 수동 완료 |
| S004 | 남은 공유 메모리 정리 (cleanipc) | 고급 | sapOn=false, ipcLeft | sapOn + ipcLeft 해제 |
| S005 | 네트워크 구성 점검 | 초급 | 정상 | 수동 완료 |

모든 퀴즈에 완료 해설(`explain`)이 있다 — "왜 이 순서로 보는가"를 2~3문장으로.

## 4. 퀴즈 작성 규칙 (검증 도구가 강제)

- 단계의 `hint` 는 그대로 입력하면 `expect.pattern` 에 맞아야 한다 (behavior-test 가 100개 전부 힌트대로 완주)
- 힌트 명령의 출력이 오류처럼 보이면(Connection refused 등) `instruction`/`feedback` 에 "실패·거부" 같은 말을 넣어 의도를 밝힌다
- 상태 확인 단계(`type:'state'`)의 키: `sapOn` `dbOn` `ascsOn` `dbAvail` `replActive` `ipcLeft` `fault.<이름>` `srRole.<db1|db2>`
- 결과가 0건인 `grep` 대신 `grep -c` 를 써서 출력이 비지 않게 한다
