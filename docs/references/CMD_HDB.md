# HDB / hdbnsutil 명령어

## 기준 환경
SLES 15 SP4 / SAP HANA 2.0 SPS 06 (2.00.067)

## HDB info 실제 출력 (KBA 2095794 본문 — SAP for Me 열람, 2026-12-31)

`HDB info` 는 `<sid>adm` 소유 프로세스를 `ps fx` 트리로 보여준다. 전용 헤더("HDB info for:", "hdbdaemon is running")는 없다.

```
USER PID PPID %CPU VSZ RSS COMMAND
<sid>adm <pid1>      1 … sapstart pf=/usr/sap/<SID>/SYS/profile/<SID>_HDB00_<hostname>
<sid>adm <pid2> <pid1> …  \_ /usr/sap/<SID>/HDB00/<hostname>/trace/hdb.sap<SID>_HDB00 -d -nw -f /usr/sap/<SID>/HDB00/<hostname>/daemon.ini pf=/usr/sap/<SID>/SYS/profile/<SID>_HDB00_<hostname>
<sid>adm <pid3> <pid2> …      \_ hdbnameserver
<sid>adm <pid4>      1 … /usr/sap/<SID>/HDB00/exe/sapstartsrv pf=/usr/sap/<SID>/SYS/profile/<SID>_HDB00_<hostname> -D -u <sid>adm
```

- HANA 데몬의 OS 프로세스명은 `hdbdaemon` 이 아니라 **`<DIR_HOME=…/trace>/hdb.sap<SID>_HDB<NR>`** — 프로파일이
  `_HDB = $(DIR_HOME)/hdb.sap$(SAPSYSTEMNAME)_$(INSTANCE_NAME)` 로 hdbdaemon 을 링크해 실행한다 (KBA 3588963, Note 3362295 의 sapstart.log).
- `sapcontrol GetProcessList` 에서는 `hdbdaemon, HDB Daemon, …` 로 보인다 (KBA 2431472).
- **✅ 반영: `HDB info`(헤더·트리·sapstart/sapstartsrv 행), `ps`(데몬 전체 경로, sapstart 부모 프로세스)** — 정지 시에는 sapstartsrv 와 셸만 남는다.
- 이전 판의 "HDB info for: … / hdbdaemon is running (pid …) / hdbdaemon --processname=hdbdaemon" 형식은 근거가 없어 폐기했다.
- 셸·`ps fx …` 자기 자신 행은 KBA 발췌에 없다(시뮬레이터가 덧붙인 것). `hdbstatisticsserver` 를 별도 프로세스로 두는 것도 미검수.

## HDB version 실제 출력 (공식 문서 확인)

```
HDB version info:
  version:             2.00.067.00.1690000000
  branch:              fa/hana2sp06
  machine config:      linuxx86_64
  git hash:            9a8b7c6d5e4f3a2b1c0d9e8f7a6b5c4d3e2f1a0b
  git merge time:      2023-07-22 03:15:00
  weekstone:           0000.00.0
  compile date:        2023-07-22 03:27:06
  compile host:        ld7272
  compile type:        rel
```

**⚠️ 현재 구현에서 누락 필드:**
- `git merge time` → **추가 필요**
- `weekstone` → **추가 필요**
- `compile host` → **추가 필요**
- `compile type` → **추가 필요**

## hdbnsutil -sr_state (SAP for Me KBA 본문 + help.sap.com 재검수 — 2026-12-31)

### Primary — 블록 구성 (KBA 3193844, HANA 2.0 SPS04+)
```
System Replication State
~~~~~~~~~~~~~~~~~~~~~~~~

online: true

mode: primary
operation mode: primary
site id: 1
site name: <site>

is source system: true
is secondary/consumer system: false
has secondaries/consumers attached: true
is a takeover active: false
is primary suspended: false
```
(KBA 의 샘플은 suspend 상태라 `is primary suspended: true` 와 `SUSPEND PRIMARY ACTIVE` 줄이 있다)

### Secondary — 블록 구성 (KBA 3110398)
`mode: <sync|syncmem|async>` / `operation mode:` / `site id` / `site name` 다음에
`is source system` · `is secondary/consumer system: true` · `has secondaries/consumers attached` · `is a takeover active` ·
`active primary site: 1`, 빈 줄, `primary masters: <primary host>`, `done.`
— nameserver 가 응답하지 않으면 `online: false`, `operation mode: unknown`, `is source system: unknown` 으로 나온다.
`is primary suspended` 줄은 secondary 샘플에 없다.

