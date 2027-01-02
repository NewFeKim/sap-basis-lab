/* ───────────────────────────────────────────
   AP 서버 가상 파일시스템
─────────────────────────────────────────── */
const FS_AP={
  '/':['usr','sapmnt','tmp','var','etc','home','root','proc','dev'],
  '/usr':['sap','bin','local','lib'],
  '/usr/sap':[SID,'hostctrl','trans'],
  '/usr/sap/S4H':['D00','SYS','ASCS01'],
  '/usr/sap/S4H/D00':['work','exe','log','data'],
  '/usr/sap/S4H/D00/work':['dev_w0','dev_w1','dev_w2','dev_w3','dev_disp','dev_icm','dev_ms','dev_rfc','stderr','stdout','sapstart.log'],
  '/usr/sap/S4H/D00/exe':['disp+work','icman','gwrd','igswd_mt','sapstartsrv','sapcontrol','sapuxuserchk','sapcpe','R3trans','tp','sappfpar','dpmon','lgtst','cleanipc','startsap','stopsap','dbhdbslib.so','sapmanifest.mf'],
  '/usr/sap/S4H/D00/log':['SLOG00'],   // ABAP 시스템 로그(바이너리) — 내용은 sapcontrol ABAPReadSyslog / SM21 로 본다
  '/usr/sap/S4H/SYS':['profile','global','exe'],
  '/usr/sap/S4H/SYS/exe':['uc','run'],   // uc → /sapmnt/S4H/exe/uc, run → uc/linuxx86_64 (심볼릭 링크)
  '/usr/sap/S4H/SYS/profile':['DEFAULT.PFL','S4H_D00_s4happ01','S4H_ASCS01_s4happ01','S4H_MS_s4happ01'],
  '/usr/sap/S4H/SYS/global':['security'],
  '/usr/sap/S4H/ASCS01':['work','exe'],
  '/usr/sap/S4H/ASCS01/work':['dev_ms','dev_en','sapstart.log'],
  '/usr/sap/hostctrl':['exe','work'],
  '/usr/sap/trans':['data','cofiles','log','tmp','buffer','actlog'],
  '/usr/sap/trans/data':['R000123.S4H','R000124.S4H','R000125.S4H','R000126.S4H','R000127.S4H'],
  '/usr/sap/trans/cofiles':['K000123.S4H','K000124.S4H','K000125.S4H','K000126.S4H','K000127.S4H'],
  '/usr/sap/trans/log':['SLOG.log','ALOG20260507.log','ALOG20260508.log'],
  '/sapmnt':[SID],
  '/sapmnt/S4H':['global','profile','exe','kernel_patch'],
  '/home':['s4hadm'],
  '/home/s4hadm':['.bash_profile','.sapenv_s4happ01.sh','sap_trans_check.sh'],
  '/root':['.bash_profile','.bashrc'],
  '/tmp':['sapinst_instdir','hsperfdata_s4hadm'],
  '/var':['log','run'],
  '/var/log':['messages','secure','zypper.log','sap'],
  '/var/log/sap':['sec_audit_20260507','sec_audit_20260508'],
  '/etc':['hosts','hostname','fstab','sysconfig','passwd','resolv.conf','init.d','systemd','services'],
  '/etc/init.d':['sapinit'],
  '/etc/systemd':['system'], '/etc/systemd/system':['SAPS4H_00.service','SAPS4H_01.service','saphostagent.service'],
  // 내용은 비어 있지만 "디렉터리"인 경로 — 등록하지 않으면 ls -l / cd 에서 파일로 취급된다
  '/proc':[], '/dev':[], '/usr/bin':[], '/usr/local':[], '/usr/lib':[],
  '/usr/sap/S4H/D00/data':[], '/usr/sap/S4H/SYS/global/security':[],
  '/usr/sap/S4H/ASCS01/exe':['msg_server','enq_server','sapstartsrv','sapcontrol'],
  '/usr/sap/hostctrl/exe':['saphostexec','saphostctrl','sapstartsrv','saposcol','sapcontrol','host_profile','hostexecstart','SAPHOSTAGENT.SAR'], '/usr/sap/hostctrl/work':['dev_saphostexec','sapstartsrv.log','dev_coll'],
  '/usr/sap/trans/tmp':[], '/usr/sap/trans/buffer':['S4H'], '/usr/sap/trans/actlog':[],
  '/sapmnt/S4H/global':[], '/sapmnt/S4H/exe':['uc'], '/sapmnt/S4H/exe/uc':['linuxx86_64'],
  // 중앙 커널 디렉터리(DIR_CT_RUN) — 인스턴스 기동 때 sapcpe 가 여기서 각 인스턴스의 exe 디렉터리로 복사한다
  '/sapmnt/S4H/exe/uc/linuxx86_64':['disp+work','sapcontrol','sapstartsrv','msg_server','enq_server','gwrd','icman','icmbnd','icmbnd.new','igswd_mt','sapuxuserchk','sapcpe','saproot.sh','SAPCAR',
    'R3trans','tp','sappfpar','dpmon','lgtst','cleanipc','startsap','stopsap','dbhdbslib.so','libsapcrypto.so','sapmanifest.mf'],
  // 내려받은 커널 패치 (SAP Software Download Center → SAP KERNEL 7.93 64-BIT UNICODE → Linux on x86_64)
  '/sapmnt/S4H/kernel_patch':['SAPEXE_200-70007807.SAR','SAPEXEDB_200-70007806.SAR','SAPCAR'],
  '/sapmnt/S4H/profile':['DEFAULT.PFL','S4H_D00_s4happ01','S4H_ASCS01_s4happ01','S4H_MS_s4happ01'],
  '/tmp/sapinst_instdir':[], '/tmp/hsperfdata_s4hadm':[], '/var/run':[], '/etc/sysconfig':[],
};

