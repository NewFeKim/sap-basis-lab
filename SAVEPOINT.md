# SAVEPOINT — SAP Basis Training Terminal

> 새 세션 시작 시 팀장이 가장 먼저 읽는 파일.
> 커밋 또는 주요 작업 완료 시 갱신한다.

---

## 현재 상태

| 항목 | 값 |
|---|---|
| **앱 버전** | v0.100 |
| **작업 브랜치** | `fix/terminal-parsing-ha-state` (main 미병합 · 로컬 커밋 · 푸시/PR 전) |
| **최신 작업** | 전수 분석 이슈 11건 수정 + 동작 테스트/CI 도입 (2026-12-31) |
| **갱신 날짜** | 2026-12-31 |
| **검증** | build `--check` OK · smoke 48/48 (루트·dist) · codex-review No findings (루트·dist) · behavior-test 36/36 · 브라우저 수동 확인(콘솔 에러 없음) |
| **GitHub Pages** | 배포 중 — https://newfekim.github.io/sap-basis-lab/ |

---

## 마지막 세션에서 한 일 (2026-12-31)

폴더 전수 분석 → 가짜 DOM 하네스로 재현 확인 → `fix/terminal-parsing-ha-state` 브랜치에서 수정.

1. **명령행 파서 재작성** (`js/08-runtime.js`)
   - 따옴표 인식 토크나이저 — `find -name "*.log"`, `grep "ERROR" f` 가 빈 결과이던 문제 해결
   - 파이프: 출력 캡처 후 필터 순차 적용 (`grep -i/-v/-c/-n`, `sort`, `uniq`, `wc`, `head`, `tail`, `less`). 미지원 필터는 오류 표시
   - 리다이렉션: SQL 의 `>`·`<password>` 오탐 제거, `/tmp`·홈에 실제 기록
2. **힌트 버튼 10개 SyntaxError 수정** (`index.html`) — `onclick` 안의 `\"` 가 HTML 속성을 끊어
   `find *.log`·`hdbsql` 8종·`hdbcons` 버튼이 브라우저에서 동작하지 않았음 → `&quot;`
3. **HA 상태 레이스 수정** — `setSapState`/`setDbState` 도입 (서버별 플래그가 단일 진실 원천, `_syncActiveFlags`).
   정지 직후 서버를 전환해도 명령을 실행한 서버에만 반영, 타이머 출력은 `apS` 로 해당 서버 화면에만
4. **퀴즈 엔진** — initialState 를 서버 전환 "후" 적용(DB 탭에서 AP 퀴즈 시작 시 유실되던 문제),
   일반 퀴즈는 AP1/DB1 로 정렬, 현재 서버 탭 재클릭도 퀴즈에 통지(HA005 1단계 진행 불가 해결), state 단계 즉시 통지
5. **상태 ↔ 출력 일관성** — `getListeners()` 로 `netstat`/`lsof`/`telnet` 통일, 정지 시 `GetProcessList` 는 GRAY/Stopped,
   `ps` 는 실제 프로세스명(`dw.sapS4H_D00` 등)·sapstartsrv 상시 표시
6. **콘텐츠 정합성** — DB OS 사용자 `s4hadm` 통일, 커널 793 통일, `disp+work` 중복 핸들러 제거,
   hdbcons/hdbnsutil 복제 모드 SYNC 통일, Q009(grep dw)·Q017(DB 탭)·Q058(messages 에 error 라인) 정정
7. **AP2/DB2** — 전용 파일시스템 파생(`FS_AP2`/`FS_DB2`), 인스턴스 D01/NR 01·포트 3201/3301, `sapcontrol -nr` 검증,
   Secondary `hdbsql` 접속 거부
8. **기타** — `echo`·`cd ~`·`/root`·`/etc/passwd`, `ls -l` 난수 제거, localStorage 안전 래퍼, 빈 디렉터리 등록
9. **검증 체계** — `tools/behavior-test.mjs`(33개: 퀴즈 82개 완주·힌트 버튼 전수 포함), `.github/workflows/ci.yml`,
   `codex-review.mjs` 인자 검증, `.gitattributes` 에 mjs/yml LF, `LICENSE`(MIT) 추가
10. **문서** — CLAUDE.md(파일 맵·핵심 함수·검증 절차), developer.md(단일 파일 전제 제거), README, SKILL.md

