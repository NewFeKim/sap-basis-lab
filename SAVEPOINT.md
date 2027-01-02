# SAVEPOINT — SAP Basis Training Terminal

> 새 세션 시작 시 팀장이 가장 먼저 읽는 파일.
> 커밋 또는 주요 작업 완료 시 갱신한다.

---

## 현재 상태

| 항목 | 값 |
|---|---|
| **앱 버전** | v0.100 |
| **작업 브랜치** | `feat/kernel-patch` — `feat/faults-takeover-shell-a11y`(PR #3) 위에 쌓음. 아래 두 브랜치는 푸시·PR 완료(미병합): `fix/terminal-parsing-ha-state` = PR #2 → main, `feat/faults-takeover-shell-a11y` = PR #3 → fix 브랜치 |
| **최신 작업** | SAP 커널 패치 실습 (쓰기 가능한 FS · SAPCAR/saproot.sh/sapcpe · 퀴즈 T001~T005) — 2027-01-02 |
| **갱신 날짜** | 2027-01-02 |
| **규모** | 명령 103개 · 퀴즈 105개(단일 95 + HA 전용 10 · 초급 52 / 중급 30 / 고급 23) |
| **검증** | build `--check` OK · smoke 48/48 (루트·dist) · codex-review No findings (루트·dist, 기대값 105) · behavior-test 70/70 · 브라우저 확인(콘솔 에러 없음) |
| **GitHub Pages** | 배포 중 — https://newfekim.github.io/sap-basis-lab/ |

---

## 커널 패치 실습 (2027-01-02, `feat/kernel-patch`)

- **쓰기 가능한 파일시스템** — `cp`/`mv`/`mkdir`/`rm` (04-core.js `fsCopy`·`fsRemove`·`fsMkdir`·`fsGlob`, 허용 영역 `fsCanWrite`). 처음 바꾸기 직전 상태를 저장해 `fsReset()` 으로 복원
- **커널 상태** — `kdirs{경로:{exe,db}}`: 중앙(`/sapmnt/S4H/exe/uc/linuxx86_64`, `SYS/exe/run`·`SYS/exe/uc/linuxx86_64` 는 같은 배열을 가리키는 링크) / 인스턴스(`D00/exe`). 커널 파일을 복사·이동하면 레벨이 따라간다(`kMerge`)
- **명령** — `SAPCAR -xvf/-tvf`, `./saproot.sh S4H`(root), `sapcpe pf=…`, `kernel status|reset|break`, `sapcontrol StopService`, `ls -l <파일>`
- **기동 연동** — 인스턴스 기동 때 `kernelStart()` 가 sapcpe 복사 + 판정(불완전한 커널이면 기동 실패), `kernelNotes()` 가 경고(한쪽만 적용 · sapuxuserchk s-bit 상실). `work/sapcpe.log` 생성
- **버전 출력 연동** — `disp+work -version`(경로로 실행하면 그 디렉터리의 레벨), `GetVersionInfo`, `sappfpar`, `saphostctrl`, `sapmanifest.mf`
- **프로파일 정정** — D00 의 `DIR_CT_RUN`/`DIR_EXECUTABLE` 을 표준 값으로, `Execute_00 = immediate $(DIR_CT_RUN)/sapcpe…` 추가 (Note 1104735)
- **퀴즈** T001~T005 (범주 `T. 커널 패치`), `initialState.kernel`, `simState('kernel.*')`
- **근거** — SAP for Me 조사 3회(Note 19466·1104735·2350788·927637·39876, KBA 1957798·3844459·3446056·2573122·2465715·3170377). 미확보 항목은 `docs/references/CMD_kernel_patch.md`
- **알려진 한계** — AP2·ASCS01 은 기준 버전 고정. `StopService` 뒤 `journalctl` 은 장애 주입(startsrvDown)과 같은 "killed" 행을 보인다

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


### 이어서 한 일 — 개발 묶음 6종 (`feat/faults-takeover-shell-a11y`, 2026-12-31)

사용자가 승인한 6개 묶음을 순서대로 구현. 근거는 aside 로 SAP for Me(로그인 상태) KBA·Note 본문을 조사해 `docs/references/` 에 기록.

| 커밋 | 묶음 | 내용 |
|---|---|---|
| `0a018a8` | 4. 셸 현실감 | `;` `&&` `||` 연결, `$?`, 파이프 필터 `cut`/`sed`/`awk`, `--help`/`man`(`CMD_DOC`), 경로 실행, 출력 DOM 상한 |
| `07fc8cc` | 6. 접근성·학습 경험 | 클릭 요소 94개를 `<button>` 으로, aria 속성, 퀴즈 검색·난이도·미완료 필터, 완료 해설, Star 버튼이 퀴즈 버튼을 가리던 문제 수정 |
| `5e39e1a` | 1. 장애 주입 + 2. HSR 테이크오버 | 상태 모델(`ascsOn`·`faults`·`srRole`·`LOG_OVERLAYS`·`_stateChanged`), 장애 5종, `fault` 명령, `-sr_takeover`/`-sr_register`, 복제 상태 스크립트, 퀴즈 F001~F008·HA006~HA010 |
| `d66069b` | 3. 누락 명령군 | Host Agent, `ipcs`/`cleanipc`, `mount`/`lsblk`/`ip`/`ulimit`/`sysctl`/`crontab`/`rpm`/`which`, 이동 별칭, 퀴즈 S001~S005 |
| `f7cbba6` | 5. 콘텐츠 검수 잔여 | `sapcontrol` 나머지 함수 형식, 프로파일·트레이스 내용 채우기("파일 내용 없음" 0건), `file` 명령 |
| (이 커밋) | 문서 | 참고 문서·시나리오 명세·CLAUDE.md·README·SAVEPOINT, 상태 확인 단계 즉시 통과 |

이번에 바로잡은 기존 오류(근거 확보 후 수정)
- `sapcontrol Start/Stop` 이 진행 줄을 출력하던 것 → 실제로는 `OK` 만 반환(비동기)
- 메시지 서버 포트 3600/8100 → ASCS01 이므로 3601/3901/8101
- HANA 프로세스에 `hdbstatisticsserver` 가 있던 것 → HANA 2.0 에는 없음, `hdbcompileserver` 추가
- systemd 유닛 `hdbdaemon`·`sapstartsrv_S4H_00` → 실제는 `SAP<SID>_<NR>.service`
- HANA 트레이스 위치 `/usr/sap/S4H/HDB00/trace` → `/usr/sap/S4H/HDB00/<host>/trace` (예전 경로는 `rp()` 가 연결)
- `/sapmnt`·`/usr/sap/trans` 가 로컬 디스크로 표시되던 것 → NFS (CLAUDE.md 기준과 일치)
- `startsap`/`stopsap`/`HDB start`/`HDB stop`/`R3trans -d`/`lgtst`/`sappfpar`/`tp` 출력을 KBA 형식으로

작업 중 사고 1건 (복구 완료): 파일 수정 스크립트가 "쓰기 모드로 연 뒤 내용을 계산"하는 구조라 계산이 실패하자
`js/03-data-db.js` 가 빈 파일이 됨 → `git checkout` 으로 직전 커밋 상태로 복구하고 "계산 후 쓰기"로 바꿔 재적용. 유실 없음.

SAP for Me 조사 메모: 조사 3건을 병렬로 돌리자 서버가 "too many requests" 로 요청을 거부하기 시작함 — 다음에는 한 번에 1~2건만.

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

### 1순위 — 브랜치 마무리 (사용자 결정 대기)
- [ ] 푸시가 막혀 있음: `gh` 토큰에 `workflow` 권한이 없어 `.github/workflows/ci.yml` 이 포함된 푸시가 거부됨
      → 사용자가 `gh auth refresh -h github.com -s workflow` 실행 후 푸시. (2026-12-31 사용자가 "일단 보류"로 결정)
- [ ] 푸시 순서: `fix/terminal-parsing-ha-state` → PR, 이어서 `feat/faults-takeover-shell-a11y` (fix 위에 쌓은 브랜치)
- [ ] 머지 후 GitHub Actions CI 첫 실행 결과 확인

### 2순위 — 근거 미확보(⬜) 항목 검수
- [ ] `docs/references/CMD_*.md` 의 ⬜ 항목 — Note 에 샘플이 없는 것은 실환경 출력이 필요 (README Contribution 섹션에 요약)
- [ ] 교육용으로 구성한 장애 트레이스(HANA indexserver 실패 원인 등)를 실제 사례 KBA 로 교체

### 3순위 — 남은 개선 후보 (CLAUDE.md "남은 작업 후보" 참조)
- [ ] ASCS/ERS 이중화·클러스터(pacemaker), DB2(Secondary) 전용 출력 확대
- [ ] `xargs`·`tr`·명령 치환 등 셸 기능, `ls` 다중 경로
- [ ] 영어 지원 여부 결정, 루트 구 문서 정리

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
| 상태 변경은 `_stateChanged()` 한 곳으로 | `setSapState`/`setDbState`/`setAscsState`/`setFault` 가 화면 플래그·로그 덧붙임·퀴즈 통지를 한 번에 — 명령마다 따로 챙기지 않는다 |
| 장애는 "플래그 + 로그 덧붙임(`LOG_OVERLAYS`)" | 장애마다 전용 출력 분기를 만들지 않고, 모든 명령이 같은 상태를 읽게 해 서로 어긋나지 않는다. 해제하면 파일이 원래대로 |
| HSR 은 역할 모델(`srRole`) | "DB1=Primary" 고정 가정을 없애 테이크오버·재등록을 표현. AP 의 DB 접속은 `dbAvail()` 로 판정 |
| 시뮬레이터가 덧붙이는 설명은 괄호 친 회색 줄 | 실제 출력과 교육용 안내를 구분 — 실제 명령이 내지 않는 문구를 실제처럼 보이게 하지 않는다 |
| 근거 없는 출력은 ⬜ 로 기록 | `docs/references/CMD_*.md` 에 근거(KBA/Note 번호)와 미확인 항목을 함께 남겨 v1.0 검수 기준으로 삼는다 |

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