FS_AP['/usr/sap/S4H/SYS/exe/run']=FS_AP['/sapmnt/S4H/exe/uc/linuxx86_64'];   // 같은 배열 — 한쪽을 바꾸면 다른 쪽에도 보인다
FS_AP['/usr/sap/S4H/SYS/exe/uc']=FS_AP['/sapmnt/S4H/exe/uc'];
FS_AP['/usr/sap/S4H/SYS/exe/uc/linuxx86_64']=FS_AP['/sapmnt/S4H/exe/uc/linuxx86_64'];

/* ───────────────────────────────────────────
   AP 서버 파일 내용
─────────────────────────────────────────── */
const FILES_AP={
  '/usr/sap/S4H/D00/work/dev_w0':`trc file: "dev_w0", trc level: 1, release: "793"
*  ACTIVE TRACE LEVEL           1
*  ACTIVE TRACE COMPONENTS      all

M  Wed May 07 09:14:22 2026
M  ***LOG Q0I=> NiPConnect2: connect (s4hdb01.corp.com:30015) [nixxi.cpp 3066]
M  Wed May 07 09:14:22 2026
M  *** connected to DB (s4hdb01.corp.com:30015) ***
M  Wed May 07 09:14:23 2026
M  set_MBT_RQ_CONTEXT: CL_HTTP_SERVER=>HANDLE_REQUEST
W  Wed May 07 09:14:25 2026
W  WorkProcess is WAITING for roll-in
M  Wed May 07 09:40:01 2026
M  ThVBEnd: WP back to free state (type DIA, no.0)
M  Wed May 07 09:41:10 2026
M  ERROR => DpWPCheck: wp 2 (dia) not responding (PID 28474)
M  Wed May 07 09:41:10 2026
M  DpHdlDeadWp: wp 2 restarted (new PID: 28511)`,

  '/usr/sap/S4H/D00/work/dev_disp':`trc file: "dev_disp", trc level: 1, release: "793"
DpISetVBufLockTimeout: TIMEOUT = 5000
*  Wed May 07 09:14:20 2026
*  SAP Dispatcher - Start
*  kernel release                793
*  kernel make variant           793_REL
*  compiled on                   Linux GNU SLES-15 x86_64
*  compilation mode              UNICODE
*  compile time                  Feb 14 2026 12:33:22
*  Dispatcher runs with dp version 286000
*  nr of app server processes    6 DIA + 3 BTC + 2 SPO + 1 UPD + 1 UPD2
DpStartStopRecord: disp start finished`,

  '/usr/sap/S4H/D00/work/dev_icm':`trc file: "dev_icm", trc level: 1, release: "793"
[Thr 140411026644736] Wed May 07 09:14:21 2026
[Thr 140411026644736] IcmListenThreadMain: started
[Thr 140411026644736] NiBufListen: TCP port 8000 (HTTP) on s4happ01 (10.10.1.51)
[Thr 140411026644736] NiBufListen: TCP port 44300 (HTTPS) on s4happ01
[Thr 140411026644736] ICM started successfully`,

  '/usr/sap/S4H/D00/work/dev_ms':`trc file: "dev_ms", trc level: 1, release: "793"
MsIInitClientSlot: init slot table (maxServers=1000)
MsSrv2Name: server s4happ01_S4H_00, type AP
MsRegistrationOk: server s4happ01_S4H_00 registered OK`,

  '/usr/sap/S4H/D00/work/sapstart.log':`sapstart: starting SAP instance D00
sapstart: Wed May 07 2026 09:14:18
sapstart: /usr/sap/S4H/D00/exe/disp+work pf=/usr/sap/S4H/SYS/profile/S4H_D00_s4happ01
sapstart: process disp+work started, pid = 28472
sapstart: process icman started, pid = 28490
sapstart: process gwrd started, pid = 28483`,

  '/usr/sap/S4H/SYS/profile/DEFAULT.PFL':`SAPSYSTEMNAME = S4H
SAPSYSTEM = 00
SAPGLOBALHOST = s4happ01
rdisp/wp_no_dia = 6
rdisp/wp_no_btc = 3
rdisp/wp_no_spo = 2
rdisp/wp_no_upd = 1
rdisp/wp_no_vb2 = 1
icm/server_port_0 = PROT=HTTP,PORT=8000
icm/server_port_1 = PROT=HTTPS,PORT=44300
login/system_client = 100
zcsa/installed_languages = KE
abap/heap_area_total = 8589934592
em/initial_size_MB = 4096
rdisp/max_wprun_time = 600`,

  '/usr/sap/S4H/SYS/profile/S4H_D00_s4happ01':`SAPSYSTEMNAME = S4H
SAPSYSTEM = 00
INSTANCE_NAME = D00
DIR_CT_RUN = $(DIR_EXE_ROOT)$(DIR_SEP)$(OS_UNICODE)$(DIR_SEP)linuxx86_64
DIR_EXECUTABLE = $(DIR_INSTANCE)/exe
rdisp/myname = s4happ01_S4H_00
rdisp/mshost = s4happ01
rdisp/msserv = sapmsS4H
dbs/hdb/dbhost = s4hdb01.corp.com
dbs/hdb/dbname = S4H
dbs/hdb/schema = SAPABAP1`,

  '/etc/hosts':`127.0.0.1   localhost
10.10.1.51  s4happ01 s4happ01.corp.com
10.10.1.52  s4hdb01  s4hdb01.corp.com
10.10.1.53  s4happ02 s4happ02.corp.com
10.10.1.54  s4hdb02  s4hdb02.corp.com`,

  '/etc/hostname':`s4happ01`,

  '/etc/passwd':`root:x:0:0:root:/root:/bin/bash
sapadm:x:1003:1000:SAP System Administrator:/home/sapadm:/bin/false
s4hadm:x:1001:1000:SAP System Administrator:/home/s4hadm:/bin/bash`,

  '/etc/fstab':`/dev/sda1  /              ext4  defaults          1 1
/dev/sda3  /usr/sap       xfs   defaults,noatime  0 0
10.10.1.60:/export/sapmnt  /sapmnt        nfs4  rw,hard,vers=4.1  0 0
10.10.1.60:/export/trans   /usr/sap/trans nfs4  rw,hard,vers=4.1  0 0
tmpfs      /dev/shm       tmpfs size=16G          0 0`,

  '/home/s4hadm/.bash_profile':`# SAP environment for s4hadm
SAPSYSTEMNAME=S4H; export SAPSYSTEMNAME
SAPSYSTEM=00;     export SAPSYSTEM
SAPGLOBALHOST=s4happ01; export SAPGLOBALHOST
. /usr/sap/S4H/D00/exe/sapenv_s4happ01.sh
umask 022`,

  '/home/s4hadm/sap_trans_check.sh':`#!/bin/bash
# Transport buffer check script
echo "=== Transport Buffer Status ==="
ls -lh /usr/sap/trans/data/ | tail -20
echo ""
echo "=== Cofiles ==="
ls -lh /usr/sap/trans/cofiles/ | tail -20`,

  '/var/log/sap/sec_audit_20260507':`AUD|2026-05-07 08:01:12|I|RFC_LOGON      |100|TESTUSER |s4happ01|RFC logon successful
AUD|2026-05-07 08:03:45|I|TRANSACTION    |100|TESTUSER |s4happ01|Transaction SE38 executed
AUD|2026-05-07 09:22:01|W|RFC_LOGON      |100|DEVUSER  |s4happ01|RFC logon failed — wrong password
AUD|2026-05-07 09:22:04|W|RFC_LOGON      |100|DEVUSER  |s4happ01|RFC logon failed — wrong password
AUD|2026-05-07 09:22:08|E|RFC_LOGON      |100|DEVUSER  |s4happ01|User locked after 3 failed attempts
AUD|2026-05-07 13:45:00|I|SU01_CHANGE    |000|BASISADM |s4happ01|User DEVUSER password reset`,

  '/var/log/sap/sec_audit_20260508':`AUD|2026-05-08 07:55:00|I|RFC_LOGON      |100|TESTUSER |s4happ01|RFC logon successful
AUD|2026-05-08 08:10:22|I|TRANSACTION    |100|BASISADM |s4happ01|Transaction SM59 executed
AUD|2026-05-08 08:12:05|I|TRANSACTION    |000|BASISADM |s4happ01|Transaction SU01 executed
AUD|2026-05-08 09:00:00|I|SYSTEM_LOGON   |000|s4hadm   |s4happ01|OS user s4hadm logged in via SSH
AUD|2026-05-08 09:14:18|I|SAP_START      |   |s4hadm   |s4happ01|SAP system S4H D00 started
AUD|2026-05-08 11:30:44|W|TABLE_ACCESS   |000|BASISADM |s4happ01|Direct table access: USR02 (SE16)
AUD|2026-05-08 11:31:02|E|AUTH_CHECK_FAIL|100|TESTUSER |s4happ01|Authorization check failed: S_DEVELOP`,

  '/etc/init.d/sapinit':`#!/bin/bash
### BEGIN INIT INFO
# Provides:       sapinit
# Required-Start: $network $remote_fs
# Required-Stop:  $network $remote_fs
# Default-Start:  3 5
# Default-Stop:   0 1 2 6
# Description:    SAP System Startup/Shutdown
### END INIT INFO

SAPSYSTEMNAME=S4H
SAPINSTANCE=D00
SAPUSER=s4hadm
. /usr/sap/S4H/D00/exe/sapenv_s4happ01.sh

case "$1" in
  start)
    echo "Starting SAP System $SAPSYSTEMNAME ..."
    su - $SAPUSER -c "startsap ALL"
    ;;
  stop)
    echo "Stopping SAP System $SAPSYSTEMNAME ..."
    su - $SAPUSER -c "stopsap ALL"
    ;;
  status)
    su - $SAPUSER -c "sapcontrol -nr 00 -function GetSystemInstanceList"
    ;;
  *)
    echo "Usage: $0 {start|stop|status}"
    exit 1
    ;;
esac`,

  // sapstartsrv 의 systemd 유닛 (SAP Note 3139184 — 커널 788+ 의 기본 통합 방식). 인스턴스마다 SAP<SID>_<NR>.service
  '/etc/systemd/system/SAPS4H_00.service':`[Unit]
Description=SAP Instance SAPS4H_00
After=network-online.target remote-fs.target
Wants=network-online.target

[Service]
Type=simple
Restart=no
ExecStart=/usr/sap/S4H/D00/exe/sapstartsrv pf=/usr/sap/S4H/SYS/profile/S4H_D00_s4happ01
ExecStartPost=/usr/sap/S4H/D00/exe/sapcontrol -nr 00 -function WaitforServiceStarted 120 1
User=s4hadm
Group=sapsys
KillMode=none
Slice=SAP.slice
TasksMax=infinity
LimitNOFILE=1048576

[Install]
WantedBy=multi-user.target`,

  '/usr/sap/trans/log/ALOG20260508.log':`ALOG20260508 - SAP Transport System Audit Log
================================================
2026-05-08 08:00:01  TP    S4H  Import queue check: 3 requests pending
2026-05-08 09:30:12  TP    S4H  Import started: K000125.S4H (DEV -> QAS)
2026-05-08 09:30:45  R3TR  S4H  Program ZSAPBC_TEST imported successfully
2026-05-08 09:30:47  TP    S4H  Import finished: K000125.S4H  RC=0`,

  '/etc/resolv.conf':`# Generated by NetworkManager
search corp.com
nameserver 10.10.1.1
nameserver 10.10.1.2`,

  '/var/log/messages':`May  7 09:14:15 s4happ01 kernel: EXT4-fs (sda1): re-mounted
May  7 09:14:18 s4happ01 sapstartsrv: starting SAP instance S4H D00
May  7 09:14:22 s4happ01 kernel: NFS: server s4hdb01 not responding
May  7 09:14:23 s4happ01 kernel: NFS: server s4hdb01 OK
May  7 09:40:01 s4happ01 kernel: disp+work[28474]: segfault at 0 ip 00007f3c2a1b4e10 sp 00007ffd3b2a9c40 error 4 in libc.so.6[7f3c2a120000+1b0000]
May  7 09:40:01 s4happ01 sapstartsrv: [D00] disp+work: PID 28474 DEAD - restarting`,
};