11. **참고 문서 검수** — SAP for Me 는 aside 에서 미로그인(Sign In 화면)이라 사용 중단, `sap-cloud-alm` Note 검색 +
    KBA 공개 프리뷰 + help.sap.com 으로 확인. 정지 시 GRAY/Stopped(KBA 3800178/1984140), NIECONN_REFUSED(KBA 1916333),
    프로세스명 dw/ms/ig.sap…(KBA 2525902), Secondary hdbsql -10709(KBA 3562151) 근거 확보.
    `saposcol` 을 문서 기준으로 재작성(Host Agent 소속, -d=dialog 모드). 결과는 `docs/references/CMD_*.md` 에 기록
    - 미확인으로 남은 것: `enq.sap…`/`hdb.sap…` 표기, saposcol 7.22 버전 문자열, dispstatus RED 존재 여부 → 아래 12 에서 해소
12. **SAP for Me 본문 재검수 (aside 로그인 상태)** — KBA·Note 본문으로 ⬜ 항목 확인 후 반영
    - `enq.sap<SID>_<INST>` (Note 2501860, KBA 3326532) 확인 — 코드 유지. HANA 데몬은 `…/trace/hdb.sap<SID>_HDB<NR>` (KBA 2095794):
      `ps` 에 전체 경로·`sapstart` 부모 추가, **`HDB info` 를 실제 `ps fx` 트리 형식으로 재작성**(정지 시에도 동작)
    - dispstatus 는 GRAY/GREEN/YELLOW/RED 4종 (KBA 3601681) — "RED 는 비표준" 서술 정정. RED 는 HANA 서비스 기동 실패에서 발생
    - `saposcol -s` 를 KBA 1439391 레이아웃으로, `-v`/usage 문구 교정. x86_64·7.22 버전 문자열은 여전히 추정
    - `disp+work` textstatus: 정상 `Running, Message Server connection ok, Dialog Queue time: 0.00 sec`, DB 정지 YELLOW
      `DB connect without progress […]` (근거 없는 `Waiting for DB` 제거)
    - `hdbnsutil -sr_state` 를 KBA 3193844/3110398 + help.sap.com 형식으로 재작성(오프라인 `online: false`)
    - `dpmon` 은 7.40 SP2 이후 형식 샘플이 Note 에 없어 미변경. behavior-test 33 → 36

---

## 다음 우선순위 작업

### 완료 확인 — Phase 3 선행 개발
- [x] `diskFullSim` / `memLowSim` 시뮬레이션 토글 — 이미 구현 완료
  - `df`/`free`/`top`/`vmstat` 모두 분기 구현
  - Q053/Q054 (`diskFull:true`), Q055/Q056 (`memLow:true`) 연결 완료
  - `QuizEngine._complete()`/`abort()` 자동 해제 구현

### 완료 — OS 명령어 보완 (커밋 3b5efd7)
- [x] `telnet <host> <port>` — sapOn/dbOn 연동 포트 연결성 확인
- [x] `journalctl -e` / `journalctl -u <service>` — AP/DB 탭별 systemd 저널
- [x] `/etc/resolv.conf` — AP/DB 양쪽 추가 (corp.com DNS)
- [x] `alert_s4hdb01.trc` — HANA alert trace 파일 (메모리 경보 시나리오)

### 완료 — 퀴즈 콘텐츠 정확도 (커밋 65cd124)
- [x] hdbcons 실행/퀴즈 힌트에 "프로덕션 주의" 경고 문구 추가
- [x] hdbbackupcheck 명령어 추가 (암호화 백업 무결성 검증, SAP Note 2165194)

### 1순위 — 브랜치 마무리
- [ ] `fix/terminal-parsing-ha-state` 푸시 → PR 생성 → Codex 리뷰 → (사용자) 머지
- [ ] 머지 후 GitHub Actions CI 첫 실행 결과 확인

### 2순위 — 실제 SAP 환경 출력 샘플 수집
- [ ] NotebookLM 워크플로우 통해 실제 명령어 출력 샘플 확보
  - 대상: sapcontrol GetProcessList(정지 상태 포함), hdbnsutil -sr_state, tp showbuffer, ps 프로세스명, saposcol
  - 방법: 서칭자 서브에이전트 → docs/references/ 저장 → js/ 소스 반영

### 3순위 — 남은 개선 후보 (CLAUDE.md "남은 작업 후보" 참조)
- [ ] DB2(Secondary) 전용 출력 확대, `;`/`&&` 명령 연결, 접근성(키보드 포커스), 출력 DOM 상한
- [ ] 내용 없는 파일 채우기 (AP 42개 / DB 28개), 루트 구 문서 정리

---

## 주요 아키텍처 결정사항

