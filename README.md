# SAP Basis Training Terminal

> A browser-based OS-level terminal simulator for SAP Basis engineers — built entirely with Vanilla JS, zero dependencies. Maintained as multi-file source, also available as a [single portable HTML file](#single-file-distribution).

**[Live Demo →](https://newfekim.github.io/sap-basis-lab/)** &nbsp;|&nbsp; Built with [Claude Code](https://claude.ai/code) · Maintained by [@NewFeKim](https://github.com/NewFeKim)

---

## What This Is

신입 SAP Basis 컨설턴트를 위한 **웹 기반 OS단 교육용 터미널 시뮬레이터**입니다.

실제 SAP 라이선스·서버 없이 브라우저 하나로 아래를 실습할 수 있습니다:

- AP 서버 / DB 서버 터미널 명령어 실행
- SAP 기동·정지 시뮬레이션 (startsap / stopsap / HDB start·stop)
- **AP/DB 이중화(HA) 구조** — AP1·AP2·DB1·DB2 4-서버 토폴로지
- 82개 퀴즈 시나리오 (단계별 / 자유 모드, HA 전용 퀴즈 포함)

> **Security note:** All hostnames, IPs, credentials in this project are dummy data for educational purposes. No real credentials are included.

---

## Single-File Distribution

이 프로젝트는 **투트랙 구조**입니다 — 유지보수는 다중 파일(`index.html` + `css/` + `js/`)로 하고,
파일 하나만 필요한 사람을 위해 병합된 단일 파일(`dist/index.html`)도 함께 배포합니다.

**그냥 파일 하나만 받아서 열어보고 싶다면:**

**[⬇ dist/index.html 다운로드](https://raw.githubusercontent.com/NewFeKim/sap-basis-lab/main/dist/index.html)** — 링크 우클릭 → "다른 이름으로 저장"

```bash
curl -o index.html https://raw.githubusercontent.com/NewFeKim/sap-basis-lab/main/dist/index.html
```

받은 파일을 더블클릭하거나 `start index.html`(Windows) / `open index.html`(macOS)로 열면 끝. 서버·설치 과정 없음
(단, localStorage 진도 저장 안정성을 위해 로컬 웹서버 실행을 권장 — [Run Locally](#run-locally) 참고).

| | 다중 파일 메인 (`index.html`+`css/`+`js/`) | 단일 파일 (`dist/index.html`) |
|---|---|---|
| 대상 | 기여자, GitHub Pages, 로컬 개발 | 파일 하나만 필요한 모든 사용자 |
| 동작 | 동일 — `dist/index.html`은 다중 파일 소스를 그대로 병합한 바이트 동일 산출물 | 동일 |
| 직접 수정 | 가능 — 이게 소스 | **불가** — `tools/build.py`가 생성. 직접 고쳐도 다음 빌드에서 사라짐 |
| 최신 상태 유지 | 해당 없음 | 소스 변경 시 `python tools/build.py`로 재생성. `python tools/build.py --check`로 최신 여부만 검증 가능 (exit 1 = stale) |

> 두 트랙의 동작은 100% 동일합니다 — `dist/index.html`은 `css/`+`js/*.js`를 인라인만 한 결과물이라
> 로직 차이가 없습니다.

---

## Technical Highlights

| Constraint | Decision | Why |
|---|---|---|
| **Zero dependencies** | Pure Vanilla JS + HTML/CSS | Deploys to any static host |
| **Two-track structure** | Multi-file main (`index.html`+`css/`+`js/`) + single-file build (`dist/index.html`) | Maintainable source, one-file portability preserved |
| **HA simulation** | 4 independent server states with shared `sapOn`/`dbOn` flags | Mirrors real SAP dual-stack topology |
| **Fault injection** | State flags + log overlays (`faults`, `LOG_OVERLAYS`) — every command reads the same state | A crashed work process shows up in `sapcontrol`, `ps`, traces and syslog at once |
| **HSR takeover** | Role model (`srRole`) drives `hdbnsutil`, SQL ports, `global.ini` and the ABAP DB connection | Practice takeover / re-register end to end |
| **Quiz engine** | Step validator (`cmd` / `tab` / `server` / `state` types) with localStorage persistence | No backend needed |
| **Pipe & redirect** | Real `|` filtering + `>` / `>>` / `less` / `more` pager | Teaches actual shell muscle memory |

---

## Architecture

```
State
├── Single mode:  activeTab ('ap' | 'db')  +  sapOn / dbOn
└── HA mode:      activeServer ('ap1'|'ap2'|'db1'|'db2')
                  + ap1On / ap2On / db1On / db2On (independent)

Data
├── FS_AP / FS_DB      — virtual filesystem trees
├── FILES_AP / FILES_DB — simulated file contents
└── QUIZZES[]          — 105 quiz definitions (haOnly:true for 10 HA-only)

QuizEngine
├── step types: cmd (regex), tab, server, state
├── haHint / haInstruction — HA-aware hint overrides
└── onServer() — triggered by switchServer(), validates {type:'server'} steps
```

### HA Mode Topology

```
단일 모드                     이중화(HA) 모드
┌─────────────────┐           ┌──────────────────────────────────────────┐
│  AP  │  DB      │           │ AP1 (s4happ01) │ AP2 (s4happ02) │ DB1 … │
│  탭  │  탭      │           │    Primary     │   Secondary    │       │
└─────────────────┘           └──────────────────────────────────────────┘
```

---

## Simulated Environment

| Item | Value |
|------|-------|
| OS | SUSE Linux Enterprise Server 15 SP4 (Kernel 5.14.21) |
| SAP | S/4HANA 2023 — ABAP Kernel 793, Instance D00/D01 (NR=00/01) |
| HANA | SAP HANA 2.0 SPS 06+ |
| SID | S4H |
| AP hosts | `s4happ01` (Primary), `s4happ02` (Secondary) |
| DB hosts | `s4hdb01` (Primary), `s4hdb02` (Secondary / SR Sync) |

---

## Command Coverage

<details>
<summary><strong>SAP Commands (click to expand)</strong></summary>

```bash
# Lifecycle
startsap / stopsap                                   # deprecated wrappers — real output format
sapcontrol -nr 00 -function GetProcessList           # exit code 3 = all running, 4 = all stopped
sapcontrol -nr 00 -function GetSystemInstanceList
sapcontrol -nr 00 -function Start / Stop / StartWait / StopWait / StartSystem / StopSystem
sapcontrol -nr 01 -function Start / Stop / GetProcessList     # ASCS01 (message server + enqueue server)
sapcontrol -nr 00 -function StartService S4H / RestartService
sapcontrol -nr 00 -function ABAPGetWPTable / ABAPReadSyslog / GetQueueStatistic
sapcontrol -nr 00 -function GetAlertTree / GetVersionInfo / GetAccessPointList / GetEnvironment
sapcontrol -nr 00 -function ParameterValue <param>

# Diagnostics
dpmon / sm50
R3trans -d                                           # writes trans.log in the current directory
lgtst -H s4happ01 -S sapmsS4H
sappfpar <param> pf=<profile> / sappfpar check pf=<profile>
disp+work -version
cleanipc 00 show / remove

# SAP Host Agent (not in PATH — use the full path)
/usr/sap/hostctrl/exe/saphostexec -status / -version
/usr/sap/hostctrl/exe/saphostctrl -function ListInstances / ListDatabases
saposcol -s

# Transport
tp showbuffer S4H
tp addtobuffer <trkorr> S4H
tp import <trkorr> S4H client=100
tp importall S4H
```
</details>

<details>
<summary><strong>HANA Commands</strong></summary>

```bash
HDB start / stop / info / version
hdbsql -i 00 -u SYSTEM -p <pw> "SELECT * FROM M_SERVICES"
hdbsql ... "M_DATABASES / M_DISK_USAGE / M_BACKUP_CATALOG / M_CONNECTIONS"
hdbsql ... "M_SYSTEM_OVERVIEW / M_VOLUME_SIZES / M_LICENSE / M_SERVICE_REPLICATION"
hdbcons "replication info"
hdbbackupdiag --check
hdbuserstore list

# System Replication (HA mode)
hdbnsutil -sr_state / -sr_stateConfiguration
HDBSettings.sh systemReplicationStatus.py            # echo $?  → 15 = ACTIVE
HDBSettings.sh landscapeHostConfiguration.py
hdbnsutil -sr_takeover                               # on the secondary
hdbnsutil -sr_register --remoteHost=s4hdb02 --remoteInstance=00 \
          --replicationMode=sync --operationMode=logreplay --name=SITE_1   # on the stopped former primary

cdtrace / cdhdb / cdexe / cdcoc / cdpy               # <sid>adm navigation aliases
```
</details>

<details>
<summary><strong>Linux Commands</strong></summary>

```bash
# Filesystem
ls / cd / cat / vi / less / more / head / tail -f / find / wc / file / du
cdexe / cdpro / cdglo / cdD                          # <sid>adm navigation aliases

# Text processing & shell
grep / sort / uniq / cut / sed / awk                 # also as pipe filters
cmd1 ; cmd2    cmd1 && cmd2    cmd1 || cmd2    echo $?
<cmd> > /tmp/out.txt    <cmd> | less    <cmd> --help    man <cmd>

# Process & Resource
ps / df [path] / free / top / vmstat / iostat -x / uptime / dmesg / ipcs
mount / lsblk / ulimit -a / sysctl <key> / crontab -l / rpm -qa

# Network
ping / telnet / netstat / ss / lsof / nslookup / ip a / ip r

# Permission
chmod / chown / su / id / groups

# System
systemctl status|start|stop|is-active <unit> / systemctl list-units
journalctl / uname / env / date / history / clear / which / type / alias

# Simulator only
fault list | fault on <name> | fault off all         # inject faults without a quiz
```
</details>

---

## Quiz System

오른쪽 상단 **Quiz** 버튼으로 진입.

| Mode | Description |
|------|-------------|
| **단계별** | 순서대로 안내 받으며 실습. 힌트 요청 가능 |
| **자유** | 목표 상태만 주어지고 자유롭게 탐색 |

| Category | Topic | Count |
|----------|-------|-------|
| A–E | SAP 기동·정지, 프로세스, 로그, 프로파일, 네트워크 | 32 |
| F–I | HANA 관리·백업, 디스크, 메모리 | 20 |
| J–P | 긴급대응, 보안감사, 서비스, 환경, 종합 시나리오 | 25 |
| **Q** | **HA 이중화 전용** (haOnly) — 복제 점검, 테이크오버, 재등록 | **10** |
| **R** | **장애 대응** — WP 크래시, 메시지 서버 단절, DB 접속 불가, HANA 서비스 RED, sapstartsrv 다운 | **8** |
| **S** | **Host Agent / OS 점검** — NFS, 커널 파라미터, cleanipc, 네트워크 | **5** |
| **T** | **커널 패치** — 패치 레벨 확인, 적용(100 → 200), 한쪽만 적용된 커널, 롤백, sapuxuserchk 권한 | **5** |
| **Total** | Single mode: **95** / HA mode: **105** (초급 52 · 중급 30 · 고급 23) | |

퀴즈 목록에서 **검색(제목·ID·명령어) · 난이도 · 미완료만** 필터를 쓸 수 있고, 완료하면 "왜 이렇게 하는가" 해설이 출력됩니다.
퀴즈 없이 장애 상황만 만들어 보고 싶다면 터미널에서 `fault list` 를 입력하세요.

### Quiz Step Types

| Type | Validates |
|------|-----------|
| `cmd` | 입력 명령어 → 정규식 매칭 |
| `tab` | AP↔DB 탭 전환 순서 |
| `server` | 특정 서버(ap1/ap2/db1/db2) 선택 |
| `state` | 상태 목표값 도달 — sapOn·dbOn·ascsOn·dbAvail·replActive·`fault.<name>`·`srRole.<db>` |

---

## Run Locally

Cloning the repo (developer / contributor workflow — for just grabbing one file, see [Single-File Distribution](#single-file-distribution) above):

```bash
git clone https://github.com/NewFeKim/sap-basis-lab.git
cd sap-basis-lab
python3 -m http.server 8080        # → http://localhost:8080  (multi-file main)

# after editing css/*.css or js/*.js, rebuild the single-file distribution
python3 tools/build.py             # → dist/index.html
python3 tools/build.py --check     # verify dist/index.html isn't stale (exit 1 if so)

# verification (no test framework — Python/Node standard library only)
python3 .claude/skills/run-sap-bc-terminal/smoke.py   # 48 structural checks
node tools/codex-review.mjs . index.html 105          # static review
node tools/behavior-test.mjs                          # runs real commands + all 105 quizzes on a fake DOM (70 tests)
```

The same four checks run in GitHub Actions on every push/PR (`.github/workflows/ci.yml`).

No npm install. No bundler. No backend.

---

## Development Process — AI-Assisted Maintainership

This project is maintained using a **structured multi-agent workflow** with Claude Code as orchestrator. The maintainer's role is to define architecture, set quality gates, and guide agents — not to write every line of code manually.

```
Maintainer Request
    │
    ▼
Team Lead (Claude Code — orchestrator)
    ├── Planner agent   →  docs/scenarios/    (scenario & learning design)
    ├── Searcher agent  →  docs/references/   (SAP/SUSE doc research)
    └── Developer agent →  js/ · css/ · index.html  (implementation → tools/build.py)
                               │
                               ▼
                    Codex PR Review (P0/P1 block merge)
                               │
                               ▼
                          main branch
```

### What the Maintainer Owns

| Artifact | Purpose |
|----------|---------|
| `CLAUDE.md` | Project constitution — agent roles, constraints, architecture decisions, coding standards |
| `SAVEPOINT.md` | Session continuity checkpoint — new sessions restore full context from this file without re-reading code |
| `.claude/agents/*.md` | Role definitions for each sub-agent (Planner / Searcher / Developer) |
| `AGENTS.md` | Codex reviewer instructions — P0/P1 severity definitions, review scope |
| Memory system (`memory/`) | Cross-session user preferences and project decisions |

### Why This Workflow Demonstrates Maintainership

- **Context management across sessions** — CLAUDE.md + SAVEPOINT.md allow any new session to resume without history, the same way a maintainer onboards new contributors
- **Quality gates** — Codex review on every PR; P0/P1 findings are blocking; the maintainer defines what P0 means
- **Agent delegation** — maintainer decides *what* to build and *why*; agents implement; maintainer reviews and merges
- **Architecture ownership** — single-file constraint, zero-dependency rule, HA state model — all defined in CLAUDE.md and enforced across sessions

This is a practical demonstration of **AI-assisted open-source maintainership**: one person maintaining a non-trivial codebase with AI agents handling implementation details, while the human maintains architectural coherence and quality standards.

---

## Contribution

실제 SAP 환경과 다른 출력값·개선 아이디어가 있다면 Issue 또는 PR로 알려주세요.

실환경 검수 현황 (SAP Notes/KBA 기반):

- ✅ `sapcontrol GetProcessList` 컬럼 순서 — 검증 완료 (`name, description, dispstatus, textstatus, starttime, elapsedtime, pid` · KBA 2237021 / 2610358)
- ✅ `dispstatus` 값 — GRAY/GREEN/YELLOW/RED 4종 (KBA 3601681). 정지된 NetWeaver 프로세스는 GRAY, 비정상은 YELLOW(KBA 3303514 / 2237021), RED는 HANA 서비스 기동 실패 등에서 발생(KBA 2649558) — 과거 "RED는 비표준" 표기는 오류여서 정정
- ✅ `startsap` / `stopsap` — deprecated 안내 출력 (SAP Note 1763593 / 809477, sapcontrol 권장)
- ✅ 정지 인스턴스의 `GetProcessList` — `GRAY, Stopped, , , pid` (접속 거부 아님 · KBA 3800178 / 1984140)
- ✅ `NIECONN_REFUSED` — sapstartsrv(5`<NR>`13)에 접속하지 못할 때만 발생 → 호스트에 없는 `-nr` 지정 시 재현 (KBA 1916333 / 3028932)
- ✅ OS 프로세스명 `dw.sap<SID>_<INST>` (ms/ig 접두 포함) — `ps`·`netstat`·`top` 반영 (KBA 2525902)
- ✅ HSR Secondary의 `hdbsql` 접속 → `-10709 Connection refused` (KBA 3562151)
- ✅ `saposcol` 옵션 의미(-l/-k/-s/-v/-d/-m)와 `-s` 상태 리포트 레이아웃 — SAP Host Agent 소속 (Note 548699 / KBA 1439391 / 2180367)
- ✅ ENSA2 엔큐 서버 프로세스명 `enq.sap<SID>_<INST>` (Note 2501860 / KBA 3326532), HANA 데몬 `…/trace/hdb.sap<SID>_HDB<NR>` 및 `HDB info` 형식 (KBA 2095794 / 3588963)
- ✅ `disp+work` textstatus — 정상 `Running, Message Server connection ok, Dialog Queue time: 0.00 sec`(KBA 3468158), 메시지 서버 단절 `Running but not connected to Message Server`(Note 2083478), DB 접속 불가 `DB connect without progress`(KBA 3415975 / 3435211, 서식은 커널 796+ 기준)
- ✅ `hdbnsutil -sr_state` 블록 구성·Host Mappings 형식·오프라인 `online: false` (KBA 3193844 / 3110398, help.sap.com, Note 2315257)
- ✅ `sapcontrol Start/Stop` 은 `OK` 만 반환(비동기), 정지 상태 `GetProcessList` 종료 코드 4 (KBA 3770726 / 1984140)
- ✅ `startsap` / `stopsap` / `HDB start` / `HDB stop` 콘솔 출력 형식 (KBA 2274077 / 2562274 / 3235561 / 2349144)
- ✅ `R3trans -d` 출력과 `trans.log` (KBA 2461656 / 2939586), `lgtst` 출력 (Note 2576243), `sappfpar` (KBA 3621283 / 3385361), `tp` 버전·종료 문구 (KBA 3645910)
- ✅ HANA 2.0 프로세스 구성 — 독립 statisticsserver 없음 (KBA 3156329 / 2477204), `GetSystemInstanceList` 값 형식 (KBA 2261671)
- ✅ `GetVersionInfo` / `GetAccessPointList` / `GetAlertTree` / `ABAPGetWPTable` 머리말·값 형식 (KBA 3318846 / 2818099 / 3227051 / 2791392)
- ✅ 장애 트레이스 행: WP 크래시(`DpHdlDeadWp … status=11`, KBA 2809934), 메시지 서버 접속 실패(`MsIAttachEx`, KBA 2310450), DB 접속 실패(`BY2=> sql error -10709`, KBA 3330337)
- ✅ systemd 유닛 `SAP<SID>_<NR>.service` (Note 3139184), 테이크오버/재등록 동작과 오류 문구 (help.sap.com, KBA 2244930 / 2142892 / 3393378), `systemReplicationStatus.py` 형식·종료 코드 (help.sap.com)
- ✅ Host Agent: `saphostexec -status`, `saphostctrl ListInstances/ListDatabases` (KBA 2665681 / 1831200, Note 2518569)
- ⬜ Note에 샘플이 없어 추정으로 둔 것: `saposcol` x86_64·7.22 버전 문자열, `cleanipc` 출력, `tp showbuffer`/`import` 콘솔, `StartService` 단독 출력, `-sr_takeover` 성공 문구, `-sr_stateConfiguration` 전문, `-sr_state`의 Site Mappings 이하 블록
- ✅ 커널 패치 절차(Note 19466), sapcpe 의 역할과 프로파일 줄(Note 1104735), `SAPCAR -xvf` 출력(KBA 3446056), `sapcpe.log` 위치·머리말·경고 행(Note 39876 / KBA 1957798 / 3844459), sapuxuserchk s-bit 조치(Note 927637)
- ⬜ 커널 패치에서 추정으로 둔 것: `SAPCAR -tvf` 목록·오류 문구, `saproot.sh` 출력, `sapmanifest.mf` 원본 표기, 아카이브 GUID·patch 200 빌드 정보. 교육용 구성: 깨진 커널의 증상, "saproot.sh 를 빠뜨리면 sapuxuserchk 가 덮어써진다"는 연결 (상세: `docs/references/CMD_kernel_patch.md`)
- ⬜ `dpmon` — 7.40 SP2에서 출력 형식 변경(Note 42074), 변경 후 표 샘플은 Note에 없음. 시뮬레이터는 메뉴 없이 구형식에 가까운 표를 출력
- ⬜ 교육용으로 구성한 것(실제 문구 아님): HANA indexserver 기동 실패의 원인·트레이스 행, ABAP syslog 문구, `GetAlertTree` 노드 구성, 기본 트레이스의 과거 사건 행
- ⬜ HANA trace 파일 메시지 포맷 (`alert_*.trc`, `nameserver_*.trc`) — 정밀 검수 여지

근거와 미확인 항목의 상세는 [`docs/references/`](docs/references/) 에 명령별로 정리돼 있습니다.

---

## Version History

| Version | Date | Highlights |
|---------|------|------------|
| v1 | 2026-05-07 | MVP — 15 SAP commands, basic filesystem |
| v2 | 2026-05-07 | grep/tail -f/find/vi/less/netstat, real pipe support, dpmon/sm50 |
| v3 | 2026-05-08 | DB server tab (HANA), AP↔DB dependency simulation |
| v0.100 | 2026-06-03 | Version management, 9 new commands, Agent architecture, Codex integration |
| v0.100 | 2026-06-03 | HA dual-server mode (AP1/AP2/DB1/DB2), 77 quizzes, `server` step type |
| v0.100 | 2026-06-04 | HA quiz improvements: haHint/haInstruction, 5 HA-only quizzes (82 total) |
| v0.100 | 2026-12-31 | Quote-aware command parser, real pipe filters (`head`/`tail`/`grep -c`/`wc`), working `>` redirection to `/tmp`, HA state-race fixes, per-server AP2/DB2 output, `sapcontrol -nr` validation, behavior tests + CI |
| v0.100 | 2026-12-31 | Fault injection (5 faults + `fault` command), HSR takeover / re-register, Host Agent · IPC · OS commands, `;` `&&` `||` chaining + `awk`/`sed`/`cut`, keyboard-accessible UI, quiz search & completion notes, outputs re-verified against SAP Notes/KBAs — 100 quizzes, 60 behavior tests |
| v0.100 | 2027-01-02 | SAP kernel patch practice (`SAPCAR`, `saproot.sh`, `sapcpe`, `kernel`), writable filesystem (`cp`/`mv`/`mkdir`/`rm`), 5 kernel-patch quizzes (105 total), behavior tests 60 → 70 |

> **Versioning note:** v1–v3 were prototype milestones (numbered per release day). Starting 2026-06-03 the project adopted the `APP_VERSION` scheme — `v0.x` marks the pre-1.0 phase; **v1.0 is reserved for the release whose command outputs have been fully audited against official SAP documentation** (see the verification checklist in [Contribution](#contribution)).

---

## License

MIT
