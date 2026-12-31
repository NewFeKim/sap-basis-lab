# SAP Host Agent · IPC · 기타 도구 출력 형식

> 검수일 2026-12-31. aside 로 SAP for Me 에 로그인된 상태에서 Note/KBA 본문 확인. 형식 확인용 최소 발췌.

## saphostexec (`/usr/sap/hostctrl/exe/saphostexec`)
| 옵션 | 출력 | 근거 |
|---|---|---|
| `-status` | `saphostexec running (pid = <pid>)` / `sapstartsrv running (pid = <pid>)` / `saposcol running (pid = <pid>)` | KBA 2665681, Note 1707012 |
| `-version` | 첫 줄 `/usr/sap/hostctrl/exe/./saphostexec: 722, patch <n>, changelist <n>, linuxx86_64, opt (EXT) (<date>)` | KBA 3415455, 2970381 |
| `-restart` | `saphostexec is already running (pid=<pid>). Stopping...-> Start /usr/sap/hostctrl/exe/saphostexec pf=… <-` / `start hostcontrol using profile …` | KBA 2515066, Note 3152010 |

- **⬜** `-version` 의 "SAPHOSTAGENT information" 블록은 721(AIX) 샘플만 확인 (KBA 2459354) — 722 Linux 블록은 같은 구성으로 추정

## saphostctrl
- `-function ListInstances` → ` Inst Info : <SID> - <NR> - <host> - <커널 릴리스>, patch <n>, changelist <n>` (KBA 1831200)
- `-function ListDatabases` → `Instance name: HDB00, Hostname: <host>, Vendor: HDB, Type: hdb, Release: <ver>` / `Database name: <DB>, Status: <Running|Error>` (Note 2518569)
- `-function GetDatabaseStatus -dbname <DB> -dbtype hdb` → `Database Status: <…>` / `Component name: hdbindexserver (HDB Indexserver-<SID>), Status: Running (Running)` … (KBA 2629520)
- **⬜** ABAP 인스턴스의 ListInstances 샘플, HANA 인스턴스의 커널 릴리스 표기(시뮬레이터는 753)는 미확인

## cleanipc / ipcs
- 구문 `cleanipc <NR> remove` (Note 17108 "Shared memory still present, startup fails")
- **실행 중인 인스턴스에 쓰면 애플리케이션 서버가 죽는다** (KBA 1827388, 2822478)
- **⬜** `cleanipc` 의 실제 출력 형식(머리말·표·`Number of IPC-Objects`)은 Note 에 없음 → 시뮬레이터는 요약 2줄
- `ipcs` 는 표준 Linux 형식. SAP 인스턴스의 키 = 10000 + NR×100 + 번호 (일반적으로 알려진 규칙 — Note 근거는 확보하지 못함)

## sappfpar
- `check`: `==   Checking profile:     <path>` / `==   SAP Release <n>` / `==   SAP Patch <n>` / `==   System ID 390 (AMD/Intel x86_64 with Linux)` (KBA 3621283),
  메모리 요약 `Shared memory....................:` … `Total, worst case requirement.....:` (KBA 3385361), 끝 `Errors detected..................:` / `Warnings detected................:` (KBA 2178448)
- 단일 조회 `sappfpar <param> pf=<profile>` 는 **값만** 출력 (Note 2322033). 예전 시뮬레이터의 `-v` 옵션은 실제 구문이 아니다(호환용으로만 받음).

## lgtst
`lgtst -H <mshost> -S <msserv>` (Note 2576243):
```
list of reachable application servers
-------------------------------------
[<host>_<SID>_<NR>] [<host>] [<ip>] [sapdp<NR>/tcp] [32<NR>] [DIA UPD BTC SPO UP2 ICM ]
list of selectable logon groups with favorites
------------------------------------------------
[PUBLIC] [<ip>] [32<NR>] [<release>]
```
- **⬜** 메시지 서버 접속 실패 시의 오류 문구는 미확인

## disp+work -version
- 블록 구성 (Note 2293782, 753): `disp+work information` / `kernel release` / `kernel make variant` / `compiled on` / `compiled for 64 BIT` / `compilation mode UNICODE` / `compile time` / `update level` / `patch number` / `source id` / `RKS compatibility level`
- `compiled on Linux GNU SLES-<n> x86_64 cc<ver> for linuxx86_64` (KBA 3032720)
- **⬜** 793 의 실제 블록은 Note 에 없음 — 같은 구성에 값만 맞춤

## tp
- 버전 줄 `This is tp version 381.584.54 (release 793, unicode enabled)`, 종료 `tp finished with return code: <n>` / `meaning:` / `  Everything OK` (KBA 3645910, 2490101)
- `tp connect` 성공: `Connection to Database of <SID> was successful.` (Note 47316)
- `tp addtobuffer`: `Addtobuffer successful for <request>` (Note 72892), 실패 `Addtobuffer failed for <request>.` (KBA 2262936)
- **⬜** `tp showbuffer` / `tp import … client=` 의 콘솔 출력 샘플은 Note 에 없음

## startsap / stopsap (deprecated — SAP Note 809477, KBA 1763593)
startsap (KBA 2274077, 1762827 — SAP ASE 시스템의 샘플):
```
Checking <SID> Database
Database is running                      ← 접속 불가 시: Database is not available via R3trans
Starting Startup Agent sapstartsrv
OK
Instance Service on host <host> started
starting SAP Instance <INST>
Startup-Log is written to /home/<sid>adm/startsap_<INST>.log
<path>/sapcontrol -prot NI_HTTP -nr <NR> -function Start
Instance on host <host> started
```
stopsap (KBA 2562274, 2185595): `stopping the SAP instance <INST>` / `Shutdown-Log is written to …` / `…/sapcontrol -prot NI_HTTP -nr <NR> -function Stop` / `Instance on host <host> stopped` / `Waiting for cleanup of resources`
- **✅ 반영**. **⬜** HANA 기반 시스템의 샘플은 없음(같은 스크립트라 형식은 동일하다고 봄)