| 결정 | 이유 |
|---|---|
| **투트랙 구조 (2026-07 실행)** — 메인=다중 파일(css/+js/01~08), 단일 파일=build.py 산출물(dist/) | 유지보수성 + 파일 하나 배포 병행. 산출물은 기존 단일 파일과 바이트 동일 검증 완료 |
| 줄바꿈 LF 고정 (.gitattributes) | build.py 바이트 동일성 보장, CRLF 경고 제거 |
| Vanilla JS (라이브러리 금지) | 외부 의존성 없이 파일 하나로 완결 |
| startsap/stopsap 코드 유지 | 레거시 명령어 학습용; 단 deprecated 경고 출력 및 퀴즈는 sapcontrol 권장 |
| tp 세션 버퍼 (`window._tpBuffer`) | addtobuffer 후 showbuffer 일관성 보장 |
| APP_VERSION 상수 | 배너/타이틀/서브텍스트 한 곳에서 관리 |
| HA mode: activeServer 상태변수 | ap1/ap2/db1/db2 독립 플래그로 4-서버 토폴로지 시뮬레이션 |
| 기동 상태는 `setSapState`/`setDbState` 로만 변경 | 서버별 플래그가 단일 진실 원천 — 화면용 `sapOn`/`dbOn` 은 파생값. 비동기 타이머·서버 전환 레이스 방지 |
| AP2/DB2 파일시스템은 파생 생성 | AP1/DB1 데이터 한 벌만 유지보수하고 호스트·인스턴스명만 치환 (`_toAp2`/`_toDb2`) |
| 파이프는 출력 캡처(`_capture`) 후 필터 | DOM 숨김 방식 대신 행 배열을 변환 — 다단계·`wc`·`head` 가 실제 셸과 같은 결과 |
| 동작 테스트는 Node `vm` + 가짜 DOM | 무의존성 원칙 유지하면서 명령·퀴즈 동작을 CI 에서 검증 |

---

## 파일 구조 요약

```
sap-bc-terminal/
├── index.html              ← 마크업 + css/js 참조 (다중 파일 메인)
├── css/terminal.css
├── js/01-state.js … 08-runtime.js   ← 소스 (파일 맵: CLAUDE.md)
├── dist/index.html         ← 단일 파일 빌드 산출물 (직접 수정 금지)
├── tools/
│   ├── build.py            ← 다중 파일 → dist 병합 (--check)
│   ├── codex-review.mjs/.ps1  ← 정적 리뷰
│   └── behavior-test.mjs   ← 동작 테스트 (가짜 DOM)
├── .github/workflows/ci.yml ← push/PR 검증
├── CLAUDE.md               ← 팀장 지침
├── SAVEPOINT.md            ← 이 파일 (세션 재개 기준점)
├── AGENTS.md               ← Codex 리뷰어 역할 정의
├── LICENSE                 ← MIT
├── .claude/
│   ├── agents/  (searcher.md / planner.md / developer.md)
│   └── skills/run-sap-bc-terminal/  (SKILL.md, smoke.py — 48 checks)
└── docs/
    ├── references/
    └── scenarios/
```

---

## 버전 이력

| 버전 | 날짜 | 핵심 내용 |
|---|---|---|
| v1 | 2026-05-07 | MVP: SAP 기본 명령어 15개 |
| v2 | 2026-05-07 | grep/tail -f/find/vi/less/netstat/lsof, 파이프 실제 동작 |
| v3 | 2026-05-08 | DB 서버 탭 (HANA), HDB/hdbsql/hdbcons/hdbbackupdiag |
| v0.100 | 2026-06-03 | 버전 관리 도입, 신규 명령어 9개, Agent 구조, Codex 통합 |
| v0.100 | 2026-06-03 | HA 이중화 구조 (AP1/AP2/DB1/DB2), 퀴즈 77개 |
| v0.100 | 2026-06-04 | HA 퀴즈 개선 (haHint/onServer), HA001~HA005 신규 (82개 총) |
| v0.100 | 2026-06-05 | 퀴즈 sapcontrol 정확도, README 메인테이너 리브랜딩, smoke test 48체크 |
| v0.100 | 2026-06-30 | Q073/Q074 조기완료 버그픽스, dispstatus RED→YELLOW, hdbnsutil online 라인, 문서 현행화 |
| v0.100 | 2026-07 | 투트랙 구조 전환 (다중 파일 메인 + build.py 단일 파일) |
| v0.100 | 2026-12-31 | 전수 분석 이슈 11건 수정, 따옴표 인식 파서, HA 상태 setter, AP2/DB2 FS, behavior-test + CI |

> 버전 체계: v1~v3은 프로토타입 마일스톤, 2026-06-03부터 APP_VERSION(v0.x) 체계.
> v1.0 = 출력 전면 검수 완료 시점 (상세: CLAUDE.md 변경 이력 각주)

---

*갱신: 2026-12-31 / 브랜치: fix/terminal-parsing-ha-state*
