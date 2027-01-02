# 시나리오 — SAP 커널 패치 (T001 ~ T005)

> 범주 `T. 커널 패치`. 근거와 미확보 항목은 `docs/references/CMD_kernel_patch.md`.
> 학습 목표: 커널이 두 아카이브로 나뉜다는 것, 중앙 디렉터리와 인스턴스 디렉터리의 관계(sapcpe), 백업과 롤백, 패치 뒤 권한.

| ID | 제목 | 난이도 | 시작 상태 | 자유 모드 목표 |
|---|---|---|---|---|
| T001 | 커널 패치 레벨 확인 | 초급 | 정상 | (자유 탐색) |
| T002 | 커널 패치 적용 (patch 100 → 200) | 고급 | 정상, patch 100 | `kernel.inst`=200, `kernel.instDb`=200, `kernel.root`=true, sapOn |
| T003 | 한쪽만 적용된 커널 바로잡기 | 중급 | SAPEXE 200 / SAPEXEDB 100 으로 기동 중 | `kernel.consistent`, `kernel.instDb`=200, sapOn |
| T004 | 실패한 커널 패치 롤백 | 고급 | 중앙 디렉터리 불완전, 백업 있음, D00 정지 | sapOn, `kernel.inst`=100, `kernel.instDb`=100 |
| T005 | saproot.sh 를 빠뜨린 패치 — sapuxuserchk 권한 복구 | 중급 | patch 200, sapuxuserchk s-bit 상실 | `kernel.sux`, `kernel.root` |

## 단계 요약

- **T001**: `disp+work -version` → `GetVersionInfo` → `cdexe` → `grep patch sapmanifest.mf` → `ls -l /sapmnt/S4H/kernel_patch` → `SAPCAR -tvf`
- **T002**: `mkdir /tmp/k200` → `SAPCAR -xvf` ×2 → `StopSystem` → `StopService` → `cp -pr`(백업) → `cp -p /tmp/k200/*`(교체) → root `./saproot.sh S4H` → `StartService S4H` → `StartSystem` → `disp+work -version`
- **T003**: `GetVersionInfo`(R3trans·tp 만 patch 100) → `SAPCAR -xvf SAPEXEDB… -R …/run` → `Stop` → `Start` → `GetVersionInfo`
- **T004**: `Start`(실패) → `ls /sapmnt/S4H/exe/uc` → `rm -rf …/run/*` → `cp -p …_bak/* …/run` → root `./saproot.sh S4H` → `Start` → `disp+work -version`
- **T005**: `ls -l …/D00/exe/sapuxuserchk` → root → `chown root:sapsys` → `chmod u+s,o-rwx` → `ls -l` → 커널 디렉터리에서 `./saproot.sh S4H`

## 퀴즈 initialState / 판정 키

- `initialState.kernel`: `{backup, central:{exe,db}, inst:{exe,db}, root, sux}` (`kernelSetup()` — 04-core.js)
- `simState`: `kernel.inst` · `kernel.instDb` · `kernel.central` · `kernel.centralDb` · `kernel.root` · `kernel.sux` · `kernel.consistent`
- 퀴즈를 시작하면 `resetSimExtras()` → `kernelReset()` 이 파일 변경과 커널 레벨을 처음 상태로 되돌린다
