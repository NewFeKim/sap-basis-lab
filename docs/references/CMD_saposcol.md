# CMD_saposcol — OS Collector (SAP Host Agent)

> 검수일 2026-12-31. 1차 help.sap.com 공개 문서, 2차 aside 로 SAP for Me 에 로그인된 상태에서 Note/KBA 본문 확인.

## 핵심 사실
- saposcol 은 SAP 커널이 아니라 **SAP Host Agent(7.22)** 에 포함되며 Host Agent 가 시작/정지한다.
  → SAP 인스턴스 기동 여부와 무관하게 동작 (Note 3061366 — 7.22 의 첫 Host Agent 는 PL 52)
- `-l`/`-k` 는 사실상 obsolete — saposcol 은 Host Agent 로만 시작/정지해야 한다 (KBA 2180367)
- `saposcol -k` 는 shared memory 에 종료 메시지를 넣고 collector 종료를 기다린다 (Note 1498165)

## 옵션
| 옵션 | 의미 | 근거 |
|---|---|---|
| `-l` | Start OS Collector | KBA 1630624 usage, Note 548699 |
| `-k` | Stop OS Collector | KBA 1630624 |
| `-s` | OS Collector Status | KBA 1630624 |
| `-d` | **OS Collector Dialog Mode** — `help` 로 명령 목록, `stat` 로 상태/트레이스 레벨, `exit` 로 종료 | Note 548699, KBA 2179983 |
| `-v` | 버전 | KBA 2932766 예시 출력 |
| `-m` | 직전 수집 주기에 모은 데이터 출력 | KBA 2179983 |
| `-o` | shared memory 의 수집 데이터 | KBA 2180367, Note 1102124 |
| `-c` | shared memory 데이터 삭제 | help.sap.com |

## `saposcol -s` 레이아웃 (KBA 1439391 의 샘플 구조 — 원문은 Windows · COLL 21.02, 값은 자리표시자로 대체)
```
Collector Versions :
  running : <버전 문자열>
  dialog  : <버전 문자열>
Shared Memory       : attached
Number of records   : <n>
Active Flag         : active (01)
Collector PID       : <pid>
Collector           : running
Start time coll.    : <일시>
Current Time        : <일시>
Last write access   : <일시>
Last Read  Access   : <일시>
Collection Interval : <n> sec (next delay).
Trace level             : <n>
Collector in IDLE - mode ? : NO
```
- 점검 포인트: `Last write access` 가 `Current Time` 보다 `Collection Interval` 이상 뒤처지면 안 된다 (KBA 2179983)

## 버전 문자열
- 형식: `COLL xx.yy zzz - <플랫폼별 부분>` — 플랫폼 독립 부분이 `COLL xx.yy zzz` (Note 918279)
- Linux 예시(721, IBM Power): `SAPOSCOL version  COLL 22.11 721 - v2.47, IBM Power with Linux (little endian), 2020-04, 64 bit, single threaded, Non-Unicode` (KBA 2932766)
- 7.22 의 Linux saposcol 버전: Host Agent 7.22 PL 52 = v2.49 … PL 61 = v2.52 (Note 2240028)

## 시뮬레이터 반영
- **✅** 옵션 의미, `-s` 레이아웃(KBA 1439391), `-v` 접두 `SAPOSCOL version`, usage 문구, SAP 정지와 무관하게 동작
- **⬜ (추정)** x86_64 · 7.22 의 정확한 버전 문자열 — Note 에 없음. 시뮬레이터 값
  `COLL 22.11 722 - v2.52, AMD/Intel x86_64 with Linux, 2023-06, 64 bit, single threaded, Non-Unicode` 는 위 근거를 조합한 것
  (`22.11`, 플랫폼 문구, 날짜는 추정). `-s` 의 `Operating System` 행은 help.sap.com 구판 문서 기준이며 KBA 샘플에는 없다.
- **⬜** `-l`/`-k` 성공 시 콘솔 문구, `-d`/`-m` 의 실제 출력 형식 — Note 에 샘플 없음. 시뮬레이터는 요약 스냅샷

## 출처
- SAP Note 548699 (FAQ: OS collector SAPOSCOL), 918279, 1102124, 1498165, 2240028, 3061366
- KBA 1439391, 1630624, 2179983, 2180367, 2932766
- https://help.sap.com/SAPHELP_SCM700_EHP02/helpdata/EN/49/99b6e09282423be10000000a421938/content.htm
