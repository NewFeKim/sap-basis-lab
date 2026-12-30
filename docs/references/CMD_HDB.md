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