/* ───────────────────────────────────────────
   추가 파일 내용 (프로파일 · 트레이스 · OS 설정)
   프로파일의 기동 섹션(_DW / _MS / _ENQ …)은 SAP Note 2501860 · KBA 2525902 · 3326532 의 정의를 따른다.
─────────────────────────────────────────── */
Object.assign(FILES_AP,{
  '/usr/sap/S4H/SYS/profile/DEFAULT.PFL':`SAPSYSTEMNAME = S4H
SAPGLOBALHOST = s4happ01
SAPDBHOST = s4hdb01
#-----------------------------------------------------------------------
# Message Server / Enqueue Server (ASCS01)
#-----------------------------------------------------------------------
rdisp/mshost = s4happ01
rdisp/msserv = sapmsS4H
rdisp/msserv_internal = 3901
enq/enable = TRUE
enq/serverhost = s4happ01
enq/serverinst = 01
#-----------------------------------------------------------------------
# Database
#-----------------------------------------------------------------------
dbms/type = hdb
dbs/hdb/dbname = S4H
dbs/hdb/schema = SAPABAP1
#-----------------------------------------------------------------------
# Work Processes / ICM
#-----------------------------------------------------------------------
rdisp/wp_no_dia = 6
rdisp/wp_no_btc = 3
rdisp/wp_no_spo = 2
rdisp/wp_no_upd = 1
rdisp/wp_no_vb2 = 1
icm/server_port_0 = PROT=HTTP,PORT=8000
icm/server_port_1 = PROT=HTTPS,PORT=44300
login/system_client = 100
zcsa/installed_languages = KE
abap/heap_area_total = 8589934592
em/initial_size_MB = 4096
rdisp/max_wprun_time = 600`,

  '/usr/sap/S4H/SYS/profile/S4H_ASCS01_s4happ01':`SAPSYSTEMNAME = S4H
SAPSYSTEM = 01
INSTANCE_NAME = ASCS01
DIR_CT_RUN = $(DIR_EXE_ROOT)$(DIR_SEP)$(OS_UNICODE)$(DIR_SEP)linuxx86_64
DIR_EXECUTABLE = $(DIR_INSTANCE)/exe
SAPLOCALHOST = s4happ01
DIR_PROFILE = $(DIR_INSTALL)$(DIR_SEP)profile
_PF = $(DIR_PROFILE)/S4H_ASCS01_s4happ01
SETENV_00 = DIR_LIBRARY=$(DIR_LIBRARY)
SETENV_01 = LD_LIBRARY_PATH=$(DIR_LIBRARY):%(LD_LIBRARY_PATH)
#-----------------------------------------------------------------------
# Start SAP message server
#-----------------------------------------------------------------------
_MS = ms.sap$(SAPSYSTEMNAME)_$(INSTANCE_NAME)
Execute_01 = local rm -f $(_MS)
Execute_02 = local ln -s -f $(DIR_EXECUTABLE)/msg_server$(FT_EXE) $(_MS)
Restart_Program_00 = local $(_MS) pf=$(_PF)
#-----------------------------------------------------------------------
# Start SAP enqueue server (Standalone Enqueue Server 2)
#-----------------------------------------------------------------------
_ENQ = enq.sap$(SAPSYSTEMNAME)_$(INSTANCE_NAME)
Execute_03 = local rm -f $(_ENQ)
Execute_04 = local ln -s -f $(DIR_EXECUTABLE)/enq_server$(FT_EXE) $(_ENQ)
Restart_Program_01 = local $(_ENQ) pf=$(_PF)
#-----------------------------------------------------------------------
# SAP Message Server parameters
#-----------------------------------------------------------------------
ms/standalone = 1
ms/server_port_0 = PROT=HTTP,PORT=81$$
#-----------------------------------------------------------------------
# SAP Enqueue Server parameters
#-----------------------------------------------------------------------
enq/server/replication/enable = false`,

  '/usr/sap/S4H/ASCS01/work/dev_ms':`---------------------------------------------------
trc file: "dev_ms", trc level: 1, release: "793"
---------------------------------------------------

[Thr 140213778339648] Thu Apr 23 06:20:05 2026
[Thr 140213778339648] ms/http_max_clients = 500 -> 500
[Thr 140213778339648] MsSSetTrcLog: trc logging active, max size = 52428800 bytes
systemid   390 (AMD/Intel x86_64 with Linux)
relno      7930
patchlevel 0
patchno    100
intno      20220929
make       multithreaded, Unicode, 64 bit, optimized
pid        28465

[Thr 140213778339648] ***LOG Q01=> MsSInit, MSStart (Msg Server 1 28465) [msxxserv_mt. 2413]
[Thr 140213778339648] MsSListenToService: listen to service sapmsS4H (3601), internal port 3901
[Thr 140213778339648] MsSListenToService: HTTP port 8101
[Thr 140213778339648] Thu Apr 23 06:20:13 2026
[Thr 140213778339648] MsJ2EE_AddClient: client s4happ01_S4H_00 added (ABAP application server)`,

  '/usr/sap/S4H/ASCS01/work/dev_enq_server':`---------------------------------------------------
trc file: "dev_enq_server", trc level: 1, release: "793"
---------------------------------------------------

[Thr 139871214032896] Thu Apr 23 06:20:05 2026
[Thr 139871214032896] Enqueue Server 2 started
[Thr 139871214032896] Listening on port 3201 (enqueue), 50116 (replication)
[Thr 139871214032896] Replication is disabled (enq/server/replication/enable = false)
[Thr 139871214032896] Thu Apr 23 06:20:13 2026
[Thr 139871214032896] Client s4happ01_S4H_00 connected`,

  '/usr/sap/S4H/ASCS01/work/sapstart.log':`SAP-R/3-Startup Program Rel 793 V2.0 (Unicode)
Starting at 2026/04/23 06:20:04
Startup Profile: "/usr/sap/S4H/SYS/profile/S4H_ASCS01_s4happ01"

Setup Environment Variables
---------------------------
(28463) SETENV DIR_LIBRARY=/usr/sap/S4H/ASCS01/exe

Execute Pre-Startup Commands
----------------------------
(28463) Local: rm -f ms.sapS4H_ASCS01
(28463) Local: ln -s -f /usr/sap/S4H/ASCS01/exe/msg_server ms.sapS4H_ASCS01
(28463) Local: rm -f enq.sapS4H_ASCS01
(28463) Local: ln -s -f /usr/sap/S4H/ASCS01/exe/enq_server enq.sapS4H_ASCS01

Starting Programs
-----------------
23.04.2026 06:20:05
(28465) Starting: local ms.sapS4H_ASCS01 pf=/usr/sap/S4H/SYS/profile/S4H_ASCS01_s4happ01
(28466) Starting: local enq.sapS4H_ASCS01 pf=/usr/sap/S4H/SYS/profile/S4H_ASCS01_s4happ01
(28463) Waiting for Child Processes to terminate.`,

  '/usr/sap/S4H/D00/work/dev_w1':`---------------------------------------------------
trc file: "dev_w1", trc level: 1, release: "793"
---------------------------------------------------
*  ACTIVE TRACE LEVEL           1
*  ACTIVE TRACE COMPONENTS      all, MJ

M  Thu Apr 23 06:20:16 2026
M  sysno      00
M  sid        S4H
M  systemid   390 (AMD/Intel x86_64 with Linux)
M  relno      7930
M  patchno    100
M  pid        28492
M
M  ThInit: running on host s4happ01
C  Connecting to database S4H (SAPABAP1) on s4hdb01.corp.com
C  *** connected to DB ***
M  ThInit: work process 1 (DIA) ready`,

  '/usr/sap/S4H/D00/work/dev_w2':`---------------------------------------------------
trc file: "dev_w2", trc level: 1, release: "793"
---------------------------------------------------
*  ACTIVE TRACE LEVEL           1
*  ACTIVE TRACE COMPONENTS      all, MJ

M  Thu Apr 23 06:20:16 2026
M  sysno      00
M  sid        S4H
M  pid        28493
M
M  ThInit: running on host s4happ01
C  Connecting to database S4H (SAPABAP1) on s4hdb01.corp.com
C  *** connected to DB ***
M  ThInit: work process 2 (DIA) ready`,

  '/usr/sap/S4H/D00/work/dev_w3':`---------------------------------------------------
trc file: "dev_w3", trc level: 1, release: "793"
---------------------------------------------------
*  ACTIVE TRACE LEVEL           1
*  ACTIVE TRACE COMPONENTS      all, MJ

M  Thu Apr 23 06:20:16 2026
M  sysno      00
M  sid        S4H
M  pid        28494
M
M  ThInit: running on host s4happ01
C  Connecting to database S4H (SAPABAP1) on s4hdb01.corp.com
C  *** connected to DB ***
M  ThInit: work process 3 (DIA) ready`,

  '/usr/sap/S4H/D00/work/dev_rfc':`**** Trace file opened at 20260507 091822 KST Rel 793, by disp+work
======> CPIC-CALL: 'ThSAPCMRCV' : cmRc=20 thRc=223
ERROR       partner 's4happ02:sapgw01' not reached
TIME        Thu May  7 09:18:22 2026
RELEASE     793
COMPONENT   NI (network interface)
VERSION     40
RC          -10
MODULE      nixxi.cpp
LINE        3449
DETAIL      NiPConnect2: 10.10.1.53:3301
SYSTEM CALL connect
ERRNO       111
ERRNO TEXT  Connection refused`,

  '/usr/sap/S4H/D00/work/stderr':`(28472) New Child Process created.
(28472) Starting local Command:
 Command:  dw.sapS4H_D00
           pf=/usr/sap/S4H/SYS/profile/S4H_D00_s4happ01`,
  '/usr/sap/S4H/D00/work/stdout':``,

  '/usr/sap/trans/log/SLOG.log':`START imp all              S4H        20260507020001              s4hadm       s4happ01 20260507020001
INFO: event SAP_IMPORT_START triggered successfully
START MAIN IMPORT          S4H I      20260507020004              s4hadm       s4happ01 20260507020001
STOP  MAIN IMPORT          S4H I      20260507020041              s4hadm       s4happ01 20260507020001
START tp_getprots          S4H P      20260507020041              s4hadm       s4happ01 20260507020001
STOP  tp_getprots          S4H P      20260507020045              s4hadm       s4happ01 20260507020001
STOP  imp all              S4H   0004 20260507020045              s4hadm       s4happ01 20260507020001`,

  '/usr/sap/trans/log/ALOG20260507.log':`ALOG20260507 - SAP Transport System Audit Log
================================================
S4HK900001           S4H.I         0000 20260507020004 s4hadm       s4happ01 20260507020001
S4HK900001           S4H.P         0000 20260507020041 s4hadm       s4happ01 20260507020001
S4HK900002           S4H.I         0004 20260507020022 s4hadm       s4happ01 20260507020001`,

  '/home/s4hadm/.sapenv_s4happ01.sh':`# @(#) $Id: //bas/793_REL/src/ins/SAPINST/impl/tpls/ind/ind/SAPENV.SH $
# SAP 환경 설정 (로그인 시 .profile 이 읽어 들인다)
SAPSYSTEMNAME=S4H; export SAPSYSTEMNAME
DIR_LIBRARY=/usr/sap/S4H/SYS/exe/run; export DIR_LIBRARY
LD_LIBRARY_PATH=$DIR_LIBRARY:$LD_LIBRARY_PATH; export LD_LIBRARY_PATH
PATH=/usr/sap/S4H/D00/exe:/usr/sap/S4H/SYS/exe/run:$PATH; export PATH
alias cdexe='cd /usr/sap/$SAPSYSTEMNAME/SYS/exe/run'
alias cdpro='cd /usr/sap/$SAPSYSTEMNAME/SYS/profile'
alias cdglo='cd /usr/sap/$SAPSYSTEMNAME/SYS/global'
alias cdD='cd /usr/sap/$SAPSYSTEMNAME/D00'`,

  '/root/.bash_profile':`# ~/.bash_profile
[ -f ~/.bashrc ] && . ~/.bashrc
export PATH=$PATH:/usr/sbin:/sbin`,
  '/root/.bashrc':`alias ll='ls -l'
alias l='ls -la'`,

  '/var/log/secure':`May  7 08:55:12 s4happ01 sshd[29801]: Accepted publickey for s4hadm from 10.10.1.10 port 51844 ssh2
May  7 08:55:12 s4happ01 sshd[29801]: pam_unix(sshd:session): session opened for user s4hadm(uid=1001) by (uid=0)
May  7 09:02:41 s4happ01 su: (to root) s4hadm on pts/0
May  7 09:02:41 s4happ01 su: pam_unix(su-l:session): session opened for user root(uid=0) by s4hadm(uid=1001)
May  7 09:11:03 s4happ01 sshd[30177]: Failed password for invalid user admin from 10.10.1.99 port 40122 ssh2
May  7 09:11:07 s4happ01 sshd[30177]: Failed password for invalid user admin from 10.10.1.99 port 40122 ssh2
May  7 09:11:10 s4happ01 sshd[30177]: Connection closed by invalid user admin 10.10.1.99 port 40122 [preauth]`,

  '/var/log/zypper.log':`2026-04-20 02:10:11 <1> s4happ01(4121) [zypper] main.cc(main):94 ===== Hi, me zypper 1.14.59
2026-04-20 02:10:14 <1> s4happ01(4121) [zypp] RpmDb.cc(doInstallPackage):1968 rpm: saptune-3.1.0-150400.15.3.1.x86_64 installed
2026-04-20 02:10:19 <1> s4happ01(4121) [zypper] main.cc(main):140 ===== Done, exit code 0`,

  '/etc/services':`# SAP 서비스 포트 (sapinst 가 등록) — 디스패처 32<NR>, 게이트웨이 33<NR>, 메시지 서버 36<ASCS NR>
ssh             22/tcp          # SSH Remote Login Protocol
sapdp00         3200/tcp        # SAP System Dispatcher Port
sapdp01         3201/tcp        # SAP System Dispatcher Port
sapgw00         3300/tcp        # SAP System Gateway Port
sapgw01         3301/tcp        # SAP System Gateway Port
sapmsS4H        3601/tcp        # SAP System Message Server Port
sapctrl00       50013/tcp       # SAP Start Service (sapstartsrv) HTTP
sapctrl01       50113/tcp       # SAP Start Service (sapstartsrv) HTTP
saphostctrl     1128/tcp        # SAP Host Agent`,

  '/etc/systemd/system/SAPS4H_01.service':`[Unit]
Description=SAP Instance SAPS4H_01
After=network-online.target remote-fs.target
Wants=network-online.target

[Service]
Type=simple
Restart=no
ExecStart=/usr/sap/S4H/ASCS01/exe/sapstartsrv pf=/usr/sap/S4H/SYS/profile/S4H_ASCS01_s4happ01
ExecStartPost=/usr/sap/S4H/ASCS01/exe/sapcontrol -nr 01 -function WaitforServiceStarted 120 1
User=s4hadm
Group=sapsys
KillMode=none
Slice=SAP.slice
TasksMax=infinity
LimitNOFILE=1048576

[Install]
WantedBy=multi-user.target`,

  '/etc/systemd/system/saphostagent.service':`[Unit]
Description=SAP Host Agent
After=network.target

[Service]
Type=forking
ExecStart=/usr/sap/hostctrl/exe/saphostexec pf=/usr/sap/hostctrl/exe/host_profile -systemd
ExecStop=/usr/sap/hostctrl/exe/saphostexec -stop pf=/usr/sap/hostctrl/exe/host_profile -systemd
KillMode=none

[Install]
WantedBy=multi-user.target`,

  '/usr/sap/hostctrl/exe/host_profile':`SAPSYSTEMNAME = SAP
SAPSYSTEM = 99
service/porttypes = SAPHostControl SAPOscol SAPCCMS
DIR_LIBRARY = /usr/sap/hostctrl/exe
DIR_EXECUTABLE = /usr/sap/hostctrl/exe
DIR_PROFILE = /usr/sap/hostctrl/exe
DIR_GLOBAL = /usr/sap/hostctrl/exe
DIR_INSTANCE = /usr/sap/hostctrl/exe
DIR_HOME = /usr/sap/hostctrl/work`,

  '/usr/sap/hostctrl/work/dev_saphostexec':`trc file: "dev_saphostexec", trc level: 1, release: "722"
[Thr 140521] Thu Apr 23 06:19:38 2026
[Thr 140521] *** This is the SAP Host Agent, patch 1300 ***
[Thr 140521] Start sapstartsrv (pid 1633), saposcol (pid 24315)
[Thr 140521] saphostexec running`,
  '/usr/sap/hostctrl/work/sapstartsrv.log':`trc file: "sapstartsrv.log", trc level: 0, release: "722"
pid        1633
Thu Apr 23 06:19:39 2026
SAP HA Trace: SAP Microsoft Cluster library '722, patch 1300' initialized
Initializing SAPHostControl Webservice
Starting WebService thread, listening on port 1128`,
  '/usr/sap/hostctrl/work/dev_coll':`trc file: "dev_coll", trc level: 2, release: "722"
Thu Apr 23 06:19:40 2026
saposcol: collector started, interval 10 sec
saposcol: shared memory attached (key 0x4dbe)`,
});
// 인스턴스 프로파일의 기동 섹션 — sapstart 가 실행 파일을 dw.sap<SID>_<INST> 등으로 링크해 띄운다 (KBA 2525902)
//   맨 앞의 sapcpe 줄: 기동 때 중앙 디렉터리(DIR_CT_RUN)의 커널을 인스턴스 디렉터리(DIR_EXECUTABLE)로 복사 (Note 1104735)
FILES_AP['/usr/sap/S4H/SYS/profile/S4H_D00_s4happ01']+=`
#-----------------------------------------------------------------------
# Copy SAP Executables
#-----------------------------------------------------------------------
Execute_00 = immediate $(DIR_CT_RUN)/sapcpe$(FT_EXE) pf=$(_PF)
#-----------------------------------------------------------------------
# Start ABAP system
#-----------------------------------------------------------------------
_DW = dw.sap$(SAPSYSTEMNAME)_$(INSTANCE_NAME)
Execute_01 = local rm -f $(_DW)
Execute_02 = local ln -s -f $(DIR_EXECUTABLE)/disp+work$(FT_EXE) $(_DW)
Start_Program_01 = local $(_DW) pf=$(_PF)
#-----------------------------------------------------------------------
# Start internet graphics server
#-----------------------------------------------------------------------
_IG = ig.sap$(SAPSYSTEMNAME)_$(INSTANCE_NAME)
Execute_03 = local rm -f $(_IG)
Execute_04 = local ln -s -f $(DIR_EXECUTABLE)/igswd_mt$(FT_EXE) $(_IG)
Start_Program_02 = local $(_IG) -mode=profile pf=$(_PF)`;
// 실제 트레이스 파일명은 dev_enq_server (ENSA2 — KBA 3196926). 예전 표기 dev_en 을 교체
FS_AP['/usr/sap/S4H/ASCS01/work']=['dev_ms','dev_enq_server','sapstart.log'];
// S4H_MS_s4happ01 은 실재하지 않는 프로파일명이라 제거
['/usr/sap/S4H/SYS/profile','/sapmnt/S4H/profile'].forEach(d=>{FS_AP[d]=FS_AP[d].filter(e=>e!=='S4H_MS_s4happ01');});
// /sapmnt/S4H/profile 은 /usr/sap/S4H/SYS/profile 이 가리키는 실제 위치(NFS) — 같은 내용을 보여 준다
FS_AP['/sapmnt/S4H/profile'].forEach(f=>{const src=FILES_AP['/usr/sap/S4H/SYS/profile/'+f];if(src!==undefined)FILES_AP['/sapmnt/S4H/profile/'+f]=src;});

