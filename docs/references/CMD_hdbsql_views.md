# hdbsql M_ 시스템 뷰 / dpmon

## 기준 환경
SAP HANA 2.0 SPS 06+

## M_SERVICES 실제 컬럼 (공식 문서 확인)

공식 컬럼: SERVICE_NAME, PORT, SQL_PORT, COORDINATOR_TYPE, DATABASE_NAME

**⚠️ 현재 구현 차이점**:
- `ACTIVE_STATUS`, `PROCESS_ID`, `DETAIL` 컬럼은 공식 문서에 없음
- 시뮬레이터 편의상 추가한 컬럼 — 학습 목적으로 유지 가능
- `COORDINATOR_TYPE` 추가 권장 (MASTER/SLAVE 구분)

## M_DATABASES 실제 컬럼 (공식 문서 확인)

공식 컬럼: DATABASE_NAME, DESCRIPTION, ACTIVE_STATUS, ACTIVE_STATUS_DETAILS, OS_USER, OS_GROUP, RESTART_MODE

**✅ 현재 구현과 대체로 일치**

## M_DISK_USAGE 실제 컬럼 (공식 문서 확인)

공식 컬럼: USAGE_TYPE, USED_SIZE, TOTAL_SIZE

**✅ 현재 구현과 일치**

## M_BACKUP_CATALOG 실제 컬럼 (공식 문서 확인)

공식 컬럼: BACKUP_ID, ENTRY_TYPE_NAME, STATE_NAME, SYS_START_TIME, UTC_START_TIME

**⚠️ 현재 구현 차이점**: STATE_NAME 컬럼 추가 권장

## M_CONNECTIONS (공식 문서 확인)

공식 문서에서 확인 — 다수의 연결 모니터링 컬럼 포함  
**✅ 학습 목적의 현재 구현 유지 가능**

## M_SYSTEM_OVERVIEW

**⚠️ 공식 SAP HANA 문서에서 확인 불가**  
SAP HANA 2.0에서 존재하지 않거나 이름이 다를 수 있음.  
→ NotebookLM으로 실제 HANA Admin Guide에서 확인 필요

## dpmon (SAP for Me Note 본문 재검수 — 2026-12-31)

- 호출: `dpmon pf=<인스턴스 프로파일>` → **메뉴 방식** (Note 42074). 경로 예: `m`(menu) → `l`(work-process-admin-table, long) → `e`(snapshot) (KBA 3122914, 2640476)
- **NetWeaver 7.40 SP2 에서 dpmon 출력 형식이 바뀌었다** (Note 42074). 바뀐 뒤의 표 샘플은 Note 에서 찾지 못했다.
- 구형식 헤더 (Note 158061, 871059): `No Ty. Pid    Status  Cause Start Err Sem CPU   Time  Program  Cl Us`
- 변형 (Note 2190021): `No Type  Pid    Status  Cause Start Rstr  Err Time Cl  SemR SemL`
- 같은 정보를 sapcontrol 로 볼 때: `No, Typ, Pid, Status, Reason, Start, Err, Sem, Cpu, Time, Program, Client, User, Action, Table` (KBA 2791392 — `ABAPGetWPTable`, ✅ 구현 일치)

**⬜ 시뮬레이터의 dpmon** 은 메뉴 없이 표를 바로 출력하고 `Cause` 컬럼이 없으며 상단 배너(`DPMON — SID: …`)는 임의 표기다.
기준 커널(793)의 실제 화면은 Note 로 확인되지 않아 그대로 두었다. 이전 판의 "공식 문서 확인 / 컬럼 구조 일치" 서술은 근거(개인 블로그)가 약해 철회.

## 출처
- https://help.sap.com/docs/SAP_HANA_PLATFORM/4fe29514fd584807ac9f2a04f6754767/20c4f3a175191014b4a3e79aada4fd95.html (M_SERVICES)
- https://help.sap.com/docs/SAP_HANA_PLATFORM/4fe29514fd584807ac9f2a04f6754767/20a8437d7519101495a3fa7ad9961cf6.html (M_BACKUP_CATALOG)
- https://sapbasisinfo.com/blog/2018/04/26/find-active-hana-ports-via-sql-queries/
- https://itsiti.com/dpmon-work-process-monitoring/
