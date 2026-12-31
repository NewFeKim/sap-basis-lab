/* ───────────────────────────────────────────
   DB 서버 가상 파일시스템
─────────────────────────────────────────── */
const FS_DB={
  '/':['usr','hana','home','root','etc','var','tmp','proc','dev'],
  '/usr':['sap','bin','local','lib'],
  '/usr/sap':[SID,'hostctrl'],
  '/usr/sap/hostctrl/exe':['saphostexec','saphostctrl','sapstartsrv','saposcol','sapcontrol','host_profile','hostexecstart','SAPHOSTAGENT.SAR'], '/usr/sap/hostctrl/work':['dev_saphostexec','sapstartsrv.log','dev_coll'],
  '/usr/sap/S4H':['HDB00','SYS'],
  // 실제 HANA 인스턴스 디렉터리 구조: 트레이스·ini 는 /usr/sap/<SID>/HDB<NR>/<호스트>/ 아래에 있다.
  //   (예전 시뮬레이터 경로 /usr/sap/S4H/HDB00/trace 는 rp() 가 이 경로로 연결해 준다 — 04-core.js aliasPath)
  '/usr/sap/S4H/HDB00':['exe','work','s4hdb01','backup','HDB','HDBSettings.sh','hdbenv.sh'],
  '/usr/sap/S4H/HDB00/s4hdb01':['trace','daemon.ini','sapprofile.ini','lock','log','tmp','wdisp'],
  '/usr/sap/S4H/HDB00/s4hdb01/lock':[], '/usr/sap/S4H/HDB00/s4hdb01/log':[], '/usr/sap/S4H/HDB00/s4hdb01/tmp':[], '/usr/sap/S4H/HDB00/s4hdb01/wdisp':[],
  '/usr/sap/S4H/HDB00/exe/python_support':['systemReplicationStatus.py','landscapeHostConfiguration.py','getTakeoverRecommendation.py','hdbsettings.py'],
  '/usr/sap/S4H/HDB00/exe':['hdbdaemon','hdbnameserver','hdbindexserver','hdbcompileserver','hdbpreprocessor','hdbwebdispatcher','hdbsql','hdbnsutil','hdbcons','hdbbackupdiag','hdbbackupcheck','hdbuserstore','sapstartsrv','sapcontrol','python_support'],
  '/usr/sap/S4H/HDB00/work':[],
  '/usr/sap/S4H/HDB00/s4hdb01/trace':['alert_s4hdb01.trc','nameserver_s4hdb01.30001.000.trc','indexserver_s4hdb01.30003.000.trc','backup.log','daemon.trc'],
  '/usr/sap/S4H/HDB00/backup':['data','log'],
  '/usr/sap/S4H/SYS':['global','profile'],
  '/usr/sap/S4H/SYS/profile':['S4H_HDB00_s4hdb01'],
  '/hana':['shared','data','log','backup'],
  '/hana/shared':[SID],
  '/hana/shared/S4H':['HDB00','global','profile','hdbclient'],
  '/hana/shared/S4H/HDB00':['exe','work','trace'],
  '/hana/shared/S4H/HDB00/trace':['alert_s4hdb01.trc','nameserver_s4hdb01.30001.000.trc','indexserver_s4hdb01.30003.000.trc','backup.log'],
  '/hana/shared/S4H/global':['hdb'],
  '/hana/shared/S4H/global/hdb':['custom'],
  '/hana/shared/S4H/global/hdb/custom':['config'],
  '/hana/shared/S4H/global/hdb/custom/config':['global.ini','indexserver.ini','nameserver.ini'],
  '/hana/shared/S4H/profile':['S4H_HDB00_s4hdb01'],
  '/hana/shared/S4H/hdbclient':['hdbsql','hdbuserstore','libdbcapiHDB.so'],
  '/hana/data':[SID],
  '/hana/data/S4H':['mnt00001'],
  // MDC 데이터 볼륨: hdb00001(SYSTEMDB nameserver) / hdb00003.00003(테넌트 S4H indexserver)
  '/hana/data/S4H/mnt00001':['hdb00001','hdb00003.00003'],
  '/hana/data/S4H/mnt00001/hdb00001':['datavolume_0000.dat','__DO_NOT_TOUCH_FILES_IN_THIS_DIRECTORY__'],
  '/hana/data/S4H/mnt00001/hdb00003.00003':['datavolume_0000.dat','__DO_NOT_TOUCH_FILES_IN_THIS_DIRECTORY__'],
  '/hana/log':[SID],
  '/hana/log/S4H':['mnt00001'],
  '/hana/log/S4H/mnt00001':['hdblog00001.log','hdblog00002.log'],
  '/hana/backup':['data','log','catalog'],
  '/hana/backup/data':['COMPLETE_DATA_BACKUP_databackup_0_1','COMPLETE_DATA_BACKUP_databackup_1_1'],
  '/hana/backup/log':['log_backup_0_0_0_0.1746576000'],
  '/hana/backup/catalog':['log_backup_catalog_0_0.1746576000'],
  '/home':['s4hadm'],
  '/home/s4hadm':['.bash_profile','.sapenv_s4hdb01.sh','hdb_backup_check.sh'],
  '/root':['.bash_profile','.bashrc'],
  '/etc':['hosts','hostname','fstab','sysconfig','passwd','resolv.conf'],
  '/var':['log'],
  '/var/log':['messages','secure'],
  '/tmp':['hsperfdata_s4hadm'],
  // 내용은 비어 있지만 "디렉터리"인 경로 — 등록하지 않으면 ls -l / cd 에서 파일로 취급된다
  '/proc':[], '/dev':[], '/usr/bin':[], '/usr/local':[], '/usr/lib':[],
  '/usr/sap/hostctrl':['exe','work'], '/usr/sap/S4H/HDB00/backup/data':[], '/usr/sap/S4H/HDB00/backup/log':[],
  '/usr/sap/S4H/SYS/global':[], '/hana/shared/S4H/HDB00/exe':[], '/hana/shared/S4H/HDB00/work':[],
  '/etc/sysconfig':[], '/tmp/hsperfdata_s4hadm':[],
};

