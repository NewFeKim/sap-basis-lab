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
.\tools\codex-review.ps1 -ExpectedQuizCount 105     # PowerShell (외부 js 자동 포함)
node tools/codex-review.mjs . index.html 105         # 동일 검사 (bash/CI)
# 결과: .ai-collab/CODEX_REVIEW_REPORT.md  (exit 0=clean, 1=Low/Med, 2=High)

# 동작 테스트 — 가짜 DOM 위에서 js/01~08 을 실제로 실행 (Node 표준 모듈만, 브라우저 불필요)
node tools/behavior-test.mjs        # 파싱·파이프·명령 연결 / 상태 일관성 / HA·테이크오버 / 장애 주입 / 퀴즈 105개 완주 / 데이터 정합성 / 힌트 버튼 / 파일 조작·커널 패치
node tools/behavior-test.mjs -v     # 통과 항목도 출력 (exit 0=전부 통과, 1=실패)
```

> **커밋 규칙:** js/css/index.html 수정 시 `python tools/build.py` 실행 후 `dist/index.html`을 함께 커밋한다.
> 소스와 dist가 어긋난 채 커밋하지 말 것. `python tools/build.py --check`로 dist가 최신인지 검증 가능 (exit 1=stale).
> GitHub Actions(`.github/workflows/ci.yml`)가 push/PR 마다 `build --check` + smoke(루트·dist) + codex-review(루트·dist) + behavior-test 를 실행한다.

> **검증 역할 분담:** smoke/codex-review 는 "소스에 있는가"(구조), behavior-test 는 "실행하면 맞게 동작하는가"(동작).
> 명령·퀴즈·힌트 버튼을 수정하면 behavior-test 를 반드시 실행하고, 새 동작은 테스트에도 추가한다.
> 퀴즈 개수(현재 105, HA 전용 10)를 바꾸면 `codex-review`의 기대값(기본값·`ci.yml`·`.ps1`)과 behavior-test 의 `QUIZ_TOTAL`/`QUIZ_HA` 를 함께 갱신한다.
> jest 등 외부 테스트 프레임워크는 사용하지 않는다 (무의존성 원칙).

---

## 현재 버전: v0.100

> **세이브포인트 → `SAVEPOINT.md` 참조** (세션 재개 시 이 파일부터 읽을 것)

### 구현 완료 (v0.100 기준)

**기반 인프라**
- AP 서버(s4happ01) + DB 서버(s4hdb01) 탭 전환 시뮬레이터
- 탭별 독립 파일시스템(FS_AP/FS_DB), 파일 내용(FILES_AP/FILES_DB), 상태 변수
- 명령행 파서: 따옴표 인식 토크나이저(`tokenize`) — `"…"`/`'…'` 는 한 토큰, 따옴표 제거 후 핸들러에 전달
- 파이프(|): 주 명령 출력을 캡처해 필터를 순차 적용 — `grep [-i|-v|-c|-n]`, `sort [-r|-n|-u]`, `uniq [-c]`, `wc [-l|-w|-c]`, `head`, `tail`, `cut`, `sed`, `awk`(부분 구현), `less`/`more` (미지원 필터·구문은 오류로 알림)
- 명령 연결: `cmd1 ; cmd2` / `&&` / `||`, 종료 상태 `$?` (오류 출력 1, command not found 127, 명령이 `setRc()` 로 직접 지정 가능)
- `<명령> --help` / `man <명령>`: `CMD_DOC`(08-runtime.js) 사용법 요약 — 새 명령을 추가하면 여기에도 등록 (테스트가 누락 검사)
- 경로로 명령 실행(`/usr/sap/hostctrl/exe/saphostexec`, `./cmd`), 출력 DOM 상한 3000행
- 리다이렉션(>/>>): `/tmp`·홈 디렉터리에 실제로 기록(세션 내) → `cat` 으로 확인 가능. 그 외 경로는 Permission denied
- **쓰기 가능한 파일시스템**: `cp`/`mv`/`mkdir`/`rm` 이 `/tmp`·홈·(AP1) 커널 디렉터리(`/sapmnt/S4H/exe`)·`/sapmnt/S4H/kernel_patch` 안에서 실제로 반영된다. 변경은 `fsReset()` 으로 복원(퀴즈 시작 · `kernel reset`)
- 페이저(less/more)
- sapOn/dbOn 상태변수 기동/정지 연동 — `ps`/`netstat`/`lsof`/`telnet`/`sapcontrol`/`systemctl` 이 같은 상태를 반영 (`getListeners()` 공용)
- ASCS01(메시지 서버·엔큐 서버)은 D00 과 독립 상태(`ascsOn`) — `sapcontrol -nr 01` 로 따로 기동/정지, 포트 3601/3901/8101
- **장애 주입**: `faults{wpCrash, hanaSvcFail, startsrvDown}` + `diskFullSim`/`memLowSim`/`ipcLeft`. 상태·장애에 따라 트레이스에 행이 붙었다 떨어진다(`LOG_OVERLAYS`). `fault` 명령(시뮬레이터 전용)으로 퀴즈 없이도 주입
- **SAP 커널 패치 실습 (AP1)**: 커널 디렉터리별 패치 레벨 `kdirs{경로:{exe,db}}` — 중앙(`/sapmnt/S4H/exe/uc/linuxx86_64`, `SYS/exe/run` 은 링크) / 인스턴스(`D00/exe`). 인스턴스 기동 때 `sapcpe` 가 중앙 → 인스턴스로 복사(`kernelStart`). `disp+work -version`·`GetVersionInfo`·`sappfpar`·`sapmanifest.mf` 가 같은 상태를 보인다. `kRootDone`(saproot.sh), `kSux`(인스턴스 sapuxuserchk 의 root 소유·s-bit)
- APP_VERSION 상수 기반 버전 표시 (v0.100)

**HA 이중화 모드** (`haMode` 토글)
- 단일 모드 ↔ 이중화 모드 전환 (`setHaMode()` / `switchServer()`)
- 4서버 토폴로지: AP1(s4happ01)/AP2(s4happ02)/DB1(s4hdb01)/DB2(s4hdb02)
- 서버별 독립 상태 변수: `ap1On`/`ap2On`/`db1On`/`db2On`, `activeServer`
- HANA System Replication 시뮬레이션 (기본 DB1 Primary / DB2 Secondary, SYNC·logreplay — Secondary는 `hdbsql` 접속 거부)
- **테이크오버/재등록**: 역할은 `srRole{db1,db2}` 가 관리 — `hdbnsutil -sr_takeover` / `-sr_register`, `HDBSettings.sh systemReplicationStatus.py`(종료 코드 15/12/10). ABAP 의 DB 접속은 현재 Primary 기준(`dbAvail()`), `global.ini` 도 역할에 맞춰 바뀐다
- AP2(D01/NR 01)·DB2 전용 파일시스템: AP1·DB1 데이터에서 호스트·인스턴스명만 치환해 파생 (`FS_AP2`/`FILES_AP2`, `FS_DB2`/`FILES_DB2`)
- `sapcontrol -nr` 검증: 호스트에 없는 인스턴스 번호는 NIECONN_REFUSED (AP1=00·01(ASCS01), AP2=01, DB=00)
- 일반(비 haOnly) 퀴즈는 이중화 모드에서도 AP1/DB1 기준으로 시작

**퀴즈 시스템** (Phase 3 — 구현 완료)
- `QuizEngine` / `QuizUI` / `QuizStorage` / `QUIZZES[]` (총 105개 = 단일 95 + HA 전용 10 · 초급 52 / 중급 30 / 고급 23)
- 단계별 모드(순차 안내+힌트) / 자유 모드(`goalState` 목표 또는 빈 객체=자유 탐색)
- step type 4종: `cmd`(정규식) / `tab`(AP↔DB) / `server`(ap1~db2) / `state`(`simState(key)` 목표 — sapOn·dbOn·ascsOn·dbAvail·replActive·ipcLeft·`fault.<이름>`·`srRole.<db>`·`kernel.inst|instDb|central|centralDb|root|sux|consistent`)
- `initialState`: sapOn·dbOn 외에 `servers{ap1,ap2,db1,db2}`·`ascsOn`·`srRole`·`faults[]`·`ipcLeft`·diskFull·memLow·`kernel{backup,central,inst,root,sux}`
- 완료 해설: 퀴즈의 `explain`(없으면 `QUIZ_CAT_EXPLAIN[category]`)을 완료 시 출력 / 목록에서 검색·난이도·미완료 필터
- `completeManually()` — 빈 goalState 시나리오용 수동 완료 버튼
- localStorage 진도 저장 (`QuizStorage._save()` try/catch 가드)
- `diskFullSim` / `memLowSim` 시뮬 토글 — df/free/top 출력을 장애 상태로 변경 (퀴즈 initialState 연동)

**UI**
- 반응형 white-tone 레이아웃 (터미널만 다크), `100dvh` 기반 높이
- 클릭 요소는 모두 `<button>` (키보드 Tab/Enter 로 조작, `aria-*` 속성, Esc 로 퀴즈 목록 닫기)
- 폰트 크기 조절 버튼 `adjFs()` (FS_MIN=13~FS_MAX=20, localStorage `termFs`)
- GitHub Star 버튼 (우측 상단)
- GitHub Pages 배포 (단일 파일, https://newfekim.github.io/sap-basis-lab/)

**SAP 명령어**
startsap, stopsap, sapcontrol (GetProcessList/GetSystemInstanceList/Start/Stop/StartWait/StopWait/StartSystem/StopSystem/StartService/StopService/RestartService/ABAPGetWPTable/ABAPReadSyslog/GetQueueStatistic/GetAlertTree/GetVersionInfo/GetAccessPointList/GetEnvironment/ParameterValue), dpmon, sm50, R3trans -d (trans.log 생성), lgtst, sappfpar, disp+work -version, tp (showbuffer/addtobuffer/import/importall/count/connect), saposcol, cleanipc, SAPCAR (-xvf/-tvf), saproot.sh, sapcpe, Host Agent(`/usr/sap/hostctrl/exe/saphostexec`·`saphostctrl` — PATH 밖)

**HANA 명령어**
HDB start/stop/info/version, hdbsql (M_SERVICES/M_DATABASES/M_SERVICE_REPLICATION/M_DISK_USAGE/M_BACKUP_CATALOG/M_CONNECTIONS/M_SYSTEM_OVERVIEW/M_VOLUME_SIZES/M_LICENSE, `-d SYSTEMDB|S4H`), hdbcons, hdbbackupdiag, hdbbackupcheck, hdbuserstore, hdbnsutil (-sr_state/-sr_stateConfiguration/-sr_takeover/-sr_register), HDBSettings.sh·python (systemReplicationStatus.py / landscapeHostConfiguration.py)

**Linux 명령어**
ls (`ls -l <파일>` 지원), cd (`~` 지원), cat, cp, mv, mkdir, rm, vi/vim, less/more, head, tail/-f, grep, find, wc, sort, uniq, cut, sed, awk, file, chmod, chown, ps, df [경로], du, free, top, vmstat, iostat, netstat/ss, lsof, mount, lsblk, ip a/r, ipcs, ulimit, sysctl, crontab -l, rpm -qa, which, type, alias, uname, su/exit, env, echo, pwd, whoami, hostname, date, uptime, history, clear, ping, telnet, nslookup, systemctl (status/start/stop/restart/is-active/list-units), journalctl, id, groups, dmesg, man
이동 별칭: cdexe·cdpro·cdglo·cdD (AP) / cdhdb·cdtrace·cdcoc·cdpy (DB) · 시뮬레이터 전용: help, fault, kernel

### 미구현 (다음 작업 대상)

**2026-12-31 전수 분석 이슈 11건 → `fix/terminal-parsing-ha-state` 에서 해결** (상세: 변경 이력 / SAVEPOINT.md).
회귀 방지는 `tools/behavior-test.mjs` 가 담당한다.

**남은 작업 후보:**
- 커널 패치: AP2(D01)·ASCS01 은 기준 버전 고정, 롤링 커널 스위치(`UpdateSystem`)·HANA 리비전 업데이트(`hdblcm`) 미구현. 근거 미확보 출력은 `docs/references/CMD_kernel_patch.md` 의 ⬜
- DB2 에서의 세부 명령(`hdbbackupdiag`, `M_*` 뷰 등)은 호스트명만 바뀐 Primary 값 — Secondary 전용 출력 미구현
- HA: ASCS/ERS 이중화(엔큐 복제), 클러스터(pacemaker `crm status`) 미구현. 테이크오버 후 AP 의 접속 전환은 자동으로 된 것으로 가정
- `awk`/`sed` 는 자주 쓰는 구문만 지원(배열·getline·사용자 함수 등 미지원), `xargs`·`tr`·`tee`·명령 치환 `$(…)`·백그라운드 `&` 미지원
- `ls` 는 경로 인자 1개만 처리, `vi` 는 읽기 전용
- 영어 지원(출력·퀴즈 문구 이중화) — 방향 결정 필요
- 루트의 구 문서(`SAP_TERMINAL_PROJECT.md`, `docs_to_verify.txt`, `sapcontrol_error_guide.md`, `PHASE3_DEV_TODO.md`) 정리

**콘텐츠 정확도(실환경 검수) 후보 — 근거 미확보(⬜) 항목은 `docs/references/CMD_*.md` 에 정리:**
- Note 에 샘플이 없어 추정으로 둔 출력: `saposcol` x86_64·7.22 버전 문자열, `cleanipc` 출력, `tp showbuffer`/`import` 콘솔, `dpmon`(7.40 SP2 이후 형식), `StartService` 단독 출력, `hdbnsutil -sr_takeover` 성공 문구·`-sr_stateConfiguration` 전문, `-sr_state` 의 Site Mappings 이하 블록
- 시뮬레이터가 교육용으로 구성한 것: HANA indexserver 기동 실패의 원인·트레이스 행, ABAP syslog 문구, `GetAlertTree` 노드 구성, 기본 트레이스(dev_w0 등)의 과거 사건 행
- `DB connect without progress` 서식은 커널 796+ 기준 (기준 커널 793 의 정확한 문구 미확인)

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

### 0단계 — SAP for Me (aside 브라우저, 로그인돼 있을 때)
- 출력 정확도에 영향을 주는 작업은 먼저 aside 로 SAP for Me 에서 Note/KBA **본문**을 확인한다 (자격 증명 입력 금지 — 로그인 화면이면 중단).
- 로그인 판정은 `https://me.sap.com/notes/<번호>` 딥링크로 한다 (루트 페이지는 로그인돼 있어도 "Sign In" 이 보인다).
- 조사는 한 번에 1~2건만 — 3건을 병렬로 돌리면 서버가 "too many requests" 로 거부한다.
- 결과는 `docs/references/CMD_<명령어>.md` 에 근거 번호와 함께 기록하고, 찾지 못한 것은 ⬜ 로 남긴다.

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
| `js/01-state.js` | `APP_VERSION`, 호스트 상수, 서버별 상태 변수, `ascsOn`·`srRole`·`faults`·`ipcLeft`, 폰트 크기(`adjFs`), 시뮬 토글, 커널 패치 상태(`kdirs`·`kRootDone`·`kSux`) |
| `js/02-data-ap.js` | `FS_AP` / `FILES_AP` (AP 서버 가상 파일시스템·파일 내용) |
| `js/03-data-db.js` | `FS_DB` / `FILES_DB` (DB 서버) |
| `js/04-core.js` | 출력(`ap`/`apl`), 경로(`rp`/`isFile`), 서버 전환, 상태 변경(`setSapState`…`setFault`, `_stateChanged`), `simState`, `LOG_OVERLAYS`, 페이저, `FILE_META`, `doGrep`/`doTail`/`doFind`/`doVi`, `WP_DATA`/`wpTable`, `HDB_PROCS`, `mountTable`, `getListeners`, 이동 별칭·`cmdPath`, 쓰기 가능한 FS(`fsCopy`/`fsRemove`/`fsReset`), 커널 패치(`kernelStart`/`sapcpeRun`/`kernelSetup`) |
| `js/05-commands.js` | `CMDS{}` 명령어 핸들러 테이블 (103개) + `hdbStart`, `FAULT_CMDS` |
| `js/06-quiz-engine.js` | `QuizStorage` / `QuizEngine` / `QuizUI` |
| `js/07-quizzes-data.js` | `QUIZZES[]` 105개 정의 + `QUIZ_CAT_EXPLAIN`(카테고리 공통 완료 해설) |
| `js/08-runtime.js` | `rc()` 진입점(명령 연결 → `runOne`), 파이프/리다이렉션 파싱, 필터(`cutRun`/`sedRun`/`awkRun`), `CMD_DOC`, 키보드 이벤트, 초기 배너 |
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
├── QUIZZES[]                // 105개 정의 (haOnly:true → HA 전용 10개)
├── QuizEngine               // onCmd/onState/onTab/onServer/_checkFree/completeManually
├── QuizUI                   // renderActive (수동완료 버튼 표시 제어 포함)
└── QuizStorage              // localStorage 진도 (_save try/catch)