### Host Mappings (help.sap.com "Monitoring SAP HANA System Replication with hdbnsutil")
`<현재 호스트> -> [<사이트명>] <해당 사이트 호스트>` 형식. `--sapcontrol=1` 에서는 `mapping/<host>=<site>/<host>`.
오프라인 HANA 에서 실행하면 host mapping 이 표시되지 않는다 (Note 2315257).

### 시뮬레이터 반영
- **✅** 위 블록 구성·순서, Host Mappings 형식, 오프라인 시 `online: false`(+ unknown 값) 및 Host Mappings 생략
- 이전 판의 `primary fully connected`, `full sync`, `primary time stamp`, `Replication mode of <host>: PRIMARY`,
  `<host> -> SITE_1 (<host>)` 는 근거가 없어 제거했다. "HANA not running" 오류로 끝나던 동작도 수정.
- **⬜** `Site Mappings` / `Tier of` / `Replication mode of <site>` / `Operation mode of <site>` / `Mapping:` 블록 —
  Note·help.sap.com 에서 전체 샘플을 찾지 못함. HANA 2.0 실출력 형태를 따라 넣었으나 미검수.
- **⬜** `hdbnsutil -sr_stateConfiguration` 출력 — 미검수(임의 형식).

## HDB start / HDB stop 실제 출력 (커뮤니티 확인)

**HDB start:**
```
Starting...
[각 서비스별 GREEN/YELLOW 상태 진행 표시]
Impromptu CCC initialization by 'rscpCInit'
Done
```

**HDB stop:**
```
Stopping...
hdbdaemon will wait maximal 300 seconds for NewDB services finishing
[각 서비스별 정지 진행]
Done
```

**⚠️ 현재 구현**: 상세 진행 메시지 없음 — 학습 목적으로 허용 가능

## 출처
- https://help.sap.com/docs/SAP_HANA_PLATFORM/4e9b18c116aa42fc84c7dbfd02111aba/14e7d23911de4b34850d53718dcb960d.html
- https://help.sap.com/docs/SAP_HANA_PLATFORM/4e9b18c116aa42fc84c7dbfd02111aba/2dd26de6360046309e1579accbd9e527.html
- https://docs.redhat.com/en/documentation/red_hat_enterprise_linux_for_sap_solutions/9/html/configuring_sap_hana_scale-up_multitarget_system_replication_for_disaster_recovery/
- https://insights-core.readthedocs.io/en/latest/shared_parsers_catalog/sap_hdb_version.html

---

## 추가 검수 (2026-12-31) — Secondary 사이트 hdbsql 접속

System Replication Secondary 사이트에 hdbsql 로 접속하면 연결이 거부된다.

```
hdbsql -i 00 -u SYSTEM -p **** -d SYSTEMDB
* -10709: Connection failed (RTE:[89006] System call 'connect' failed, rc=111:Connection refused ...)
```
- 출처: KBA 3562151 (10709: Connection failed when connecting to secondary site from hdbsql) — 공개 프리뷰 기준
- 관련: Note 3644673 / KBA 3724826 (operation mode `logreplay_readaccess` 여야 Secondary 에서 SQL 조회 가능)

**✅ 반영: DB2 탭 `hdbsql` → -10709 Connection refused, `telnet s4hdb02 30015` refused**

---

## 3차 검수 (2026-12-31) — HDB start/stop, 테이크오버, 복제 상태 스크립트

> aside 로 SAP for Me 에 로그인된 상태에서 Note/KBA 본문 + help.sap.com(SPS 06) 확인.

### HDB start / stop 콘솔 출력
start (KBA 3235561, 2712577):
```
StartService
Impromptu CCC initialization by 'rscpCInit'.
  See SAP note 1266393.
OK
OK
Starting instance using: /usr/sap/<SID>/SYS/exe/hdb/sapcontrol -prot NI_HTTP -nr <NR> -function StartWait 2700 2
<타임스탬프>
Start
OK
<타임스탬프>
StartWait
OK            ← 실패 시 FAIL: Timeout / FAIL: process hdbdaemon HDB Daemon not running (KBA 3616754)
```
stop (KBA 2349144, 2343668, 3464248): `Stop` / `OK` / `Waiting for stopped instance using: … -function WaitforStopped 600 2` / `WaitforStopped` / `OK` / `hdbdaemon is stopped.`
- **✅ 반영** — 이전 판의 `hdbdaemon .... started (PID …)` 형식은 근거가 없어 폐기
- **⬜** 정상 종료의 마지막 `OK`, stop 의 첫 줄(`hdbdaemon will wait maximal 300 seconds …`)과 `Stopping instance using: … Stop 400` 은 Note 에 전문이 없음 (KBA 2343668 은 산문으로만 언급)