/* ───────────────────────────────────────────
   DB 서버 파일 내용
─────────────────────────────────────────── */
const FILES_DB={
  '/usr/sap/S4H/HDB00/s4hdb01/trace/alert_s4hdb01.trc':`[34765]{-1}[-1/-1] 2026-05-08 09:14:01.000000 i Alert       MemoryManager.cc(00234) : Memory usage normal: 48231 MB / 65536 MB (73%)
[34765]{-1}[-1/-1] 2026-05-08 09:14:05.000000 i Alert       DiskManager.cc(00156) : Disk usage normal: /hana/data 24%
[34765]{-1}[-1/-1] 2026-05-08 09:20:00.000000 w Alert       MemoryManager.cc(00412) : Memory usage high: 58000 MB / 65536 MB (88%)
[34765]{-1}[-1/-1] 2026-05-08 09:20:01.000000 w Alert       WorkloadManager.cc(00312) : High memory alert triggered (threshold: 85%)
[34765]{-1}[-1/-1] 2026-05-08 09:35:00.000000 i Alert       MemoryManager.cc(00234) : Memory usage normal: 48500 MB / 65536 MB (74%)`,

  '/usr/sap/S4H/HDB00/s4hdb01/trace/nameserver_s4hdb01.30001.000.trc':`[34765]{-1}[-1/-1] 2026-05-08 09:14:01.123456 i nameserver     SQLMDA.cc(00434) : Starting nameserver
[34765]{-1}[-1/-1] 2026-05-08 09:14:01.234567 i nameserver     MasterNameServer.cc(00234) : Initializing nameserver
[34765]{-1}[-1/-1] 2026-05-08 09:14:02.345678 i nameserver     Catalog.cc(00123) : Loading catalog
[34765]{-1}[-1/-1] 2026-05-08 09:14:03.456789 i nameserver     MasterNameServer.cc(00456) : Nameserver started, topology loaded
[34765]{-1}[-1/-1] 2026-05-08 09:14:03.567890 i nameserver     NameServer.cc(00789) : System is ready`,

  '/usr/sap/S4H/HDB00/s4hdb01/trace/indexserver_s4hdb01.30003.000.trc':`[34890]{-1}[-1/-1] 2026-05-08 09:14:05.123456 i indexserver    Startup.cc(00234) : Starting indexserver
[34890]{-1}[-1/-1] 2026-05-08 09:14:05.234567 i indexserver    AttributeEngine.cc(00456) : Loading column store
[34890]{-1}[-1/-1] 2026-05-08 09:14:08.345678 i indexserver    Startup.cc(00789) : Column store loaded (3.2 GB)
[34890]{-1}[-1/-1] 2026-05-08 09:14:09.456789 i indexserver    RowEngine.cc(00234) : Loading row store
[34890]{-1}[-1/-1] 2026-05-08 09:14:10.567890 i indexserver    Startup.cc(01023) : Indexserver ready, port 30003`,

  '/usr/sap/S4H/HDB00/s4hdb01/trace/backup.log':`2026-05-07 02:00:00.000000 +0000  INFO    BACKINT  Starting COMPLETE DATA BACKUP
2026-05-07 02:00:03.123456 +0000  INFO    BACKINT  Backup ID: COMPLETE_DATA_BACKUP_databackup_0_1
2026-05-07 02:00:03.234567 +0000  INFO    BACKINT  Backing up volume 1 (DATA)
2026-05-07 04:12:44.345678 +0000  INFO    BACKINT  Volume 1 backup complete (48.3 GB)
2026-05-07 04:12:45.456789 +0000  INFO    BACKINT  COMPLETE DATA BACKUP successful
2026-05-08 00:00:01.000000 +0000  INFO    BACKINT  Starting LOG BACKUP
2026-05-08 00:00:01.123456 +0000  INFO    BACKINT  Log backup successful (2.1 GB)`,

  '/hana/shared/S4H/HDB00/trace/alert_s4hdb01.trc':`[34765]{-1}[-1/-1] 2026-05-08 09:14:01.000000 i Alert       MemoryManager.cc(00234) : Memory usage normal: 48231 MB / 65536 MB (73%)
[34765]{-1}[-1/-1] 2026-05-08 09:14:05.000000 i Alert       DiskManager.cc(00156) : Disk usage normal: /hana/data 24%
[34765]{-1}[-1/-1] 2026-05-08 09:20:00.000000 w Alert       MemoryManager.cc(00412) : Memory usage high: 58000 MB / 65536 MB (88%)
[34765]{-1}[-1/-1] 2026-05-08 09:20:01.000000 w Alert       WorkloadManager.cc(00312) : High memory alert triggered (threshold: 85%)
[34765]{-1}[-1/-1] 2026-05-08 09:35:00.000000 i Alert       MemoryManager.cc(00234) : Memory usage normal: 48500 MB / 65536 MB (74%)`,

  '/hana/shared/S4H/HDB00/trace/nameserver_s4hdb01.30001.000.trc':`[34765]{-1}[-1/-1] 2026-05-08 09:14:01.123456 i nameserver     SQLMDA.cc(00434) : Starting nameserver
[34765]{-1}[-1/-1] 2026-05-08 09:14:01.234567 i nameserver     MasterNameServer.cc(00234) : Initializing nameserver
[34765]{-1}[-1/-1] 2026-05-08 09:14:02.345678 i nameserver     Catalog.cc(00123) : Loading catalog
[34765]{-1}[-1/-1] 2026-05-08 09:14:03.456789 i nameserver     MasterNameServer.cc(00456) : Nameserver started, topology loaded
[34765]{-1}[-1/-1] 2026-05-08 09:14:03.567890 i nameserver     NameServer.cc(00789) : System is ready`,

  '/hana/shared/S4H/HDB00/trace/indexserver_s4hdb01.30003.000.trc':`[34890]{-1}[-1/-1] 2026-05-08 09:14:05.123456 i indexserver    Startup.cc(00234) : Starting indexserver
[34890]{-1}[-1/-1] 2026-05-08 09:14:05.234567 i indexserver    AttributeEngine.cc(00456) : Loading column store
[34890]{-1}[-1/-1] 2026-05-08 09:14:08.345678 i indexserver    Startup.cc(00789) : Column store loaded (3.2 GB)
[34890]{-1}[-1/-1] 2026-05-08 09:14:10.567890 i indexserver    Startup.cc(01023) : Indexserver ready, port 30003`,

  '/hana/shared/S4H/global/hdb/custom/config/global.ini':`[system_replication]
mode        = primary
actual_mode = primary
site_id     = 1
site_name   = SITE_1

[persistence]
basepath_datavolumes = /hana/data/S4H
basepath_logvolumes  = /hana/log/S4H

[backup]
catalog_backup_using_backint          = false
log_backup_using_backint              = false
data_backup_buffer_size               = 2048
parallel_data_backup_backint_channels = 4

[communication]
listeninterface = .global

[multidb]
mode               = multidb
database_isolation = low`,

  '/home/s4hadm/.bash_profile':`# SAP HANA environment for s4hadm
SAPSYSTEMNAME=S4H;              export SAPSYSTEMNAME
SAPSYSTEM=00;                   export SAPSYSTEM
HDB_NR=00;                      export HDB_NR
DIR_INSTANCE=/usr/sap/S4H/HDB00; export DIR_INSTANCE
SECUDIR=/usr/sap/S4H/HDB00/exe/sec; export SECUDIR
. /usr/sap/S4H/HDB00/exe/sapenv_s4hdb01.sh
alias HDB='$DIR_INSTANCE/HDB'
umask 022`,

  '/home/s4hadm/hdb_backup_check.sh':`#!/bin/bash
# HANA backup status check script
echo "=== Last Data Backup ==="
hdbsql -i 00 -u SYSTEM -p &lt;password&gt; "SELECT TOP 1 * FROM M_BACKUP_CATALOG WHERE ENTRY_TYPE_NAME='complete data backup' ORDER BY SYS_START_TIME DESC"
echo ""
echo "=== Last Log Backup ==="
hdbsql -i 00 -u SYSTEM -p &lt;password&gt; "SELECT TOP 1 * FROM M_BACKUP_CATALOG WHERE ENTRY_TYPE_NAME='log backup' ORDER BY SYS_START_TIME DESC"`,

  '/etc/hosts':`127.0.0.1   localhost
10.10.1.51  s4happ01 s4happ01.corp.com
10.10.1.52  s4hdb01  s4hdb01.corp.com
10.10.1.53  s4happ02 s4happ02.corp.com
10.10.1.54  s4hdb02  s4hdb02.corp.com`,

  '/etc/hostname':`s4hdb01`,

  '/etc/passwd':`root:x:0:0:root:/root:/bin/bash
sapadm:x:1003:1000:SAP System Administrator:/home/sapadm:/bin/false
s4hadm:x:1001:1000:SAP HANA Database System Administrator:/home/s4hadm:/bin/bash`,

  '/etc/fstab':`/dev/sda1  /              ext4  defaults          1 1
/dev/sdb1  /hana/shared   xfs   defaults,noatime  0 0
/dev/sdb2  /hana/data     xfs   defaults,noatime  0 0
/dev/sdb3  /hana/log      xfs   defaults,noatime  0 0
/dev/sdb4  /hana/backup   xfs   defaults,noatime  0 0`,

  '/etc/resolv.conf':`# Generated by NetworkManager
search corp.com
nameserver 10.10.1.1
nameserver 10.10.1.2`,

  '/var/log/messages':`May  8 09:14:00 s4hdb01 kernel: EXT4-fs (sda1): re-mounted
May  8 09:14:01 s4hdb01 sapstartsrv: starting SAP HANA instance S4H HDB00
May  8 09:14:03 s4hdb01 hdbdaemon: nameserver started (PID 34765)
May  8 09:14:05 s4hdb01 hdbdaemon: indexserver started (PID 34890)
May  8 09:14:11 s4hdb01 hdbdaemon: all services started, system RUNNING`,
};