데이터 객체
├── FS_AP{}   / FS_DB{}      // 가상 파일시스템: 경로 → 자식 목록 배열 (빈 디렉터리도 [] 로 등록)
├── FILES_AP{}/ FILES_DB{}   // 파일 내용: 경로 → 문자열
├── FS_AP2/FILES_AP2, FS_DB2/FILES_DB2  // AP2·DB2용 — AP1·DB1에서 자동 파생 (_toAp2/_toDb2)
├── FS (let)  / FILES (let)  // 현재 활성 FS/FILES (탭 전환 시 교체)
└── CMDS{}                   // 명령어 핸들러 테이블

핵심 함수
├── switchServer(server) // 서버 전환 (ap1~db2, 상태/FS/FILES/UI 일괄 교체 + QuizEngine.onTab/onServer)
├── switchTab(tab)       // 하위 호환 래퍼 ('ap'→ap1, 'db'→db1)
├── setHaMode(enable)    // 단일↔이중화 모드 토글 (localStorage 'haMode')
├── rc(input)            // 명령어 실행 진입점 (단일/파이프/리다이렉션 모두 quizHook 으로 QuizEngine 통지)
├── tokenize(str)        // 따옴표 인식 토크나이저 (따옴표 제거)
├── parsePipe(input)     // 따옴표 밖의 | 로 분할 → [{cmd,args}]
├── applyFilter(f,lines) // 파이프 필터 1단계 (grep/sort/uniq/wc/head/tail/less)
├── parseRedirect(input) / writeRedirect(red,texts)  // > >> 탐지 및 /tmp·홈에 기록
├── setSapState(server,on) / setDbState(server,on) / setAscsState(on) / setFault(name,on)   // 상태 변경 — 반드시 이 함수로만 (_stateChanged: 플래그·로그 덧붙임·퀴즈 동기화)
├── dbAvail() / dbRole(server) / replActive() / primaryHost()   // HSR 역할 기반 판정 (AP 의 DB 접속 가능 여부는 db1On 이 아니라 dbAvail())
├── simState(key)        // 퀴즈 판정용 상태 조회 (expect.key / goalState)
├── setRc(n)             // 명령이 종료 코드를 직접 지정 (echo $?)
├── apS(server,text,cls) // 타이머 콜백용 출력 (명령 실행 서버가 화면에 있을 때만)
├── getListeners(server) // LISTEN 포트 목록 (netstat/lsof/telnet 공용)
├── apInst() / srvFix(s) / hostInfo(host) / homeOf(user) / getEnvList()  // 서버별 값 헬퍼
├── adjFs(delta)         // 터미널 폰트 크기 조절
├── ap(text, cls)        // 한 줄 출력 (cls: su/er/wa/in/mu) — 파이프 처리 중엔 _capture 배열로 수집
├── rp(path)             // 경로 resolve (상대→절대, ~ 확장)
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
새명령어(args){            // args: 따옴표가 제거된 토큰 배열
  if(activeTab !== 'ap'){ ap('bash: 새명령어: command not found','er'); return; }
  ap('출력 내용', 'su');
},
```

- 새 명령은 `CMD_DOC`(08-runtime.js)에 사용법을 등록한다 (`--help`/`man` — 누락 시 behavior-test 실패).
- 기동 상태를 바꾸는 명령은 `sapOn=…` 직접 대입 금지 → `setSapState(_srv,true)` / `setDbState(_srv,false)` / `setAscsState()` / `setFault()` 사용.
- AP 에서 "DB 에 접속되는가"는 `db1On` 이 아니라 `dbAvail()` 로 판정한다 (테이크오버 후 Primary 가 DB2 일 수 있다).
  `setTimeout` 안에서는 실행 시점의 `activeServer` 를 `_srv` 로 캡처하고 출력은 `apS(_srv, …)`.
- 서버별로 달라지는 값(인스턴스명·NR·프로파일·호스트)은 `apInst()` / `HOST` / `srvFix()` 로 얻는다 (D00·s4happ01 하드코딩 금지).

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
<!-- 명령에 큰따옴표가 필요하면 반드시 &quot; 를 쓴다 (\" 는 HTML 속성을 끊어 SyntaxError) -->
<span onclick="rc('find /usr/sap -name &quot;*.log&quot;')">find *.log</span>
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
| v0.100 | 2026-07 | 투트랙 구조 전환 — 다중 파일 메인(css 1 + js 8) + `tools/build.py` 단일 파일 빌드 |
| v0.100 | 2026-12-31 | 개발 묶음 6종: 셸(명령 연결·awk/sed/cut·--help), 접근성(button·퀴즈 필터·완료 해설), 장애 주입 5종+`fault`, HSR 테이크오버/재등록, Host Agent·IPC·OS 점검 명령, 콘텐츠 검수(기동/정지·HANA 2.0 프로세스·systemd 유닛·빈 파일 0건) — 퀴즈 82 → 100, behavior-test 36 → 60 |
| v0.100 | 2026-12-31 | SAP for Me(aside) KBA 본문 재검수: `HDB info`·`ps` 데몬 행(`hdb.sap…`), `saposcol -s` 레이아웃, `disp+work` textstatus, `hdbnsutil -sr_state` 재작성, dispstatus RED 서술 정정 |
| v0.100 | 2027-01-02 | SAP 커널 패치 실습: 쓰기 가능한 파일시스템(`cp`/`mv`/`mkdir`/`rm`), `SAPCAR`·`saproot.sh`·`sapcpe`·`kernel`, 중앙/인스턴스 커널 디렉터리와 sapcpe 복사, sapuxuserchk s-bit — 퀴즈 100 → 105(T. 커널 패치), behavior-test 60 → 70 |
| v0.100 | 2026-12-31 | 전수 분석 이슈 11건 수정: 따옴표 인식 파서, 파이프 필터 실동작, 리다이렉션 실기록, HA 상태 레이스(setSapState/setDbState), 퀴즈 initialState 유실, 힌트 버튼 `\"` SyntaxError(10개), netstat/lsof 상태 연동, DB 사용자 s4hadm·커널 793 통일, AP2/DB2 전용 FS·`-nr` 검증, `behavior-test.mjs` + GitHub Actions CI |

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

> 외부 테스트 프레임워크는 없음. 아래 3종 + 브라우저 수동 확인으로 검증한다. (CI 가 동일 항목 자동 실행)

- [ ] 스모크 테스트 (`python .claude/skills/run-sap-bc-terminal/smoke.py`)
- [ ] 정적 리뷰 (`.\tools\codex-review.ps1 -ExpectedQuizCount 105` → No findings)
- [ ] 동작 테스트 (`node tools/behavior-test.mjs` → Failed: 0)
- [ ] 브라우저 수동 검증 (콘솔 에러 없음, 변경 동작 확인)
- [ ] 해당 없음

실행한 명령어:

```bash
# 명령어 추가
```
