# SAP 커널 패치 — 절차·명령 출력 근거

> 조사: 2027-01-02, SAP for Me(aside) Note/KBA 본문. ✅ = Note 본문에서 확인, ⬜ = 근거 미확보(추정 또는 교육용 구성).
> 시뮬레이터 구현: `js/04-core.js`(쓰기 가능한 FS · 커널 상태), `js/05-commands.js`(SAPCAR · saproot.sh · sapcpe · kernel · cp/mv/mkdir/rm)

## 1. 절차

| 항목 | 근거 | 상태 |
|---|---|---|
| 패치를 임시 디렉터리에 풀기 → SAP 시스템과 sapstartsrv 정지 → 커널 디렉터리 백업 → 풀어 둔 파일을 커널 디렉터리로 복사 → 기동 | Note 19466 §4.2 | ✅ |
| 커널 디렉터리 = `/usr/sap/<SID>/SYS/exe/run` → `/sapmnt/<SID>/exe/<uc\|nuc>/<플랫폼>` 심볼릭 링크 | Note 19466 §4.2 | ✅ |
| SAPEXE.SAR(DB 독립) + SAPEXEDB.SAR(DB 의존)를 함께 적용해야 커널 전체가 갱신된다 | Note 19466 §1·§3.1, Note 2350788 | ✅ |
| 패치 레벨: 100·200·300 = SP Stack Kernel, 그 사이 = 핫픽스. 파일명 `<이름>_<레벨>-<GUID>.SAR` | Note 19466 §2.2·§3 | ✅ |
| 기동 때 sapcpe 가 중앙 디렉터리(DIR_CT_RUN) → 인스턴스 디렉터리(DIR_EXECUTABLE)로 복사 | Note 19466 §4.2, Note 1104735 | ✅ |
| 프로파일의 `Execute_00 = immediate $(DIR_CT_RUN)/sapcpe$(FT_EXE) pf=$(_PF)` | Note 1104735 | ✅ |
| 중앙 디렉터리는 시스템이 돌고 있어도 풀 수 있다(실행 중인 프로그램은 로컬 exe 에서 로드). 단 재기동 전에 다른 애플리케이션 서버를 띄우면 안 된다 | Note 2350788 | ✅ |
| sapstartsrv 가 sapcpe 를 자기 기동 때도 실행하는가 | — | ⬜ (시뮬레이터는 인스턴스 기동 때만 실행) |
| 793 용 아카이브의 실제 GUID (`SAPEXE_200-70007807.SAR` 등) | — | ⬜ (시뮬레이터가 정한 값) |
| patch 200 의 changelist·빌드 시각 | — | ⬜ (시뮬레이터가 정한 값) |

## 2. 명령 출력

| 항목 | 근거 | 상태 |
|---|---|---|
| `SAPCAR -xvf`: `SAPCAR: processing archive <경로> (version 2.01)` / `x <파일>` / `SAPCAR: N file(s) extracted` | KBA 3446056 | ✅ |
| `SAPCAR -tvf` 목록 행 형식 | — | ⬜ |
| SAPCAR 오류 문구(없는 아카이브 · 쓸 수 없는 대상) | 형식만 유사 사례(KBA 3446056 `SAPCAR: could not create symbolic link (error 36). File exists`) | ⬜ |
| `sapcpe.log` 위치 = 인스턴스 work 디렉터리 | Note 39876, KBA 3844459 | ✅ |
| `sapcpe.log` 머리말(`Command line:` · `Trace level (profile): 1` · `source:`/`target:` 블록), 원본 없음 ERROR 행 | KBA 1957798 | ✅ |
| `ActualizeLocalFile: <파일>` 행, root 소유 원본 경고 2종 | KBA 3844459 | ✅ |
| `sapcpe.log` 정상 종료 요약 행 | — | ⬜ (싣지 않음) |
| `sapmanifest.mf` 키 구성(keyname SAP_KERNEL, kernel release/patch number, make variant, compiled for, kernel os …) | KBA 2573122 (SWPM 이 읽은 형태 — 키가 `_` 로 이어져 있음) | ✅ 키 / ⬜ 원본 파일의 표기(공백 구분으로 둠) |
| `sapmanifest.mf` 의 `kernel dbslversion`, `downward-compatible to` 값(793) | — | ⬜ (싣지 않음) |
| `./saproot.sh <SID>` 출력(`Preparing … ...` / `done`) | Note 에 없음(커뮤니티 글에만 있음) | ⬜ |
| saproot.sh 의 역할: sapuxuserchk·icmbnd 등의 소유자/권한 교정, `icmbnd.new` → `icmbnd` | KBA 2465715, KBA 3170377 | ✅ |

## 3. sapuxuserchk

| 항목 | 근거 | 상태 |
|---|---|---|
| sapcpe 는 s-bit 을 설정하지 못한다. SAPEXE 전체를 교체하는 커널 업데이트에서 sapuxuserchk 가 덮어써져 s-bit 설정이 사라질 수 있다 | Note 927637 | ✅ |
| 조치: 인스턴스 exe 디렉터리에서 `chown root:sapsys sapuxuserchk` → `chmod u+s,o-rwx sapuxuserchk` → `-rwsr-x--- 1 root sapsys` | Note 927637 | ✅ |
| 사용자/비밀번호 검사 실패 시 `Invalid Credentials` SOAP 예외 | Note 927637 | ✅ |
| 원본이 root 소유이면 sapcpe 가 복사를 건너뛴다(경고) | KBA 3844459 | ✅ |
| "saproot.sh 를 적용해 두면 인스턴스의 sapuxuserchk 가 유지되고, 빠뜨리면 덮어써진다" | Note 927637 + KBA 3844459 를 이어 붙인 추론 | ⬜ |
| icmbnd 의 필요 권한·오류 문구 | — | ⬜ |

## 4. 교육용으로 구성한 것 (실제 근거 없음)

- "압축 해제가 중간에 끊긴 커널"(`kernel break`)과 그 증상(`cannot execute binary file`, 기동 실패 안내)
- SAPEXE 와 SAPEXEDB 의 레벨이 다를 때: 실제 증상(dev_w0 · trans.log 오류 행)을 Note 에서 찾지 못해 기동은 막지 않고 경고와 `GetVersionInfo` 의 불일치로만 보여 준다
- `kernel` 명령(status/reset/break)은 시뮬레이터 전용

## 5. 시뮬레이터 범위

- AP1(D00)만 대상. AP2(D01)와 ASCS01 의 실행 파일은 기준 버전(patch 100) 고정
- 쓰기 가능한 곳: `/tmp`, 홈, (AP1) `/sapmnt/S4H/exe/…`, `/sapmnt/S4H/kernel_patch`
- 롤링 커널 스위치(`UpdateSystem`), HANA 리비전 업데이트(`hdblcm`)는 미구현
