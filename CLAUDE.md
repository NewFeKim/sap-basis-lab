# SAP Basis Training Terminal — CLAUDE.md

## 프로젝트 목적

SAP Basis 신입 컨설턴트를 위한 **웹 기반 OS단 교육용 터미널 시뮬레이터**.
실제 SAP 바이너리 없이 AP/DB 서버의 디렉토리 구조, 환경변수, 명령어를 브라우저에서 실습.

### SAP Basis 컨설턴트 OS 업무 범위 (시뮬레이터 커버리지 기준)

| 카테고리 | 주요 업무 | 핵심 명령어/경로 |
|---|---|---|
| **기동/정지** | SAP/HANA 시스템 시작·정지, 상태 확인 | `startsap`, `stopsap`, `sapcontrol`, `HDB start/stop`, `hdbnsutil -sr_state` |
| **로그 분석** | Work Process 트레이스, HANA 트레이스, 시스템 로그 | `dev_w*`, `dev_disp`, `alert_*.trc`, `nameserver_*.trc`, `/var/log/messages` |
| **성능 모니터링** | CPU/메모리/디스크/I/O 모니터링, 병목 판단 | `top`, `free`, `df`, `vmstat`, `iostat` |
| **네트워크 확인** | 호스트 연결성, 포트 개방, DNS 확인 | `ping`, `netstat`, `lsof`, `telnet`, `nslookup` |
| **전송(Transport)** | 전송 디렉토리 구조 관리, tp 명령어 | `tp showbuffer`, `tp addtobuffer`, `/usr/sap/trans/` |
| **사용자/권한** | OS 사용자 전환, 파일 권한·소유자 확인 | `su -`, `id`, `groups`, `chmod`, `chown` |
| **HANA OS 관리** | HANA 백업·복구, 시스템 복제 상태 | `hdbsql`, `hdbbackupdiag`, `hdbnsutil`, `/hana/*/trace/` |
| **커널/파일 확인** | SAP 커널 버전·실행 파일 확인 | `disp+work -version`, `uname`, `ls -la /usr/sap/<SID>/SYS/exe/run/` |
| **파일시스템** | SAP 디렉토리 구조 탐색 및 파일 내용 확인 | `find`, `du`, `ls`, `cat`, `tail -f` |
| **트러블슈팅** | WP 크래시, RFC 오류, 전송 중단, 디스크 풀 | 위 명령어 복합 사용 |

---

## 기술 스택 & 제약사항

### 구현 제약
- **투트랙 구조** (2026-07 전환)
  - **메인 = 다중 파일**: `index.html` + `css/terminal.css` + `js/01~08*.js` — GitHub Pages/개발용. **코드 수정은 항상 여기에**
  - **단일 파일 = 빌드 산출물**: `python tools/build.py` → `dist/index.html` — 파일 하나만 받아 쓰는 사용자용. **직접 수정 금지** (빌드로만 생성)
  - js 파일은 숫자 접두사 순서대로 로드됨 (classic script, 전역 공유) — 로드 순서 변경 금지