/* ───────────────────────────────────────────
   추가 파일 내용 (HANA 인스턴스 프로파일 · ini · 환경)
   인스턴스 프로파일의 _HDB / Start_Program 행은 KBA 3588963 의 정의를 따른다.
─────────────────────────────────────────── */
Object.assign(FILES_DB,{
  '/usr/sap/S4H/SYS/profile/S4H_HDB00_s4hdb01':`SAPSYSTEMNAME = S4H
SAPSYSTEM = 00
INSTANCE_NAME = HDB00
DIR_CT_RUN = $(DIR_EXE_ROOT)/linuxx86_64/hdb
DIR_EXECUTABLE = $(DIR_INSTANCE)/exe
DIR_PROFILE = $(DIR_INSTALL)/profile
_PF = $(DIR_PROFILE)/S4H_HDB00_s4hdb01
SAPLOCALHOST = s4hdb01
DIR_HOME = $(DIR_INSTANCE)/$(SAPLOCALHOST)/trace
SAP_RETRIEVAL_PATH = $(DIR_INSTANCE)/$(SAPLOCALHOST)
#-----------------------------------------------------------------------
# Start SAP HANA Database (hdbdaemon → hdb.sap<SID>_<INSTANCE>)
#-----------------------------------------------------------------------
_HDB = $(DIR_HOME)/hdb.sap$(SAPSYSTEMNAME)_$(INSTANCE_NAME)
Execute_01 = local mkdir -p $(DIR_HOME)
Execute_02 = local rm -f $(_HDB)
Execute_03 = local ln -s -f $(DIR_EXECUTABLE)/hdbdaemon$(FT_EXE) $(_HDB)
Start_Program_01 = local $(_HDB) -d -nw -f $(SAP_RETRIEVAL_PATH)/daemon.ini pf=$(_PF)`,

  '/usr/sap/S4H/HDB00/s4hdb01/daemon.ini':`[daemon]
terminationtimeout = 30000
forcedterminationtimeout = 270000
maxrestartsperhour = 5

[nameserver]
arguments = -port 30001
instances = 1

[compileserver]
instances = 1

[preprocessor]
instances = 1

[webdispatcher]
instances = 1

[indexserver.S4H]
arguments = -port 30003
instanceid = 3`,

  '/usr/sap/S4H/HDB00/s4hdb01/sapprofile.ini':`[sapprofile]
SAPSYSTEMNAME = S4H
SAPSYSTEM = 00
INSTANCE_NAME = HDB00
SAPLOCALHOST = s4hdb01
DIR_INSTANCE = /usr/sap/S4H/HDB00
DIR_EXECUTABLE = /usr/sap/S4H/HDB00/exe
DIR_HOME = /usr/sap/S4H/HDB00/s4hdb01/trace`,

  '/usr/sap/S4H/HDB00/s4hdb01/trace/daemon.trc':`[34765]{-1}[-1/-1] 2026-04-23 06:20:01.104221 i Daemon           TrexDaemon.cpp(01210) : ==== Starting hdbdaemon, version 2.00.067.00.1685702766 (fa/hana2sp06) ====
[34765]{-1}[-1/-1] 2026-04-23 06:20:03.220918 i Daemon           TrexDaemon.cpp(01421) : start program hdbnameserver
[34765]{-1}[-1/-1] 2026-04-23 06:20:05.330471 i Daemon           TrexDaemon.cpp(01421) : start program hdbpreprocessor
[34765]{-1}[-1/-1] 2026-04-23 06:20:07.441902 i Daemon           TrexDaemon.cpp(01421) : start program hdbindexserver -port 30003
[34765]{-1}[-1/-1] 2026-04-23 06:20:09.552340 i Daemon           TrexDaemon.cpp(01421) : start program hdbcompileserver
[34765]{-1}[-1/-1] 2026-04-23 06:20:11.663015 i Daemon           TrexDaemon.cpp(01421) : start program hdbwebdispatcher
[34765]{-1}[-1/-1] 2026-04-23 06:20:31.007742 i Daemon           TrexDaemon.cpp(02104) : all services started`,

  '/hana/shared/S4H/global/hdb/custom/config/indexserver.ini':`[memorymanager]
statement_memory_limit = 64

[persistence]
log_mode = normal

[sql]
plan_cache_size = 4294967296`,

  '/hana/shared/S4H/global/hdb/custom/config/nameserver.ini':`[landscape]
id = 4c2f6a1e-0b3d-4f5a-9c7e-2a1b3c4d5e6f
master = s4hdb01:30001
worker = s4hdb01
active_master = s4hdb01:30001
roles_s4hdb01 = worker`,

  '/usr/sap/S4H/HDB00/hdbenv.sh':`# HANA 환경 설정 — <sid>adm 로그인 시 읽어 들인다 (발췌)
export SAPSYSTEMNAME=S4H
export DIR_INSTANCE=/usr/sap/S4H/HDB00
export DIR_EXECUTABLE=$DIR_INSTANCE/exe
export PATH=$DIR_INSTANCE:$DIR_EXECUTABLE:$PATH
export LD_LIBRARY_PATH=$DIR_EXECUTABLE:$LD_LIBRARY_PATH
alias cdexe='cd $DIR_EXECUTABLE'
alias cdhdb='cd $DIR_INSTANCE'
alias cdtrace='cd $DIR_INSTANCE/$VTHOSTNAME/trace'
alias cdcoc='cd /usr/sap/$SAPSYSTEMNAME/SYS/global/hdb/custom/config'
alias cdpy='cd $DIR_INSTANCE/exe/python_support'
alias cdglo='cd /usr/sap/$SAPSYSTEMNAME/SYS/global'
alias cdpro='cd /usr/sap/$SAPSYSTEMNAME/SYS/profile'`,

  '/home/s4hadm/.sapenv_s4hdb01.sh':`# SAP 환경 설정 (로그인 시 .profile 이 읽어 들인다)
SAPSYSTEMNAME=S4H; export SAPSYSTEMNAME
. /usr/sap/S4H/HDB00/hdbenv.sh`,

  '/root/.bash_profile':`# ~/.bash_profile
[ -f ~/.bashrc ] && . ~/.bashrc
export PATH=$PATH:/usr/sbin:/sbin`,
  '/root/.bashrc':`alias ll='ls -l'
alias l='ls -la'`,

  '/var/log/secure':`May  8 08:50:03 s4hdb01 sshd[39120]: Accepted publickey for s4hadm from 10.10.1.51 port 40318 ssh2
May  8 08:50:03 s4hdb01 sshd[39120]: pam_unix(sshd:session): session opened for user s4hadm(uid=1001) by (uid=0)
May  8 09:03:27 s4hdb01 su: (to root) s4hadm on pts/0
May  8 09:03:27 s4hdb01 su: pam_unix(su-l:session): session opened for user root(uid=0) by s4hadm(uid=1001)`,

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
[Thr 140521] Start sapstartsrv (pid 1633), saposcol (pid 3391)
[Thr 140521] saphostexec running`,
  '/usr/sap/hostctrl/work/sapstartsrv.log':`trc file: "sapstartsrv.log", trc level: 0, release: "722"
pid        1633
Thu Apr 23 06:19:39 2026
Initializing SAPHostControl Webservice
Starting WebService thread, listening on port 1128`,
  '/usr/sap/hostctrl/work/dev_coll':`trc file: "dev_coll", trc level: 2, release: "722"
Thu Apr 23 06:19:40 2026
saposcol: collector started, interval 10 sec
saposcol: shared memory attached (key 0x4dbe)`,
});
// 데이터 볼륨 디렉터리의 표식 파일은 실제로도 빈 파일
['hdb00001','hdb00003.00003'].forEach(d=>{FILES_DB[`/hana/data/S4H/mnt00001/${d}/__DO_NOT_TOUCH_FILES_IN_THIS_DIRECTORY__`]='';});
// 물리 위치(/hana/shared)와 /usr/sap 쪽 경로는 같은 파일 — 내용을 맞춘다
FILES_DB['/hana/shared/S4H/profile/S4H_HDB00_s4hdb01']=FILES_DB['/usr/sap/S4H/SYS/profile/S4H_HDB00_s4hdb01'];
FILES_DB['/hana/shared/S4H/HDB00/trace/backup.log']=FILES_DB['/usr/sap/S4H/HDB00/s4hdb01/trace/backup.log'];

/* ───────────────────────────────────────────
   DB2 서버(s4hdb02, HSR Secondary) 파일시스템
   DB1 데이터에서 호스트명만 치환해 파생한다. (/etc/* 공용 파일은 내용 동일)
   global.ini [system_replication] 은 Secondary(SYNC / logreplay) 값으로 교체.
─────────────────────────────────────────── */
function _toDb2(s){return s.replace(/s4hdb01/g,'s4hdb02');}
const _DB2_SHARED_FILE=/^\/etc\/(hosts|fstab|resolv\.conf)$/;
const FS_DB2={}, FILES_DB2={};
Object.entries(FS_DB).forEach(([dir,list])=>{FS_DB2[_toDb2(dir)]=list.map(_toDb2);});
Object.entries(FILES_DB).forEach(([path,body])=>{
  FILES_DB2[_toDb2(path)]=_DB2_SHARED_FILE.test(path)?body:_toDb2(body);
});
FILES_DB2['/hana/shared/S4H/global/hdb/custom/config/global.ini']=
  FILES_DB2['/hana/shared/S4H/global/hdb/custom/config/global.ini'].replace(
    /mode        = primary\nactual_mode = primary\nsite_id     = 1\nsite_name   = SITE_1/,
    'mode           = sync\nactual_mode    = sync\nsite_id        = 2\nsite_name      = SITE_2\noperation_mode = logreplay');
