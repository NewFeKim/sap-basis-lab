# CMD_saposcol — OS Collector (SAP Host Agent)

> 검수일 2026-12-31. help.sap.com 공개 문서 기준. SAP for Me 는 미로그인으로 열람하지 못함.

## 핵심 사실
- saposcol 은 SAP 커널이 아니라 **SAP Host Agent(7.22)** 에 포함되며 Host Agent 가 시작/정지한다.
  → SAP 인스턴스 기동 여부와 무관하게 동작 (Note 3061366 SAP Host Agent 7.22, Note 2240028 Linux 패치 요약)
- OS 프롬프트에서 직접 시작/정지하는 것은 권장되지 않음 (Host Agent 로 제어)

## 옵션 (help.sap.com "Controlling SAPOSCOL from the Operating System")
| 옵션 | 의미 |
|---|---|
| `-l` | collector 시작 |
| `-k` | collector 정지 |
| `-s` | collector 상태 표시 |
| `-v` | collector 버전 표시 |
| `-d` | **dialog 모드** (대화형) — 상세 조회 옵션이 아님 |
| `-m` | shared memory 의 현재 데이터 표시 |
| `-o` | shared memory 의 수집 데이터 전체 표시 |
| `-c` | shared memory 데이터 삭제 |
| `-h` | 옵션 도움말 |

## `saposcol -s` 상태 리포트 구조 (help.sap.com "Displaying the Collector Status")
`Status report ----` 헤더 아래에 다음 항목이 나온다:
`Versions of collectors` (running / dialog 두 줄 — 서로 다르면 구버전 collector 가 떠 있는 것),
`Shared Memory attached`, `Number of records`, `Active Flag active (01)`, `operating system`,
`collector PID`, `Collector running`, `starttime coll.`, `collecting intervall`, `Collector in IDLE - mode ?`

## 시뮬레이터 반영
- **✅** 옵션 의미(-l/-k/-s/-v/-d/-m/-o), 상태 리포트 항목 구성, SAP 정지와 무관하게 동작
- **⬜ (추정)** 7.22 의 버전 문자열 `COLL 22.10 722 - AMD/Intel x86_64 with Linux` — 형식만 문서/커뮤니티 예시(720) 기준, 정확한 값 미확인
- **⬜** `-d`/`-m` 의 실제 출력 형식 — 시뮬레이터는 요약 스냅샷

## 출처
- https://help.sap.com/SAPHELP_SCM700_EHP02/helpdata/EN/49/99b6e09282423be10000000a421938/content.htm
- https://help.sap.com/saphelp_46c/helpdata/en/c4/3a6c67505211d189550000e829fbbd/content.htm
- SAP Note 3061366, 2240028 / KBA 2763665 (제목·요약 기준)
