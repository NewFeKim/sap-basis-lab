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
└── QUIZZES[]          — 82 quiz definitions (haOnly:true for HA-only)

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
startsap / stopsap
sapcontrol -nr 00 -function GetProcessList
sapcontrol -nr 00 -function GetSystemInstanceList
sapcontrol -nr 00 -function Start / Stop / StopWait
sapcontrol -nr 00 -function ABAPGetWPTable
sapcontrol -nr 00 -function ParameterValue <param>
sapcontrol -nr 00 -function GetAlertTree

# Diagnostics
dpmon / sm50
R3trans -d
lgtst /H/s4happ01 /S/sapmsS4H
disp+work -version / -V

# Transport
tp showbuffer S4H
tp addtobuffer <trkorr> S4H
tp importall S4H
```
</details>

<details>
<summary><strong>HANA Commands</strong></summary>

```bash
HDB start / stop / info / version
hdbsql -i 00 -u SYSTEM -p <pw> "SELECT * FROM M_SERVICES"
hdbsql ... "M_DATABASES / M_DISK_USAGE / M_BACKUP_CATALOG / M_CONNECTIONS"
hdbsql ... "M_SYSTEM_OVERVIEW / M_VOLUME_SIZES / M_LICENSE"
hdbcons "replication info"
hdbbackupdiag --check
hdbnsutil -sr_state
hdbnsutil -sr_stateConfiguration
```
</details>

<details>
<summary><strong>Linux Commands</strong></summary>

```bash
# Filesystem
ls / cd / cat / vi / less / more / head / tail -f / find / wc / sort / uniq

# Process & Resource
ps / df / free / top / vmstat / iostat -x / uptime / dmesg

# Network
ping / netstat / ss / lsof / nslookup

# Permission
chmod / chown / su / id / groups

# System
systemctl status / uname / env / date / history / clear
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
| A–F | SAP 기동·정지, WP 진단, 트레이스, 프로파일, 권한 | 31 |
| G–J | HANA 기동, SQL 조회, 백업, 복제 | 20 |
| K–P | 전송, 디스크·메모리, 보안감사, 네트워크, 서비스, 종합 | 26 |
| **Q** | **HA 이중화 전용** (haOnly) | **5** |
| **Total** | Single mode: **77** / HA mode: **82** | |

### Quiz Step Types

| Type | Validates |
|------|-----------|
| `cmd` | 입력 명령어 → 정규식 매칭 |
| `tab` | AP↔DB 탭 전환 순서 |
| `server` | 특정 서버(ap1/ap2/db1/db2) 선택 |
| `state` | sapOn/dbOn 상태 변수 목표값 도달 |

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
node tools/codex-review.mjs . index.html 82           # static review
node tools/behavior-test.mjs                          # runs real commands + all 82 quizzes on a fake DOM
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
- ⬜ `saposcol` x86_64·7.22의 정확한 버전 문자열, `-l`/`-k`/`-d`/`-m` 실제 출력 — Note에 샘플 없음(추정)
- ✅ `disp+work` textstatus — 정상 `Running, Message Server connection ok, Dialog Queue time: 0.00 sec`(KBA 3468158), DB 접속 불가 YELLOW `DB connect without progress`(KBA 3415975 / 3435211, 서식은 커널 796+ 기준)
- ✅ `hdbnsutil -sr_state` 블록 구성·Host Mappings 형식·오프라인 `online: false` (KBA 3193844 / 3110398, help.sap.com, Note 2315257)
- ⬜ `dpmon` — 7.40 SP2에서 출력 형식 변경(Note 42074), 변경 후 표 샘플은 Note에 없음. 시뮬레이터는 메뉴 없이 구형식에 가까운 표를 출력
- ⬜ `hdbnsutil -sr_state`의 Site Mappings 이하 블록, `-sr_stateConfiguration` 출력 — 전체 샘플 근거 미확보
- ⬜ HANA trace 파일 메시지 포맷 (`alert_*.trc`, `nameserver_*.trc`) — 정밀 검수 여지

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

> **Versioning note:** v1–v3 were prototype milestones (numbered per release day). Starting 2026-06-03 the project adopted the `APP_VERSION` scheme — `v0.x` marks the pre-1.0 phase; **v1.0 is reserved for the release whose command outputs have been fully audited against official SAP documentation** (see the verification checklist in [Contribution](#contribution)).

---

## License

MIT