/* ───────────────────────────────────────────
   AP2 서버(s4happ02, 인스턴스 D01 / NR 01) 파일시스템
   AP1 데이터에서 인스턴스·호스트명만 치환해 파생한다.
   - ASCS01(메시지/엔큐 서버)은 AP1에만 존재
   - /etc/hosts, DEFAULT.PFL, 전송 디렉터리(/usr/sap/trans, NFS 공유)는 내용 동일
   - 메시지 서버·SAPGLOBALHOST·DB 호스트를 가리키는 줄은 AP1/DB 호스트명 유지
─────────────────────────────────────────── */
function _toAp2(s){
  return s.replace(/D00/g,'D01').replace(/s4happ01/g,'s4happ02').replace(/_S4H_00/g,'_S4H_01').replace(/SAPS4H_00/g,'SAPS4H_01').replace(/-nr 00 /g,'-nr 01 ');
}
const _AP2_KEEP_ENTRY=/ASCS|S4H_MS_/;                         // 다른 호스트 소유 프로파일명은 그대로
const _AP2_SHARED_FILE=/^\/etc\/(hosts|fstab|resolv\.conf|services)$|^\/usr\/sap\/trans\/|DEFAULT\.PFL$/;
const _AP2_KEEP_LINE=/mshost|msserv|SAPGLOBALHOST|dbhost/;
const FS_AP2={}, FILES_AP2={};
Object.entries(FS_AP).forEach(([dir,list])=>{
  if(dir.includes('ASCS01'))return;
  // ASCS01 과 그 유닛(SAPS4H_01.service)은 AP1 전용 — AP2 의 D01 유닛은 SAPS4H_00 → SAPS4H_01 치환으로 생긴다
  FS_AP2[_toAp2(dir)]=list.filter(e=>e!=='ASCS01'&&e!=='SAPS4H_01.service').map(e=>_AP2_KEEP_ENTRY.test(e)?e:_toAp2(e));
});
Object.entries(FILES_AP).forEach(([path,body])=>{
  // ASCS 관련 파일은 AP1 전용 — 단, 프로파일 디렉터리(/sapmnt, NFS 공유)의 ASCS 프로파일은 AP2 에서도 그대로 보인다
  const ascsProfile=/\/profile\/S4H_ASCS01_s4happ01$/.test(path);
  if((path.includes('ASCS01')&&!ascsProfile)||path==='/etc/systemd/system/SAPS4H_01.service')return;
  if(ascsProfile){FILES_AP2[path]=body;return;}
  FILES_AP2[_toAp2(path)]=_AP2_SHARED_FILE.test(path)?body:body.split('\n').map(l=>
    _AP2_KEEP_LINE.test(l)?l:_toAp2(l)
      .replace(/SAPSYSTEM(\s*=\s*)00/,'SAPSYSTEM$101')
      .replace(/-nr 00/g,'-nr 01')
      .replace(/Instance 00/g,'Instance 01')
      .replace(/^(M\s+sysno\s+)00$/,'$101')
  ).join('\n');
});