- 순수 Vanilla JS + HTML/CSS — 외부 라이브러리, npm, 번들러 사용 금지 (빌드는 Python 표준lib `build.py`만)
- 다크 테마 고정 (배경: #0d1117)
- 한국어 주석 및 응답
- 줄바꿈 LF 고정 (`.gitattributes`) — build.py 바이트 동일성 보장

### 시뮬레이션 기준 버전 (명령어 출력 진위 판단 기준)

| 항목 | 기준 |
|---|---|
| OS | SUSE Linux Enterprise Server 15 SP4 (Kernel 5.14.21-150400.24.81-default) |
| HANA | SAP HANA 2.0 SPS 06+ |
| SAP | S/4HANA 2023 (ABAP Kernel 793, Instance D00 / NR=00) |
| 포트 | 3`<NR>`XX 체계 (NR=00 기준: 3200/3300/3600/3601) |
| AP 사용자 | `s4hadm` (group: sapsys) |
| DB 사용자 | `s4hadm` (HANA SID=S4H → `<sid>adm`, DB1/DB2 동일 · group: sapsys, GID 통일) |
| 호스트/IP | s4happ01 10.10.1.51 · s4hdb01 10.10.1.52 · s4happ02 10.10.1.53 · s4hdb02 10.10.1.54 (도메인 corp.com) |
| HA 인스턴스 | AP1=D00(NR 00)+ASCS01 / AP2=D01(NR 01) / DB1=HDB00 PRIMARY / DB2=HDB00 SECONDARY(SYNC, logreplay) |
| NFS 마운트 | `/sapmnt`, `/usr/sap/trans` → NFS / `/usr/sap/S4H/D00/work` → 로컬 |

---

## 빌드 / 실행 / 검증

메인(다중 파일)은 빌드 없이 바로 실행. 단일 파일 배포본만 build.py로 생성한다.

```bash
# 로컬 실행 (다중 파일 메인 — localStorage 안정성을 위해 http 서버 권장)
python -m http.server 8080          # → http://localhost:8080  (VSCode launch.json 포트와 동일)

# 단일 파일 빌드 (배포용 — js/css 수정 후 반드시 실행하여 dist 동기화)
python tools/build.py               # → dist/index.html (css 1 + js 8 인라인)

# 스모크 테스트 (48개 구조 검사 — 다중/단일 모두 지원)
python .claude/skills/run-sap-bc-terminal/smoke.py          # 다중 파일(루트) 검사
python .claude/skills/run-sap-bc-terminal/smoke.py 19086 dist  # 단일 파일(dist) 검사

# 정적 리뷰 (Codex) — JS 구문/태그 균형/퀴즈 개수/빈 goalState/파이프 검증 등
.\tools\codex-review.ps1 -ExpectedQuizCount 82      # PowerShell (외부 js 자동 포함)
# 결과: .ai-collab/CODEX_REVIEW_REPORT.md  (exit 0=clean, 1=Low/Med, 2=High)
```

> **커밋 규칙:** js/css/index.html 수정 시 `python tools/build.py` 실행 후 `dist/index.html`을 함께 커밋한다.
> 소스와 dist가 어긋난 채 커밋하지 말 것. `python tools/build.py --check`로 dist가 최신인지 검증 가능
> (CI/훅은 아직 없음 — 커밋 전 수동 실행 권장, exit 1=stale).

> **주의:** `codex-review.ps1`의 `-ExpectedQuizCount` 기본값은 77이나 현재 퀴즈는 82개다.
> 기본값으로 실행하면 개수 불일치(Medium)가 보고되므로 **반드시 `82`를 전달**한다.
> 테스트 프레임워크(jest 등)는 없음 — 검증은 위 smoke + codex-review 2종이 전부.

---

## 현재 버전: v0.100

> **세이브포인트 → `SAVEPOINT.md` 참조** (세션 재개 시 이 파일부터 읽을 것)

### 구현 완료 (v0.100 기준)

**기반 인프라**
- AP 서버(s4happ01) + DB 서버(s4hdb01) 탭 전환 시뮬레이터
- 탭별 독립 파일시스템(FS_AP/FS_DB), 파일 내용(FILES_AP/FILES_DB), 상태 변수
- 파이프(|) 실제 필터링, 리다이렉션(>/>>), 페이저(less/more)
- sapOn/dbOn 상태변수 기동/정지 연동
- APP_VERSION 상수 기반 버전 표시 (v0.100)

**HA 이중화 모드** (`haMode` 토글)
- 단일 모드 ↔ 이중화 모드 전환 (`setHaMode()` / `switchServer()`)
- 4서버 토폴로지: AP1(s4happ01)/AP2(s4happ02)/DB1(s4hdb01)/DB2(s4hdb02)
- 서버별 독립 상태 변수: `ap1On`/`ap2On`/`db1On`/`db2On`, `activeServer`
- HANA System Replication 시뮬레이션 (Primary/Secondary, SYNC/ASYNC)

**퀴즈 시스템** (Phase 3 — 구현 완료)
- `QuizEngine` / `QuizUI` / `QuizStorage` / `QUIZZES[]` (총 82개, 단일 77 + HA 전용 5)
- 단계별 모드(순차 안내+힌트) / 자유 모드(`goalState` 목표 또는 빈 객체=자유 탐색)
- step type 4종: `cmd`(정규식) / `tab`(AP↔DB) / `server`(ap1~db2) / `state`(sapOn/dbOn 목표)
- `completeManually()` — 빈 goalState 시나리오용 수동 완료 버튼
- localStorage 진도 저장 (`QuizStorage._save()` try/catch 가드)
- `diskFullSim` / `memLowSim` 시뮬 토글 — df/free/top 출력을 장애 상태로 변경 (퀴즈 initialState 연동)

**UI**
- 반응형 white-tone 레이아웃 (터미널만 다크), `100dvh` 기반 높이
- 폰트 크기 조절 버튼 `adjFs()` (FS_MIN=13~FS_MAX=20, localStorage `termFs`)
- GitHub Star 버튼 (우측 상단)
- GitHub Pages 배포 (단일 파일, https://newfekim.github.io/sap-basis-lab/)

**SAP 명령어**
startsap, stopsap, sapcontrol (GetProcessList/GetSystemInstanceList/GetAlertTree/ParameterValue/Start/Stop/StopWait/ABAPGetWPTable 등), dpmon, sm50, R3trans, lgtst, disp+work -version/-V, tp (showbuffer/addtobuffer/importall/count/connect, 세션 내 버퍼 유지)

**HANA 명령어**
HDB start/stop/info/version, hdbsql (M_SERVICES/M_DATABASES/M_DISK_USAGE/M_BACKUP_CATALOG/M_CONNECTIONS/M_SYSTEM_OVERVIEW/M_VOLUME_SIZES/M_LICENSE), hdbcons, hdbbackupdiag, hdbnsutil (-sr_state/-sr_stateConfiguration)

**Linux 명령어**
ls, cd, cat, vi/vim, less/more, head, tail/-f, grep, find (-name/-type/-size/-mtime), wc, sort, uniq, chmod, chown, ps, df, free, top, vmstat, iostat (-x), netstat/ss, lsof, uname, su/exit, env, pwd, whoami, hostname, date, uptime, history, clear, ping, du (-sh/--max-depth), systemctl status, id, groups, nslookup, dmesg

### 미구현 (다음 작업 대상)

**알려진 이슈 (2026-12-31 전수 분석 — `fix/terminal-parsing-ha-state` 브랜치 작업 대상):**

| # | 이슈 | 위치 |
|---|---|---|
| 1 | 따옴표 인자 미처리 — `find -name "*.log"`, `grep "ERROR" f` 가 빈 결과 (힌트 버튼·Q017·Q019 영향) | `js/08-runtime.js` rc/parsePipe |
| 2 | DB 탭에서 AP 퀴즈 시작 시 `initialState.sapOn` 유실 | `js/06-quiz-engine.js` start |
| 3 | HA: 정지/기동 타이머 완료 전 서버 전환 시 엉뚱한 서버 플래그 변경 | `js/05-commands.js` sapcontrol/startsap/HDB |
| 4 | SQL 안의 `>` 를 리다이렉션으로 오인 | `js/08-runtime.js` handleRedirect |
| 5 | 파이프 필터 `head`/`tail`/`grep -c` 무시, 따옴표 안 `\|` 분할 | `js/08-runtime.js` |
| 6 | SAP/HANA 정지 후에도 `netstat`/`lsof` 가 LISTEN 표시 (telnet 과 모순) | `js/05-commands.js` |
| 7 | `su - root` 후 `/root` 없음, `cd ~`·`echo` 미지원 | `js/05-commands.js`, FS 데이터 |
| 8 | DB OS 사용자 `s4hdb01adm` (기준은 `s4hadm`), 커널 753/793 혼재, `disp+work` 핸들러 중복 | `js/01~05` |
| 9 | AP2/DB2 출력이 AP1/DB1 값 고정, `sapcontrol -nr` 미검증, hdbcons ASYNC ↔ hdbnsutil SYNC 모순 | `js/05-commands.js` |
| 10 | Q058 정답 명령이 빈 결과 (`/var/log/messages` 에 error 라인 없음) | `js/02-data-ap.js` |
| 11 | 동작(behavior) 테스트·CI 부재 — smoke 는 문자열 포함 여부만 검사 | `tools/`, `.github/` |

**콘텐츠 정확도(실환경 검수) 후보:**
- `dpmon` 컬럼 레이아웃 — 직접 SAP Note 근거가 약해 추가 검수 필요
- `hdbnsutil -sr_state` 세부 라인 — HANA 버전별 차이 추가 확인 가능

> 참고: 아래는 모두 **구현 완료**됨 (과거 "미구현" 표기는 오류였음):
> - Phase 3 퀴즈 시스템 / diskFullSim·memLowSim / telnet·journalctl·resolv.conf
> - HANA 트레이스 파일 내용 (`alert_*.trc`/`nameserver_*.trc`/`indexserver_*.trc` 모두 내용 있음)
> - 다단계 파이프 (`cmd | grep | wc -l` 등 3중 이상도 순차 필터링으로 동작)
>
> 잔여 작업 후보는 `PHASE3_DEV_TODO.md` 및 GitHub Issue 참조.

---

## 세이브포인트 시스템

### 개념
`SAVEPOINT.md` 파일이 현재 개발 상태의 스냅샷이다.
**새 세션 시작 시 팀장이 가장 먼저 읽어야 할 파일.**

### 세이브포인트 갱신 규칙
커밋 또는 주요 작업 완료 시 팀장이 `SAVEPOINT.md`를 업데이트한다:

```
갱신 타이밍
  - 커밋 직후
  - 장시간 작업 세션 종료 전
  - 사용자가 명시적으로 저장 요청 시
```

### 세이브포인트 파일 위치
```
SAVEPOINT.md   ← 프로젝트 루트 (git 추적)
```

---

## Agent 역할 구분

이 프로젝트는 4개의 역할로 작업을 분담합니다.
**팀장(현재 Claude 세션)이 오케스트레이터 역할**을 하며, 나머지 3개는 필요 시 서브 에이전트로 호출합니다.

### 역할 정의

| 에이전트 | 역할 | 결과물 저장 위치 |
|---|---|---|
| **팀장 (Team Lead)** | 요청 분석, 서브 에이전트 조율, 품질 검토, PR 생성, Codex P0/P1 대응 | - |
| **기획자 (Planner)** | 시나리오 설계, 학습 목표 정의, 커버리지 검토 | `docs/scenarios/` |
| **서칭자 (Searcher)** | SAP/SUSE 공식 문서 수집, 실제 명령어 출력 샘플 확보 | `docs/references/` |
| **개발자 (Developer)** | 코드 구현 (명령어 핸들러, FS/FILES 데이터, 퀴즈) | `js/01~08*.js`·`css/terminal.css`·`index.html` 수정 → `python tools/build.py` 로 `dist/` 동기화 |

### 에이전트 역할 파일 위치
각 서브 에이전트의 역할 정의는 `.claude/agents/` 에 저장되어 있다.
팀장은 서브 에이전트 호출 시 해당 파일을 Read하여 프롬프트에 포함한다.

```
.claude/agents/
  searcher.md   ← 서칭자 역할 정의 + 결과 파일 형식
  planner.md    ← 기획자 역할 정의 + 시나리오 명세 형식
  developer.md  ← 개발자 역할 정의 + 코드 구조 요약

AGENTS.md       ← (프로젝트 루트) Codex 리뷰어 역할 정의 — P0/P1 심각도 기준, 리뷰 범위
```

### 오케스트레이션 원칙

```
사용자 요청 → 팀장 판단
  │
  ├── 실제 명령어 출력/경로 불확실
  │     → .claude/agents/searcher.md 로드
  │     → 서칭자 서브 에이전트 호출 (조사 대상 명시)
  │     → docs/references/CMD_<명령어>.md 저장 확인
  │
  ├── 새 시나리오/학습 목표 설계 필요
  │     → .claude/agents/planner.md 로드
  │     → 기획자 서브 에이전트 호출 (카테고리/범위 명시)
  │     → docs/scenarios/<시나리오>.md 저장 확인
  │
  ├── 구현 필요 (서칭자/기획자 결과 확인 후)
  │     → .claude/agents/developer.md 로드
  │     → 개발자 서브 에이전트 호출 (참조 파일 경로 명시)
  │     → js/css/index.html 수정 확인 + build.py + 검증
  │
  └── 소규모 수정 (CSS, 텍스트, 단순 버그)
        → 팀장이 직접 구현
```

**메모리 공유 방식:** 서브 에이전트 간 직접 통신 없음. 파일(`docs/`)을 통해서만 공유.
팀장은 현재 세션 대화 + `MEMORY.md` + 디스크 파일을 모두 참조 가능.
새 세션 시작 시 팀장은 `MEMORY.md`와 `docs/` 폴더의 파일로 컨텍스트를 복원.

---

## 자료 수집 워크플로우

### 1단계 — 서칭자 자동 수집 (WebSearch / WebFetch)
- `help.sap.com` — SAP 공식 문서 (로그인 불필요)
- `community.sap.com` — SAP Community 포스트
- `documentation.suse.com` — SUSE 공식 문서
- 결과: SAP Note 번호 목록, 관련 링크 → `docs/references/SEARCH_RESULTS.md` 저장

### 2단계 — NotebookLM 수동 처리 (사용자 담당)
서칭자가 수집한 Note 번호 / 링크를 사용자가 NotebookLM에 업로드.
이후 NotebookLM에서 필요한 정보(명령어 출력, 파라미터 등)를 조회하여 Claude에게 전달.

```
서칭자 → docs/references/SEARCH_RESULTS.md (Note번호, 링크 목록)
   ↓
사용자 → NotebookLM에 업로드
   ↓
사용자 → NotebookLM 조회 결과를 Claude 대화창에 붙여넣기
   ↓
팀장/개발자 → docs/references/CMD_<명령어>.md 저장 후 js/ 소스 반영
```

### 수집 결과 파일 형식
```
docs/NOTEBOOKLM_SOURCES.md         ← NotebookLM에 업로드한 SAP/SUSE 공식 소스 목록 (단일 진실 원천)
docs/references/SEARCH_RESULTS.md  ← 서칭자가 수집한 Note번호, 링크 목록
docs/references/CMD_<명령어명>.md   ← 확정된 명령어 출력 샘플, 옵션, 경로
docs/scenarios/<시나리오명>.md      ← 퀴즈 시나리오 명세
```

---

## 코드 핵심 구조 (다중 파일)

### 파일 맵 (로드 순서 = 숫자 접두사, classic script 전역 공유)

| 파일 | 내용 |
|---|---|
| `index.html` | 마크업(탭/힌트 버튼/퀴즈 패널) + `<link>`/`<script src>` 8개 |
| `css/terminal.css` | 전체 스타일 (터미널 다크 + 페이지 white-tone) |
| `js/01-state.js` | `APP_VERSION`, 호스트 상수, 서버별 상태 변수, 폰트 크기(`adjFs`), 시뮬 토글 |
| `js/02-data-ap.js` | `FS_AP` / `FILES_AP` (AP 서버 가상 파일시스템·파일 내용) |
| `js/03-data-db.js` | `FS_DB` / `FILES_DB` (DB 서버) |
| `js/04-core.js` | 출력(`ap`/`apl`), 경로(`rp`/`isFile`), 서버 전환(`switchServer`/`setHaMode`), 페이저, `FILE_META`, `doGrep`/`doTail`/`doFind`/`doVi`, `WP_DATA` |
| `js/05-commands.js` | `CMDS{}` 명령어 핸들러 테이블 (전체 명령어) |
| `js/06-quiz-engine.js` | `QuizStorage` / `QuizEngine` / `QuizUI` |
| `js/07-quizzes-data.js` | `QUIZZES[]` 82개 정의 |
| `js/08-runtime.js` | `rc()` 진입점, 파이프/리다이렉션 파싱, 키보드 이벤트, 초기 배너 |
| `tools/build.py` | 다중 파일 → `dist/index.html` 병합 (`--check` 로 stale 검사) |
| `tools/codex-review.mjs`/`.ps1` | 정적 리뷰 |
| `.claude/skills/run-sap-bc-terminal/smoke.py` | 구조 스모크 테스트 |

### 전역 상태·함수 요약

```
상태 변수
├── SID = 'S4H'              // SAP System ID
├── AP_HOST = 's4happ01'     // AP 서버 호스트명
├── DB_HOST = 's4hdb01'      // DB 서버 호스트명
├── HOST (let)               // 현재 활성 호스트 (탭 전환 시 교체)
├── activeTab = 'ap'|'db'    // 현재 활성 탭
├── apCwd, apUser, sapOn     // AP 서버 상태
├── dbCwd, dbUser, dbOn      // DB 서버 상태
├── cwd, user                // 현재 활성 상태 (탭 전환 시 교체)
└── hist = []                // 명령어 히스토리

HA 모드 상태 변수
├── haMode = false           // false=단일, true=이중화
├── activeServer = 'ap1'     // 'ap1'|'ap2'|'db1'|'db2' 현재 활성 서버
├── ap1On, ap2On             // AP 서버별 독립 기동 상태
├── db1On, db2On             // DB 서버별 독립 기동 상태
└── diskFullSim, memLowSim   // 장애 시뮬 토글 (df/free/top 출력 변경)

퀴즈 시스템
├── QUIZZES[]                // 82개 정의 (haOnly:true → HA 전용 5개)
├── QuizEngine               // onCmd/onState/onTab/onServer/_checkFree/completeManually
├── QuizUI                   // renderActive (수동완료 버튼 표시 제어 포함)
└── QuizStorage              // localStorage 진도 (_save try/catch)

데이터 객체
├── FS_AP{}   / FS_DB{}      // 가상 파일시스템: 경로 → 자식 목록 배열
├── FILES_AP{}/ FILES_DB{}   // 파일 내용: 경로 → 문자열
├── FS (let)  / FILES (let)  // 현재 활성 FS/FILES (탭 전환 시 교체)
└── CMDS{}                   // 명령어 핸들러 테이블

핵심 함수
├── switchServer(server) // 서버 전환 (ap1~db2, 상태/FS/FILES/UI 일괄 교체 + QuizEngine.onTab/onServer)
├── switchTab(tab)       // 하위 호환 래퍼 ('ap'→ap1, 'db'→db1)
├── setHaMode(enable)    // 단일↔이중화 모드 토글 (localStorage 'haMode')
├── rc(input)            // 명령어 실행 진입점 (파이프 분기에서도 QuizEngine 훅 호출)
├── parsePipe(input)     // 파이프 파싱
├── handleRedirect()     // 리다이렉션 처리
├── adjFs(delta)         // 터미널 폰트 크기 조절
├── ap(text, cls)        // 한 줄 출력 (cls: su/er/wa/in/mu)
├── rp(path)             // 경로 resolve (상대→절대)
└── isFile(path)         // 파일 여부 판별
```

### 출력 색상 클래스
| cls | 색상 | 용도 |
|-----|------|------|
| su | 초록 #56d364 | 성공 메시지 |
| er | 빨강 #f85149 | 에러 메시지 |
| wa | 노랑 #e3b341 | 경고 메시지 |
| in | 파랑 #79c0ff | 안내 메시지 |
| mu | 회색 #6e7681 | 부가 정보 |
| (없음) | 기본 #c9d1d9 | 일반 출력 |

---

## 명령어 추가 방법

> 수정 후에는 항상 `python tools/build.py` 로 `dist/index.html` 을 동기화한다.
> `CMDS{}` 는 객체 리터럴이므로 **같은 키를 두 번 정의하면 뒤의 것이 조용히 덮어쓴다** — 추가 전 `grep` 으로 중복 확인.

### 1. 새 명령어 추가 (`js/05-commands.js`)
```javascript
// CMDS{} 객체 안에 추가
// AP 전용이면 activeTab 체크 추가
CMDS['새명령어'] = function(args) {
  if(activeTab !== 'ap'){ ap('bash: 새명령어: command not found','er'); return; }
  ap('출력 내용', 'su');
};
```

### 2. 새 파일 내용 추가 (`js/02-data-ap.js` / `js/03-data-db.js`)
```javascript
// FILES_AP{} 또는 FILES_DB{} 에 추가
FILES_AP['/경로/파일명'] = `파일 내용`;

// FS_AP{} 또는 FS_DB{} 에도 경로 등록 필요
FS_AP['/경로'] = ['파일명', '다른파일'];
```

### 3. 힌트 버튼 추가 (`index.html`)
```html
<!-- #hb-ap 또는 #hb-db div 안에 추가 -->
<span onclick="rc('새명령어')">새명령어</span>
```

---

## hdbsql 지원 쿼리 확장 방법
`CMDS.hdbsql()` 내부의 `if(sql.includes('...'))` 블록에 추가:
```javascript
}else if(sql.includes('M_CONNECTIONS')){
  apl(['CONNECTION_ID  USER    CLIENT_HOST  STATUS', ...]);
```

---

## 변경 이력
| 버전 | 날짜 | 내용 |
|------|------|------|
| v1 | 2026-05-07 | MVP: SAP 기본 명령어 15개, 기본 파일시스템 |
| v2 | 2026-05-07 | grep/tail-f/find/vi/less/netstat/lsof 추가, 파이프 실제 동작, dpmon/sm50 추가 |
| v3 | 2026-05-08 | DB 서버 탭 추가 (HANA), HDB/hdbsql/hdbcons/hdbbackupdiag 구현, 탭별 독립 FS/상태 |
| v3.1 | 2026-06-03 | CLAUDE.md 개정: SAP Basis OS 업무 범위 명세, 기준 버전 S/4HANA 2023(Kernel 793)으로 고정, Agent 역할 구분, NotebookLM 워크플로우 추가 |
| v0.100 | 2026-06-03 | 앱 버전 관리 체계 도입(APP_VERSION), 신규 명령어 9개 추가(id/groups/nslookup/iostat/disp+work/dmesg/tp/hdbnsutil), Kernel 793 배너 반영 |
| v0.100 | 2026-06-03 | HA 이중화 모드(AP1/AP2/DB1/DB2), 퀴즈 시스템 77개, `server` step type 도입 |
| v0.100 | 2026-06-04 | HA 퀴즈 개선: haHint/haInstruction, HA 전용 퀴즈 5개 추가(총 82개) |
| v0.100 | 2026-06 | Phase 3 버그 4건 수정(find -size/-mtime, 자유모드 빈 goalState, 파이프 퀴즈 검증), diskFullSim/memLowSim 토글 |
| v0.100 | 2026-06 | OS 명령어 4종(telnet/journalctl/resolv.conf/alert_*.trc), hdbcons 경고·hdbbackupcheck 추가 |
| v0.100 | 2026-06 | UI 전면 개편: 반응형 white-tone, 폰트 크기 조절, Star 버튼, 수동 완료 버튼, GitHub Pages 배포 |

> **버전 체계 각주:** v1~v3은 초기 프로토타입 마일스톤 번호(릴리스 일자 단위)이고,
> 2026-06-03부터 `APP_VERSION` 상수 기반 체계로 전환했다. `v0.x`는 1.0 이전 단계를 뜻하며,
> **v1.0은 명령어 출력이 SAP 공식 문서/Note 기준으로 전면 검수 완료된 시점에 부여한다**
> (검수 현황: README Contribution 섹션의 ✅/⬜ 목록). 새 항목 추가 시 v0.100 형식을 따를 것.

---

# GitHub PR Workflow: Claude as Planner and Implementer

## Role

Claude Code (팀장)는 이 저장소의 오케스트레이터이자 구현자입니다.

Claude는 다음을 담당합니다:
- 요청 분석 및 서브 에이전트 조율
- 이슈/요구사항 파악
- 구현 계획 수립
- 코드 수정 (직접 또는 개발자 서브 에이전트 호출)
- 테스트 추가/업데이트
- PR 생성 및 Codex 리뷰 코멘트 대응

Codex는 다음을 담당합니다:
- PR 리뷰
- 정확성, 보안, 테스트, 유지보수성 문제 발견

Claude는 다음을 하지 않습니다:
- PR 머지
- 자기 PR 승인
- Codex P0 또는 P1 리뷰 코멘트 무시
- 무관한 코드 수정

---

## Standard Workflow

작업 요청마다:

1. 이슈, PR, 관련 파일 읽기
2. 목표를 간략히 재서술
3. 짧은 구현 계획 수립
4. 가장 작고 안전한 코드 변경
5. 변경된 동작에 대한 테스트 추가/업데이트
6. 가능한 경우 관련 검사 실행
7. PR 생성 또는 업데이트
8. 명확한 PR 설명 작성
9. Codex 리뷰 준비 완료 상태로 남기기
10. 머지하지 않음

---

## PR Requirements

모든 PR에 포함:

```md
## Summary

- 변경 내용
- 변경 이유

## Implementation Notes

- 중요한 설계 결정
- 트레이드오프
- 가정 사항

## Test Plan

> 단위/통합 테스트 프레임워크는 없음. 아래 2종 + 브라우저 수동 확인으로 검증한다.

- [ ] 스모크 테스트 (`python .claude/skills/run-sap-bc-terminal/smoke.py`)
- [ ] 정적 리뷰 (`.\tools\codex-review.ps1 -ExpectedQuizCount 82` → No findings)
- [ ] 브라우저 수동 검증 (콘솔 에러 없음, 변경 동작 확인)
- [ ] 해당 없음

실행한 명령어:

```bash
# 명령어 추가
```