### 테이크오버 / 재등록
| 항목 | 내용 | 근거 |
|---|---|---|
| `-sr_takeover` | Secondary 에서 실행, 온라인·오프라인 모두 가능 (오프라인이면 다음 기동 때 수행) | help.sap.com "Perform a Takeover with hdbnsutil" |
| | 옛 Primary 를 정지시키지 않는다 → Primary 가 둘이 될 수 있다 | KBA 3393378 |
| | Primary 에서 실행 시: `checking local nameserver ...` / `error: site is already primary site, cannot take over; failed. trace file nameserver_<host>.00000.000.trc may contain more error details.` | KBA 2244930 |
| `-sr_register` | 등록할 쪽에서 **오프라인**으로 실행 (`--online` 이면 자동 재기동) | help.sap.com Command Line Reference |
| | 출력: `adding site ...` / `checking for inactive nameserver ...` / `nameserver <host>:3<NR>01 not responding.` / `collecting information ...` | KBA 2142892 |
| | Primary 에 닿지 못하면: `unable to contact primary site host <ip> (<host>):4<NR>02. … Trying old-style port (port offset +100)...` / `failed. trace file …` | KBA 3499334, 3099639 |

- **✅ 반영**: 역할(`srRole`) 기반 `-sr_state`, `hdbsql` 접속 가부, SQL 포트, `global.ini [system_replication]`, ABAP 의 접속 대상(현재 Primary)
- **⬜** 테이크오버 성공 시 출력 전문, register 의 `updating local ini files ...` / `done.`, 기동 중 register 했을 때의 오류 문구는 Note 에 없음
- **⬜** `-sr_stateConfiguration` 의 출력 전문도 Note 에 없음 (SPS11+ 에서 설정 파일을 읽는 명령이라는 설명만: Note 2315257) — `-sr_state` 앞부분 형식을 따름

### systemReplicationStatus.py / landscapeHostConfiguration.py (help.sap.com "Example: Checking the Status on the Primary and Secondary Systems")
- Primary: 표(`| Database | Host | Port | Service Name | Volume ID | Site ID | Site Name | Secondary Host | … | Replication Status | Replication Status Details |`) →
  `status system replication site "<id>": ACTIVE` / `overall system replication status: ACTIVE` / `Local System Replication State` / `mode: PRIMARY` / `site id` / `site name`. 종료 코드 15
- Secondary: `this system is either not running or not the primary system replication site` + `mode` / `site id` / `site name` / `active primary site` / `primary masters`. 종료 코드 12
- 종료 코드: 10 복제 없음, 11 ERROR, 12 UNKNOWN, 13 INITIALIZING, 14 SYNCING, 15 ACTIVE (help.sap.com "Checking the Status with systemReplicationStatus.py")
- landscapeHostConfiguration.py: 3줄 머리말 표 + `overall host status: ok`, 종료 코드 4
- **✅ 반영** (`HDBSettings.sh <스크립트>` / `cdpy` 후 `python <스크립트>`, `echo $?`)
- **⬜** Secondary 가 없을 때("no secondary sites attached")의 문구는 시뮬레이터 구성

### M_SERVICE_REPLICATION
컬럼: HOST, PORT, VOLUME_ID, SITE_ID, SITE_NAME, SECONDARY_HOST, SECONDARY_PORT, SECONDARY_SITE_ID, SECONDARY_SITE_NAME, SECONDARY_ACTIVE_STATUS, REPLICATION_MODE, REPLICATION_STATUS, REPLICATION_STATUS_DETAILS … (help.sap.com SQL Reference)
값 예: ACTIVE / ERROR / SYNCING / INITIALIZING / UNKNOWN, SECONDARY_ACTIVE_STATUS `YES` / `CONNECTION TIMEOUT` (KBA 3727151, 3260660)

### HANA 인스턴스 프로파일 (KBA 3588963)
`_HDB = $(DIR_HOME)/hdb.sap$(SAPSYSTEMNAME)_$(INSTANCE_NAME)` / `Execute_03 = local ln -s -f $(DIR_EXECUTABLE)/hdbdaemon$(FT_EXE) $(_HDB)` / `Start_Program_01 = local $(_HDB) -d -nw -f $(SAP_RETRIEVAL_PATH)/daemon.ini pf=$(_PF)`
- **✅ 반영**: `/usr/sap/S4H/SYS/profile/S4H_HDB00_<host>` 내용, 트레이스 실제 위치 `/usr/sap/S4H/HDB00/<host>/trace` (`cdtrace`)
