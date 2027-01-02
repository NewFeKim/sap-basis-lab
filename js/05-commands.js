/* ───────────────────────────────────────────
   명령어 핸들러 테이블 (CMDS)
─────────────────────────────────────────── */
const CMDS={

  help(){
    if(activeTab==='db'){
      apl([
        `─── SAP Basis OS Training Terminal ${APP_VERSION} (DB Server) ──────────`,
        '  [HANA 기동/정지 — HDB 방식]',
        '    HDB start      HDB stop      HDB info      HDB version',
        '',
        '  [HANA 기동/정지 — sapcontrol 방식]',
        '    sapcontrol -nr 00 -function Start',
        '    sapcontrol -nr 00 -function Stop',
        '    sapcontrol -nr 00 -function StopWait',
        '',
        '  [HANA 상태 조회 — sapcontrol]',
        '    sapcontrol -nr 00 -function GetProcessList',
        '    sapcontrol -nr 00 -function GetSystemInstanceList',
        '    sapcontrol -nr 00 -function GetAlertTree',
        '    sapcontrol -nr 00 -function GetVersionInfo',
        '    sapcontrol -nr 00 -function ParameterValue INSTANCE_NAME   (프로파일 파라미터)',
        '',
        '  [HANA SQL]',
        '    hdbsql -i 00 -u SYSTEM -p <pw> "SELECT * FROM M_SERVICES"',
        '    hdbsql -i 00 -u SYSTEM -p <pw> "SELECT * FROM M_DATABASES"',
        '    hdbsql -i 00 -u SYSTEM -p <pw> "SELECT * FROM M_DISK_USAGE"',
        '    hdbsql -i 00 -u SYSTEM -p <pw> "SELECT * FROM M_BACKUP_CATALOG"',
        '    hdbsql -i 00 -u SYSTEM -p <pw> "SELECT * FROM M_CONNECTIONS"',
        '    hdbsql -i 00 -u SYSTEM -p <pw> "SELECT * FROM M_SYSTEM_OVERVIEW"',
        '',
        '  [HANA 진단]',
        '    hdbcons "replication info"  (⚠ 전문가 전용)',
        '    hdbbackupdiag --check',
        '    hdbbackupcheck <backup-prefix>',
        '',
        '  [HANA 사용자 스토어]',
        '    hdbuserstore list',
        '    hdbuserstore get <KEY>',
        '    hdbuserstore set <KEY> <HOST:PORT> <USER> <PW>',
        '    hdbuserstore delete <KEY>',
        '',
        '  [HANA SQL — 추가]',
        '    hdbsql -i 00 -u SYSTEM -p <pw> "SELECT * FROM M_VOLUME_SIZES"',
        '    hdbsql -i 00 -u SYSTEM -p <pw> "SELECT * FROM M_LICENSE"',
        '',
        '  [파일시스템]',
        '    ls [-la] [path]    cd [path]    cat <file>    pwd',
        '    vi <file>    less <file>    find <path> -name "*.trc"',
        '',
        '  [텍스트 처리]',
        '    grep [-v|-i|-n] <pattern> <file>    tail [-f] <file>',
        '    head [-n N] <file>    wc -l <file>',
        '',
        '  [OS 리소스]',
        '    df -h    free -m    top    ps aux    netstat -tlnp',
        '    du -sh <path>    du -h --max-depth=1 <path>',
        '    ping [-c N] <host>',
        '',
        '  [서비스 관리]',
        '    systemctl status SAPS4H_00        systemctl list-units',
        '    systemctl status saphostagent',
        '',
        '  [System Replication — 이중화 모드]',
        '    hdbnsutil -sr_state               hdbnsutil -sr_stateConfiguration',
        '    HDBSettings.sh systemReplicationStatus.py      (echo $? → 15 = ACTIVE)',
        '    hdbsql … "SELECT * FROM M_SERVICE_REPLICATION"',
        '    hdbnsutil -sr_takeover            (Secondary 에서)',
        '    hdbnsutil -sr_register --remoteHost=… --remoteInstance=00 --replicationMode=sync --operationMode=logreplay --name=…',
        '',
        '  [OS 점검 / 이동 별칭]',
        '    mount    lsblk    ip a    ulimit -a    sysctl vm.max_map_count    ipcs -m',
        '    /usr/sap/hostctrl/exe/saphostctrl -function ListDatabases',
        '    cdtrace  cdhdb  cdexe  cdcoc  cdpy   (s4hadm 의 이동 별칭)',
        '',
        '  [환경/기타]',
        '    env | grep HDB    hostname    date    whoami    history',
        '    echo $DIR_INSTANCE    su - s4hadm    su - root    exit    clear',
        '──────────────────────────────────────────────────────────────',
      ]);
    }else{
      apl([
        `─── SAP Basis OS Training Terminal ${APP_VERSION} ────────────────────`,
        '  [SAP 기동/정지]',
        '    startsap [r3|ascs]       stopsap [r3|ascs]',
        '',
        '  [sapcontrol]',
        '    sapcontrol -nr 00 -function GetProcessList',
        '    sapcontrol -nr 00 -function GetSystemInstanceList',
        '    sapcontrol -nr 00 -function GetAlertTree',
        '    sapcontrol -nr 00 -function ParameterValue <param>',
        '    sapcontrol -nr 00 -function ABAPGetWPTable',
        '    sapcontrol -nr 00 -function GetQueueStatistic',
        '    sapcontrol -nr 00 -function ABAPReadSyslog',
        '    sapcontrol -nr 00 -function GetEnvironment',
        '',
        '  [SAP 진단]',
        '    dpmon          sm50          R3trans -d',
        '    lgtst -H s4happ01 -S sapmsS4H',
        '',
        '  [SAP OS 도구]',
        '    sappfpar -v <param> pf=<profile>',
        '    sappfpar check pf=<profile>',
        '    saposcol [-s|-v|-l|-k|-d|-m]   (SAP Host Agent 소속)',
        '    disp+work -V',
        '  [SAP 커널 패치 — AP1]',
        '    SAPCAR -tvf <SAR>    SAPCAR -xvf <SAR> -R <dir>    ./saproot.sh S4H (root)',
        '    sapcpe pf=<profile>  kernel [status|reset]  (패치 파일: /sapmnt/S4H/kernel_patch)',
        '    sapcontrol -nr 00 -function StartSystem',
        '    sapcontrol -nr 00 -function StopSystem',
        '    sapcontrol -nr 00 -function RestartService',
        '',
        '  [파일시스템]',
        '    ls [-la] [path]    cd [path]    cat <file>    pwd',
        '    vi <file>    less <file>    head [-n N] <file>',
        '    find <path> -name "*.log"    find <path> -type f',
        '    chmod <mode> <file>    chown <user> <file>',
        '    cp [-pr] <src> <dst>    mv <src> <dst>    mkdir [-p] <dir>    rm [-rf] <path>',
        '',
        '  [텍스트 처리]',
        '    grep [-v|-i|-n] <pattern> <file>',
        '    tail [-f] [-n N] <file>',
        '    head [-n N] <file>    wc -l <file>',
        '    cat <file> | sort    cat <file> | uniq',
        '',
        '  [파이프 & 리다이렉션]',
        '    ps aux | grep dw            ps aux | grep dw | wc -l',
        '    cat dev_w0 | grep -i "error" | head -5',
        '    <cmd> | grep [-i|-v|-c|-n] | sort | uniq | head | tail | wc -l | less',
        "    ps -ef | grep dw | awk '{print $2}'      cut -d: -f1 /etc/passwd",
        "    cat <file> | sed -n '1,5p'               sed 's/old/new/g' <file>",
        '    ps aux > /tmp/out.txt       cat /tmp/out.txt',
        '',
        '  [명령 연결 / 도움말]',
        '    cd /tmp ; ls            cmd1 && cmd2 (앞이 성공하면)      cmd1 || cmd2 (앞이 실패하면)',
        '    echo $?  (직전 종료 상태)      <명령> --help      man <명령>',
        '',
        '  [OS 리소스]',
        '    df -h    free -m    top    uptime    vmstat',
        '    ps aux [| grep <name>]',
        '    netstat -tlnp    ss -tlnp    lsof -i :<port>',
        '    du -sh <path>    du -h --max-depth=1 <path>',
        '    ping [-c N] <host>',
        '',
        '  [서비스 관리]',
        '    systemctl status SAPS4H_00        systemctl list-units',
        '    /usr/sap/hostctrl/exe/saphostexec -status        (SAP Host Agent)',
        '    /usr/sap/hostctrl/exe/saphostctrl -function ListInstances',
        '    sapcontrol -nr 00 -function StartService S4H   (sapstartsrv 재시작)',
        '    sapcontrol -nr 01 -function GetProcessList     (AP1: ASCS01 — 메시지 서버·엔큐 서버)',
        '',
        '  [장애 주입 — 시뮬레이터 전용]',
        '    fault list      fault on <이름>      fault off all',
        '',
        '  [OS 점검]',
        '    mount | grep nfs    lsblk    ip a    ip r    ulimit -a    sysctl kernel.sem',
        '    ipcs -m    cleanipc 00 show    crontab -l    rpm -qa | grep sap    which <명령>',
        '    cdexe  cdpro  cdglo  cdD   (s4hadm 의 이동 별칭)',
        '',
        '  [환경/기타]',
        '    env | grep SAP    echo $SAPSYSTEMNAME    hostname    date    whoami    uname -a',
        '    su - s4hadm    su - root    exit    clear    history',
        '──────────────────────────────────────────────────────────────',
      ]);
    }
  },

  clear(){document.getElementById('output').innerHTML='';},
  pwd(){ap(cwd);},
  whoami(){ap(user);},
  hostname(){ap(HOST);},
  date(){ap(new Date().toString());},
  uptime(){
    const load=activeTab==='db'?'0.82, 0.91, 1.03':'1.23, 1.45, 1.51';
    ap(` 09:42:17 up 14 days,  3:22,  2 users,  load average: ${load}`);
  },
  history(){hist.slice(-30).forEach((h,i)=>ap(`  ${String(i+1).padStart(3)}  ${h}`));},

  uname(args){
    if(args.includes('-a'))
      ap(`Linux ${HOST} 5.14.21-150400.24.81-default #1 SMP PREEMPT_DYNAMIC Wed Jan 31 06:34:21 UTC 2024 x86_64 x86_64 x86_64 GNU/Linux`);
    else ap('Linux');
  },

  ls(args){
    let showHidden=false,longFmt=false,path='';
    args.forEach(a=>{
      if(a.startsWith('-')){if(a.includes('a'))showHidden=true;if(a.includes('l'))longFmt=true;}
      else path=a;
    });
    const target=rp(path||'');
    const entries=FS[target];
    // 긴 형식 한 행 (dir 안의 항목 e)
    const longLine=(dir,e,label)=>{
      const full=(dir==='/'?'':dir)+'/'+e;
      const isDir=!!FS[full];
      // 크기: FILE_META 우선, 없으면 파일명 기반 고정값 (실행할 때마다 바뀌지 않도록 난수 미사용)
      const meta=FILE_META[full];
      const size=isDir?'4096':meta?(meta.size_mb<1?Math.round(meta.size_mb*1024)+'K':meta.size_mb>=1024?Math.round(meta.size_mb/1024)+'G':Math.round(meta.size_mb)+'M')
        :([...e].reduce((a,ch)=>(a*31+ch.charCodeAt(0))%977,7)%80+4)+'K';
      const owner=/^\/(etc|root|var|proc|dev|usr\/(bin|lib|local))(\/|$)/.test(full)||dir==='/'
        ||(activeServer==='db1'&&faults.hanaSvcFail&&!_hsfCauseFixed&&full===HSF_FILE)?'root   root  ':'s4hadm sapsys';
      // 커널 디렉터리: 실행 파일은 rwxr-xr-x, saproot.sh 가 적용된 중앙 디렉터리의 icmbnd·sapuxuserchk 는 root 소유 + setuid
      const kd=activeServer==='ap1'&&kdirs[kreal(dir)], exe=!isDir&&(!!binaryKind(full)&&!/\.SAR$/.test(e)||!!kd&&/\.sh$|^(startsap|stopsap)$/.test(e));
      const suid=kd&&kreal(dir)===KDIR_CENTRAL&&kRootDone&&K_SUID.includes(e);
      // 인스턴스 디렉터리의 sapuxuserchk: chown root:sapsys + chmod u+s,o-rwx 로 맞춘다 (Note 927637)
      const sux=activeServer==='ap1'&&full===KDIR_INST+'/sapuxuserchk'?kSux:activeServer==='ap2'&&e==='sapuxuserchk'?{own:true,suid:true}:null;
      const mode=isDir?'drwxr-xr-x':suid||sux&&sux.suid?'-rwsr-x---':exe?'-rwxr-xr-x':'-rw-r--r--';
      ap(`${mode}  ${isDir?2:1} ${suid||sux&&sux.own?'root   sapsys':owner} ${size.padStart(6)} May  8 09:14 ${label||(isDir?e+'/':e)}`);
    };
    if(!entries){
      if(isFile(target)){
        // 파일 하나를 지정: 긴 형식이면 그 파일의 행, 아니면 이름만
        if(longFmt)longLine(target.split('/').slice(0,-1).join('/')||'/',target.split('/').pop(),path);
        else ap(path);
        return;
      }
      ap(`ls: cannot access '${path||target}': No such file or directory`,'er');return;
    }
    if(longFmt){
      ap(`total ${entries.length*4}`,'mu');
      entries.forEach(e=>longLine(target,e));
    }else{
      ap(entries.map(e=>{const f=(target==='/'?'':target)+'/'+e;return FS[f]?e+'/':e;}).join('   '));
    }
  },

  cd(args){
    const target=rp(args[0]||homeOf(user));
    if(FS[target]){cwd=target;up();return;}
    const par=target.split('/').slice(0,-1).join('/')||'/';
    const nm=target.split('/').pop();
    if(FS[par]&&FS[par].includes(nm))ap(`bash: cd: ${args[0]}: Not a directory`,'er');
    else ap(`bash: cd: ${args[0]}: No such file or directory`,'er');
  },

  cat(args){
    if(!args.length){ap('Usage: cat <file>','wa');return;}
    const target=rp(args[0]);
    if(FILES[target]){
      FILES[target].split('\n').forEach(l=>ap(l,/(ERROR|FAIL)/i.test(l)?'er':/WARN/i.test(l)?'wa':''));
      return;
    }
    if(FS[target])return ap(`cat: ${args[0]}: Is a directory`,'er');
    if(isFile(target)){
      if(FILES[target]==='')return;                                   // 빈 파일
      if(isLongScript(target))return ap('(스크립트 파일 — 시뮬레이터에는 내용을 싣지 않았습니다)','mu');
      if(binaryKind(target))return ap(`(바이너리 파일 — 내용을 표시하지 않습니다. 종류는 file ${args[0]} 로 확인)`,'mu');
      return ap('(파일 내용 없음 — 시뮬레이션 환경)','mu');
    }
    ap(`cat: ${args[0]}: No such file or directory`,'er');
  },

  head(args){
    let n=10,file='';
    for(let i=0;i<args.length;i++){
      if(args[i]==='-n')n=parseInt(args[++i])||10;
      else if(/^-\d+$/.test(args[i]))n=parseInt(args[i].slice(1));
      else file=args[i];
    }
    const content=FILES[rp(file)];
    if(!content){if(!isFile(rp(file)))ap(`head: ${file}: No such file or directory`,'er');return;}
    content.split('\n').slice(0,n).forEach(l=>ap(l));
  },

  wc(args){
    const file=args.find(a=>!a.startsWith('-'));
    if(!file)return ap('사용법: wc -l <file>','wa');
    const content=FILES[rp(file)];
    if(!content){if(!isFile(rp(file)))ap(`wc: ${file}: No such file or directory`,'er');return;}
    ap(`${String(content.split('\n').length).padStart(6)} ${file}`);
  },

  tail(args){doTail(args);},
  grep(args){
    const flags=[],rest=[];
    args.forEach(a=>a.startsWith('-')&&a.length>1?flags.push(...a.slice(1)):rest.push(a));
    const opts=flags.join(''),pattern=rest[0]||'',file=rest[1]||'';
    if(!pattern)return ap('사용법: grep [-v|-i|-n] <pattern> <file>','wa');
    if(!file)return ap('(파이프 모드: 위 출력에서 패턴 검색)','mu');
    doGrep(pattern,file,opts);
  },
  find(args){doFind(args);},
  vi(args){doVi(args);},
  vim(args){doVi(args);},
  less(args){
    if(!args[0])return ap('사용법: less <file>','wa');
    const content=FILES[rp(args[0])];
    if(!content){if(!isFile(rp(args[0])))ap(`less: ${args[0]}: No such file or directory`,'er');return;}
    showPager(content.split('\n'));
  },
  more(args){CMDS.less(args);},
  // 텍스트 필터 — 파이프 뒤에서는 rc() 가 applyFilter 로 처리하고, 여기서는 "<명령> … <파일>" 형태를 처리한다
  sort(args){runFileFilter('sort',args);},
  uniq(args){runFileFilter('uniq',args);},
  cut(args){runFileFilter('cut',args);},
  sed(args){runFileFilter('sed',args);},
  awk(args){runFileFilter('awk',args);},

  man(args){
    if(!args[0])return ap('What manual page do you want?','wa');
    if(!Object.prototype.hasOwnProperty.call(CMDS,args[0]))return ap(`No manual entry for ${args[0]}`,'er');
    cmdHelp(args[0]);
  },

  chmod(args){
    if(args.length<2)return ap('사용법: chmod <mode> <file>','wa');
    const target=rp(args[1]);
    if(!isFile(target)&&!FS[target])return ap(`chmod: ${args[1]}: No such file or directory`,'er');
    if(activeServer==='ap1'&&kreal(target)===KDIR_INST+'/sapuxuserchk'){
      // Note 927637: chmod u+s,o-rwx sapuxuserchk → -rwsr-x---
      if(user!=='root'&&kSux.own){ap(`chmod: changing permissions of '${args[1]}': Operation not permitted`,'er');return;}
      if(/u\+s|^[42][0-7]{3}$/.test(args[0])){kSux.suid=true;_stateChanged();}
      else if(/u-s|^0?[0-7]{3}$/.test(args[0])){kSux.suid=false;_stateChanged();}
      return;   // 실제 chmod 는 성공 시 아무것도 출력하지 않는다
    }
    ap(`chmod ${args[0]} ${args[1]}  (적용됨)`,'su');
  },
  chown(args){
    if(args.length<2)return ap('사용법: chown <owner>[:<group>] <file>','wa');
    const target=rp(args[args.length-1]),owner=args.find(a=>!a.startsWith('-'));
    if(!isFile(target)&&!FS[target])return ap(`chown: cannot access '${args[args.length-1]}': No such file or directory`,'er');
    if(user!=='root')return ap(`chown: changing ownership of '${args[args.length-1]}': Operation not permitted`,'er');
    if(activeServer==='ap1'&&kreal(target)===KDIR_INST+'/sapuxuserchk'){
      // Note 927637: chown root:sapsys sapuxuserchk. 소유자를 바꾸면 s-bit 은 지워진다(리눅스 동작) → 이어서 chmod u+s,o-rwx
      kSux={own:/^root(:sapsys)?$/.test(owner),suid:false};_stateChanged();
      return;
    }
    // 장애 주입 hanaSvcFail 의 원인(데이터 볼륨 파일 소유자가 root)을 바로잡는다 → 이후 서비스 재기동 시 정상화
    if(activeServer==='db1'&&faults.hanaSvcFail&&/^s4hadm(:sapsys)?$/.test(owner)&&(target===HSF_FILE||target===HSF_FILE.replace(/\/[^/]+$/,''))){
      _hsfCauseFixed=true;
      ap('(소유자를 s4hadm:sapsys 로 되돌렸습니다 — 이제 HANA 를 재기동하면 indexserver 가 데이터 볼륨을 열 수 있습니다: su - s4hadm → HDB stop → HDB start)','mu');
      return;
    }
    ap(`(시뮬레이터: 소유자 변경은 표시만 합니다 — ${owner} → ${args[args.length-1]})`,'mu');
  },

  ps(args){
    // 실제 SAP 프로세스명: sapstart 가 실행 파일을 dw.sap<SID>_<INST>(disp+work), ms.sap…(메시지 서버), ig.sap…(IGS) 로 띄운다 (KBA 2525902)
    // ENSA2 엔큐 서버: 프로파일 _ENQ = enq.sap$(SAPSYSTEMNAME)_$(INSTANCE_NAME) (Note 2501860, KBA 3326532)
    // HANA 데몬: sapstart 가 <DIR_HOME=…/trace>/hdb.sap<SID>_HDB<NR> 로 hdbdaemon 을 실행 (KBA 2095794 의 HDB info, KBA 3588963 프로파일)
    let procs;
    if(activeTab==='db'){
      const pf=`/usr/sap/S4H/SYS/profile/S4H_HDB00_${HOST}`;
      procs=[
        {u:'root',  pid:1,     cpu:'0.0',mem:'0.0', cmd:'/sbin/init splash',always:true},
        {u:'root',  pid:512,   cpu:'0.0',mem:'0.0', cmd:'/usr/sbin/sshd -D',always:true},
        {u:'root',  pid:1630,  cpu:'0.0',mem:'0.1', cmd:'/usr/sap/hostctrl/exe/saphostexec pf=/usr/sap/hostctrl/exe/host_profile',always:true},
        {u:'sapadm',pid:1633,  cpu:'0.0',mem:'0.2', cmd:'/usr/sap/hostctrl/exe/sapstartsrv pf=/usr/sap/hostctrl/exe/host_profile -D',always:true},
        ...(window._saposcolOn===false?[]:[{u:'root',pid:3391,cpu:'0.1',mem:'0.1',cmd:'/usr/sap/hostctrl/exe/saposcol -l -w60 pf=/usr/sap/hostctrl/exe/host_profile',always:true}]),
        {u:'s4hadm',pid:34760, cpu:'0.1',mem:'0.2', cmd:`/usr/sap/S4H/HDB00/exe/sapstartsrv pf=${pf} -D -u s4hadm`,always:true},
        {u:'s4hadm',pid:34758, cpu:'0.0',mem:'0.0', cmd:`sapstart pf=${pf}`},
        ...HDB_PROCS.filter(p=>!(p.name==='hdbindexserver'&&idxFailed())).map(p=>({u:'s4hadm',pid:p.pid,cpu:p.cpu,mem:p.mem,
          cmd:p.name==='hdbdaemon'?`/usr/sap/S4H/HDB00/${HOST}/trace/hdb.sapS4H_HDB00 -d -nw -f /usr/sap/S4H/HDB00/${HOST}/daemon.ini pf=${pf}`:p.name+(p.arg||'')})),
        {u:user,    pid:39981, cpu:'0.0',mem:'0.0', cmd:'-bash',always:true},
      ];
    }else{
      const inst=apInst();
      const pfI=`/usr/sap/S4H/SYS/profile/${inst.profile}`, pfA='/usr/sap/S4H/SYS/profile/S4H_ASCS01_s4happ01';
      const dw=`dw.sapS4H_${inst.name} pf=${pfI}`;
      const isAp1=activeServer==='ap1';
      procs=[
        {u:'root',   pid:1,    cpu:'0.0',mem:'0.0',cmd:'/sbin/init splash',always:true},
        {u:'root',   pid:512,  cpu:'0.0',mem:'0.0',cmd:'/usr/sbin/sshd -D',always:true},
        {u:'root',   pid:1630, cpu:'0.0',mem:'0.1',cmd:'/usr/sap/hostctrl/exe/saphostexec pf=/usr/sap/hostctrl/exe/host_profile',always:true},
        {u:'sapadm', pid:1633, cpu:'0.0',mem:'0.2',cmd:'/usr/sap/hostctrl/exe/sapstartsrv pf=/usr/sap/hostctrl/exe/host_profile -D',always:true},
        ...(window._saposcolOn===false?[]:[{u:'root',pid:24315,cpu:'0.1',mem:'0.1',cmd:'/usr/sap/hostctrl/exe/saposcol -l -w60 pf=/usr/sap/hostctrl/exe/host_profile',always:true}]),
        // sapstartsrv 는 인스턴스마다 하나 — 인스턴스가 정지해도 남는다 (장애 주입 startsrvDown 이면 D00 것이 없다)
        ...(isAp1?[{u:'s4hadm',pid:28460,cpu:'0.1',mem:'0.2',cmd:`/usr/sap/S4H/ASCS01/exe/sapstartsrv pf=${pfA} -D -u s4hadm`,always:true}]:[]),
        ...(isAp1&&faults.startsrvDown?[]:[{u:'s4hadm',pid:28470,cpu:'0.1',mem:'0.2',cmd:`/usr/sap/S4H/${inst.name}/exe/sapstartsrv pf=${pfI} -D -u s4hadm`,always:true}]),
        ...(isAp1&&ascsOn?[
          {u:'s4hadm', pid:28463,cpu:'0.0',mem:'0.0',cmd:`sapstart pf=${pfA}`,always:true},
          {u:'s4hadm', pid:28465,cpu:'0.1',mem:'0.2',cmd:`ms.sapS4H_ASCS01 pf=${pfA}`,always:true},
          {u:'s4hadm', pid:28466,cpu:'0.1',mem:'0.3',cmd:`enq.sapS4H_ASCS01 pf=${pfA}`,always:true},
        ]:[]),
        {u:'s4hadm', pid:28471,cpu:'0.0',mem:'0.0',cmd:`sapstart pf=${pfI}`},
        {u:'s4hadm', pid:28472,cpu:'2.1',mem:'5.3',cmd:dw},   // 디스패처
        {u:'s4hadm', pid:28481,cpu:'0.0',mem:'0.1',cmd:`ig.sapS4H_${inst.name} -mode=profile pf=${pfI}`}, // IGS watchdog(igswd_mt) — sapstart 가 ig.sap… 로 실행 (KBA 2525902)
        {u:'s4hadm', pid:28483,cpu:'0.1',mem:'0.3',cmd:`gwrd -dp pf=${pfI}`},
        {u:'s4hadm', pid:28490,cpu:'0.4',mem:'1.2',cmd:`icman -attach pf=${pfI}`},
        ...wpTable().map(r=>({u:'s4hadm',pid:r.pid,cpu:r.st==='Run'?'1.8':'0.2',mem:'0.8',cmd:dw})),   // Work Process (디스패처의 자식)
        {u:user,     pid:29981,cpu:'0.0',mem:'0.0',cmd:'-bash',always:true},
      ];
    }
    ap(`USER       PID    %CPU %MEM COMMAND`,'mu');
    const active=activeTab==='db'?dbOn:sapOn;
    procs
      .filter(p=>active||p.always)
      .forEach(p=>ap(`${p.u.padEnd(12)} ${String(p.pid).padEnd(7)} ${p.cpu.padStart(4)} ${p.mem.padStart(5)} ${p.cmd}`));
    if(!active)ap(`(${activeTab==='db'?'HANA':'SAP 인스턴스'} 프로세스 없음 — 정지 상태. sapstartsrv 는 계속 실행됩니다)`,'wa');
  },

  df(args){
    // 마운트 구성은 mountTable()(04-core.js) 한 곳에서 관리 — df · mount · /etc/fstab 이 같은 값을 쓴다
    const tgt=(args||[]).filter(a=>!a.startsWith('-')).map(a=>rp(a));
    let rows=mountTable();
    if(tgt.length){
      // df <경로>: 그 경로가 속한 파일시스템만
      const pick=t=>rows.filter(m=>t===m.mp||t.startsWith(m.mp==='/'?'/':m.mp+'/')).sort((x,y)=>y.mp.length-x.mp.length)[0];
      const miss=tgt.find(t=>!FS[t]&&!isFile(t));
      if(miss){ap(`df: ${miss}: No such file or directory`,'er');return;}
      rows=[...new Set(tgt.map(pick))];
    }
    ap('Filesystem                   Size  Used Avail Use% Mounted on');
    rows.forEach(m=>{
      const used=diskFullSim&&m.full?m.full:m.used, sz=parseInt(m.size,10), u=parseFloat(used);
      const pct=Math.round(u/sz*100), avail=sz-u;
      ap(`${m.dev.padEnd(27)} ${m.size.padStart(5)} ${used.padStart(5)} ${((avail<10?avail.toFixed(1):String(Math.round(avail)))+'G').padStart(5)} ${String(pct).padStart(3)}% ${m.mp}`,pct>=95?'er':pct>=85?'wa':'');
    });
  },

  free(){
    if(activeTab==='db'){
      apl(memLowSim?[
        '              total        used        free      shared  buff/cache   available',
        'Mem:          65536       64821         512        1032         203          87', // 부족
        'Swap:         16383       14512        1871',
      ]:[
        '              total        used        free      shared  buff/cache   available',
        'Mem:          65536       48231        3221        1032       14082       15524',
        'Swap:         16383         128       16255',
      ]);
    }else{
      apl(memLowSim?[
        '              total        used        free      shared  buff/cache   available',
        'Mem:          32072       31841         102        1032          129          94', // 부족
        'Swap:          8191        6144        2047',
      ]:[
        '              total        used        free      shared  buff/cache   available',
        'Mem:          32072       18431        4221        1032        9420       12320',
        'Swap:          8191         512        7679',
      ]);
    }
  },

  vmstat(){
    apl(memLowSim?[
      'procs -----------memory---------- ---swap-- -----io---- -system-- ------cpu-----',
      ' r  b   swpd   free   buff  cache   si   so    bi    bo   in   cs us sy id wa st',
      ' 6  4 6291456  98304  20480  83968 1024 2048   512  1024 4521 8123 45 18 22 15  0', // 스왑 활발
    ]:[
      'procs -----------memory---------- ---swap-- -----io---- -system-- ------cpu-----',
      ' r  b   swpd   free   buff  cache   si   so    bi    bo   in   cs us sy id wa st',
      ' 2  0 524288 4321024 102400 9626624   0    1    12    44 1823 3241 12  2 85  1  0',
    ]);
  },

  top(){
    if(activeTab==='db'){
      apl(memLowSim?[
        'top - 09:42:17 up 14 days, 3:22,  2 users,  load average: 8.21, 7.94, 7.03',
        'Tasks: 198 total,   8 running, 184 sleeping,   0 stopped,   6 zombie',
        '%Cpu(s):62.4 us, 18.2 sy,  0.0 ni, 12.1 id,  7.1 wa,  0.0 hi,  0.2 si',
        'MiB Mem : 65536.0 total,   512.0 free, 64821.0 used,   203.0 buff/cache',
        'MiB Swap: 16384.0 total,  1872.0 free, 14512.0 used. (swap 사용 중!)',
        '',
        '  PID USER         PR  NI    VIRT    RES S  %CPU  %MEM     TIME+ COMMAND',
        '34890 s4hadm       20   0  18.5g  18.1g S  62.4  55.3 512:44 hdbindexserver',
        '34766 s4hadm       20   0 2254188  1.8g S  18.2  14.1 221:05 hdbnameserver',
        '34767 s4hadm       20   0  487654  498m S   8.4   3.1  88:18 hdbpreprocessor',
        '34765 s4hadm       20   0  124512   71m S   2.1   1.1  42:33 hdbdaemon',
      ]:[
        'top - 09:42:17 up 14 days, 3:22,  2 users,  load average: 0.82, 0.91, 1.03',
        'Tasks: 198 total,   2 running, 196 sleeping,   0 stopped,   0 zombie',
        '%Cpu(s): 9.1 us,  0.8 sy,  0.0 ni, 88.9 id,  1.0 wa,  0.0 hi,  0.2 si',
        'MiB Mem : 65536.0 total,  3221.0 free, 48231.0 used, 14082.0 buff/cache',
        '',
        '  PID USER         PR  NI    VIRT    RES S  %CPU  %MEM     TIME+ COMMAND',
        '34890 s4hadm       20   0  18.5g   9.2g S   8.7  28.3 312:44 hdbindexserver',
        '34766 s4hadm       20   0 2254188  1.1g S   1.2   3.4 121:05 hdbnameserver',
        '34767 s4hadm       20   0  487654  292m S   0.4   0.9  44:18 hdbpreprocessor',
        '34765 s4hadm       20   0  124512   71m S   0.3   1.1  22:33 hdbdaemon',
      ]);
    }else{
      apl(memLowSim?[
        'top - 09:42:17 up 14 days, 3:22,  2 users,  load average: 6.44, 6.12, 5.88',
        'Tasks: 212 total,   5 running, 203 sleeping,   0 stopped,   4 zombie',
        '%Cpu(s):55.2 us, 22.1 sy,  0.0 ni, 12.4 id,  9.8 wa,  0.0 hi,  0.5 si',
        'MiB Mem : 32072.0 total,   102.0 free, 31841.0 used,   129.0 buff/cache',
        'MiB Swap:  8192.0 total,  2047.0 free,  6144.0 used. (swap 사용 중!)',
        '',
        '  PID USER      PR  NI    VIRT    RES S  %CPU  %MEM     TIME+ COMMAND',
        '28472 s4hadm    20   0 4521852   7.2g S  55.2  22.9 921:12 dw.sapS4H_D00',
        '28490 s4hadm    20   0  987654 996432 S  22.1   3.1 231:05 icman',
        '28473 s4hadm    20   0 1234567 828412 S  12.4   2.6 198:44 dw.sapS4H_D00',
        '28483 s4hadm    20   0  456789 151200 S   4.2   0.5  84:18 gwrd',
      ]:[
        'top - 09:42:17 up 14 days, 3:22,  2 users,  load average: 1.23, 1.45, 1.51',
        'Tasks: 212 total,   1 running, 211 sleeping,   0 stopped,   0 zombie',
        '%Cpu(s): 12.4 us,  1.2 sy,  0.0 ni, 85.2 id,  1.0 wa,  0.0 hi,  0.2 si',
        'MiB Mem : 32072.0 total,  4221.0 free, 18431.0 used,  9420.0 buff/cache',
        '',
        '  PID USER      PR  NI    VIRT    RES S  %CPU  %MEM     TIME+ COMMAND',
        '28472 s4hadm    20   0 4521852 867244 S  18.3   5.3 721:12 dw.sapS4H_D00',
        '28490 s4hadm    20   0  987654 196432 S   3.2   1.2 131:05 icman',
        '28473 s4hadm    20   0 1234567 128412 S   2.1   0.8  98:44 dw.sapS4H_D00',
        '28483 s4hadm    20   0  456789  51200 S   0.1   0.3  44:18 gwrd',
      ]);
    }
    ap('(스냅샷 — 실제 top은 실시간 갱신)','mu');
  },

  netstat(){
    const rows=getListeners();
    ap('Proto Recv-Q Send-Q Local Address    Foreign Addr  State   PID/Program');
    rows.forEach(l=>ap(`tcp   0      0      ${('0.0.0.0:'+l.port).padEnd(16)} 0.0.0.0:*     LISTEN  ${l.pid}/${l.prog}`));
    if(!(activeTab==='db'?dbOn:sapOn))ap(`(${activeTab==='db'?'HANA':'SAP'} 정지 상태 — 서비스 포트는 LISTEN 하지 않고 sshd·sapstartsrv 만 남습니다)`,'wa');
  },

  ss(args){CMDS.netstat(args);},

  lsof(args){
    const portArg=args.find(a=>a.startsWith(':'));
    const port=portArg?parseInt(portArg.slice(1),10):0;
    const rows=getListeners().filter(l=>!port||l.port===port);
    if(!rows.length)return; // 실제 lsof 도 해당 포트를 연 프로세스가 없으면 아무것도 출력하지 않는다 (exit 1)
    ap('COMMAND      PID USER     FD   TYPE NODE NAME','mu');
    rows.forEach((l,i)=>ap(`${l.prog.slice(0,9).padEnd(9)} ${String(l.pid).padStart(6)} ${l.user.padEnd(8)} ${String(3+i%7).padStart(2)}u  IPv4  TCP *:${l.port} (LISTEN)`));
  },

  env(){getEnvList().forEach(l=>ap(l));},

  echo(args){
    // $VAR / ${VAR} 를 현재 서버 환경변수로 치환 (정의되지 않은 변수는 빈 문자열)
    const env=Object.fromEntries(getEnvList().map(e=>{const i=e.indexOf('=');return[e.slice(0,i),e.slice(i+1)];}));
    ap(args.map(a=>a.replace(/\$\?/g,String(_lastRc)).replace(/\$\{?(\w+)\}?/g,(m,k)=>env[k]!==undefined?env[k]:'')).join(' '));
  },

  su(args){
    const t=args.filter(a=>!a.startsWith('-')).pop()||'root';
    if(['s4hadm','root'].includes(t)){
      user=t;
      cwd=homeOf(t);
      up();
      ap(`[${t}@${HOST} ${t==='root'?'~':cwd.split('/').pop()}]`,'su');
    }else ap(`su: user ${t} does not exist`,'er');
  },

  exit(){
    if(user!=='s4hadm'){user='s4hadm';cwd=homeOf(user);up();ap('logout','mu');}
    else ap('(세션 종료 불가 — 시뮬레이터)','mu');
  },

  /* ─── AP 전용 명령어 ─────────────────────── */

  // startsap / stopsap — deprecated 스크립트 (SAP Note 809477 / KBA 1763593). 출력 행은 KBA 2274077·1762827(startsap), 2562274·2185595(stopsap) 기준.
  //   인자: (없음)|all|r3 [<인스턴스>]  — AP1 은 ASCS01 → D00 순으로 기동, D00 → ASCS01 순으로 정지
  startsap(args){
    if(activeTab!=='ap'){ap('bash: startsap: command not found','er');return;}
    const _srv=activeServer,inst=apInst(); // 타이머 완료 전 서버 전환 대비 캡처
    const only=(args.find(a=>/^(ASCS01|D0[01])$/i.test(a))||'').toUpperCase();
    const doAscs=_srv==='ap1'&&(!only||only==='ASCS01')&&!ascsOn;
    const doInst=(!only||only===inst.name)&&!sapOn;
    ap('(참고: startsap 은 deprecated 입니다 — sapcontrol -nr <NR> -function Start 권장. SAP Note 809477)','mu');
    if(!doAscs&&!doInst){ap('(이미 기동 중입니다)','wa');return;}
    const dbOk=dbAvail();
    apl(['Checking S4H Database',dbOk?'Database is running':'Database is not available via R3trans'],dbOk?'':'wa');
    const one=(name,nr)=>apl(['Starting Startup Agent sapstartsrv','OK',`Instance Service on host ${HOST} started`,
      `starting SAP Instance ${name}`,`Startup-Log is written to /home/s4hadm/startsap_${name}.log`,
      `/usr/sap/S4H/${name}/exe/sapcontrol -prot NI_HTTP -nr ${nr} -function Start`,`Instance on host ${HOST} started`]);
    if(doAscs)one('ASCS01','01');
    if(doInst)one(inst.name,inst.nr);
    setTimeout(()=>{
      if(doAscs)setAscsState(true);
      if(!doInst)return;
      if(_srv==='ap1'&&faults.startsrvDown)setFault('startsrvDown',false);   // startsap 이 sapstartsrv 도 다시 띄운다
      if(_srv==='ap1'&&ipcLeft){
        apS(_srv,`(${inst.name} 은 기동하지 못했습니다 — 이전 실행이 남긴 공유 메모리가 있습니다: cleanipc ${inst.nr} show → cleanipc ${inst.nr} remove)`,'er');
        return;
      }
      const kErr=kernelStart(_srv);   // sapcpe 복사 + 커널 상태 판정
      if(kErr){apS(_srv,`(${kErr})`,'er');_stateChanged();return;}
      if(!dbAvail()){
        apS(_srv,`(${inst.name} 은 기동하지 못했습니다 — Work Process 가 DB 에 접속하지 못해 종료됐습니다. DB 를 먼저 기동한 뒤 다시 실행하세요)`,'er');
        return;
      }
      setSapState(_srv,true);
      apS(_srv,`(${inst.name} 기동 완료 — sapcontrol -nr ${inst.nr} -function GetProcessList 로 확인하세요)`,'mu');
      kernelNotes(_srv).forEach(t=>apS(_srv,t,'wa'));
    },1200);
  },

  stopsap(args){
    if(activeTab!=='ap'){ap('bash: stopsap: command not found','er');return;}
    const _srv=activeServer,inst=apInst(); // 타이머 완료 전 서버 전환 대비 캡처
    const only=((args||[]).find(a=>/^(ASCS01|D0[01])$/i.test(a))||'').toUpperCase();
    const doInst=(!only||only===inst.name)&&sapOn;
    const doAscs=_srv==='ap1'&&(!only||only==='ASCS01')&&ascsOn;
    ap('(참고: stopsap 은 deprecated 입니다 — sapcontrol -nr <NR> -function Stop 권장. SAP Note 809477)','mu');
    if(!doAscs&&!doInst){ap('(이미 정지 상태입니다)','wa');return;}
    const one=(name,nr)=>apl([`stopping the SAP instance ${name}`,`Shutdown-Log is written to /home/s4hadm/stopsap_${name}.log`,
      `/usr/sap/S4H/${name}/exe/sapcontrol -prot NI_HTTP -nr ${nr} -function Stop`,`Instance on host ${HOST} stopped`,'Waiting for cleanup of resources','......']);
    if(doInst)one(inst.name,inst.nr);
    if(doAscs)one('ASCS01','01');
    setTimeout(()=>{
      if(doInst)setSapState(_srv,false);
      if(doAscs)setAscsState(false);
    },600);
  },

  sapcontrol(args){
    const joined=args.join(' ');
    const func=(joined.match(/-function\s+(\S+)/)||[])[1]||'';
    const param=(joined.match(/-function\s+\S+\s+(\S+)/)||[])[1]||'';
    const nr=(joined.match(/-nr\s+(\S+)/)||[])[1];
    const now=new Date();
    const ts=`${String(now.getDate()).padStart(2,'0')}.${String(now.getMonth()+1).padStart(2,'0')}.${now.getFullYear()} ${String(now.getHours()).padStart(2,'0')}:${String(now.getMinutes()).padStart(2,'0')}:${String(now.getSeconds()).padStart(2,'0')}`;
    const echo=()=>{ap(ts);ap(func);};
    const _srv=activeServer; // 타이머 완료 전 서버 전환 대비 캡처
    const refused=()=>{
      ap('FAIL: NIECONN_REFUSED (Connection refused), NiRawConnect failed in plugin_fopen()','er');
      ap('sapcontrol: exit status: 1','er');
    };
    if(!func){ap('사용법: sapcontrol -nr <인스턴스번호> -function <FunctionName>','wa');return;}

    // 인스턴스 번호 검증 — sapcontrol 은 해당 호스트의 sapstartsrv(포트 5<NR>13)에 접속한다.
    // 그 번호의 인스턴스가 이 호스트에 없으면 접속 자체가 거부된다.
    const validNr={ap1:['00','01'],ap2:['01'],db1:['00'],db2:['00']}[_srv]||['00'];
    if(nr!==undefined&&!validNr.includes(nr)){
      echo();refused();
      ap(`(${HOST} 에는 ${nr}번 인스턴스가 없습니다 — 이 호스트의 인스턴스 번호: ${validNr.join(', ')})`,'mu');
      return;
    }

    // GetSystemInstanceList — AP/DB 어느 인스턴스에서 실행해도 시스템 전체 목록 반환
    // 열 형식·값(instanceNr 은 0 채움 없음, HANA startPriority 0.3, features HDB|HDB_WORKER): KBA 2261671 의 실제 출력 기준
    const sysRows=()=>{
      const col=on=>on?'GREEN':'GRAY';
      const dbCol=s=>!(s==='db1'?db1On:db2On)?'GRAY':(s==='db1'&&faults.hanaSvcFail)?'RED':'GREEN';
      const rows=[
        'hostname, instanceNr, httpPort, httpsPort, startPriority, features, dispstatus',
        `s4happ01, 1, 50113, 50114, 1, MESSAGESERVER|ENQUE, ${col(ascsOn)}`,
        `s4happ01, 0, 50013, 50014, 3, ABAP|GATEWAY|ICMAN|IGS, ${!ap1On?'GRAY':(ascsOn&&dbAvail()?'GREEN':'YELLOW')}`,
        `s4hdb01, 0, 50013, 50014, 0.3, HDB|HDB_WORKER, ${dbCol('db1')}`,
      ];
      if(haMode)rows.push(
        `s4happ02, 1, 50113, 50114, 3, ABAP|GATEWAY|ICMAN|IGS, ${!ap2On?'GRAY':(ascsOn&&dbAvail()?'GREEN':'YELLOW')}`,
        `s4hdb02, 0, 50013, 50014, 0.3, HDB|HDB_WORKER, ${dbCol('db2')}`,
      );
      return rows;
    };

    /* ── DB 서버 (HANA 인스턴스 제어) ── */
    if(activeTab==='db'){
      // Start/Stop 은 요청만 접수하고 'OK' 를 돌려준다 (비동기). StartWait/StopWait 은 완료까지 기다린 뒤 OK / FAIL.
      if(func==='Start'||func==='StartSystem'||func==='StartWait'){
        echo();
        if(dbOn&&!idxFailed()){ap('OK','su');ap('(인스턴스는 이미 기동 중입니다)','mu');return;}
        if(func!=='StartWait')ap('OK','su');
        hdbStart(_srv,func==='StartWait');
        return;
      }
      if(func==='Stop'||func==='StopSystem'||func==='StopWait'){
        echo();
        if(!dbOn){ap('OK','su');ap('(인스턴스는 이미 정지 상태입니다)','mu');return;}
        if(func!=='StopWait')ap('OK','su');
        setTimeout(()=>{setDbState(_srv,false);if(func==='StopWait')apS(_srv,'OK','su');apS(_srv,'(HDB00 정지 완료)','mu');},800);
        return;
      }
      echo();
      if(func==='GetProcessList'){
        // sapstartsrv 는 HANA 정지 중에도 응답한다 — 정지 시 hdbdaemon 한 줄만 GRAY/Stopped.
        // 프로세스 구성·설명: KBA 3156329 (HANA 2.0 MDC). 서비스 기동 실패는 'RED, Stopped, , , -1' (KBA 2649558 / 3860510).
        if(!dbOn){
          apl(['OK',
            'name, description, dispstatus, textstatus, starttime, elapsedtime, pid',
            'hdbdaemon, HDB Daemon, GRAY, Stopped, , , 34765',
          ],'wa');
          setRc(4); // 정지 상태의 GetProcessList 종료 코드 4 (KBA 1984140)
          return;
        }
        const failed=idxFailed();
        apl(['OK',
          'name, description, dispstatus, textstatus, starttime, elapsedtime, pid',
          ...HDB_PROCS.map(p=>p.name==='hdbindexserver'&&failed
            ?`${p.name}, ${p.desc}, RED, Stopped, , , -1`
            :`${p.name}, ${p.desc}, GREEN, Running, 2026 04 23 ${p.t}, ${p.el}, ${p.pid}`),
        ],failed?'wa':'su');
        if(failed)ap('(hdbindexserver 가 RED — 테넌트 DB S4H 의 indexserver 기동 실패. indexserver 트레이스에서 원인을 확인하세요)','er');
        setRc(failed?2:3); // 3 = 모든 프로세스 정상 기동, 2 = 일부만 (sapcontrol 종료 코드)
      }else if(func==='GetSystemInstanceList'){
        apl(['OK',...sysRows()],dbOn?'su':'wa');
      }else if(func==='GetVersionInfo'){
        // 형식: KBA 3318846 — 'Filename, VersionInfo, Time'. HANA 인스턴스의 sapstartsrv 는 HANA 에 포함된 SAP 커널(753)
        apl(['OK','Filename, VersionInfo, Time',
          '/usr/sap/S4H/HDB00/exe/sapstartsrv, 753, patch 1134, changelist 2167538, RKS compatibility level 1, optU (Mar 10 2023, 21:13:38), linuxx86_64, 2023 03 10 22:02:11']);
        ap('(HANA 자체의 버전은 HDB version 으로 확인합니다)','mu');
      }else if(func==='ParameterValue'){
        // sapcontrol ParameterValue 는 "인스턴스 프로파일" 파라미터를 읽는다 — HANA 의 ini 파라미터는 hdbsql(M_INIFILE_CONTENTS)이나 global.ini 로 확인
        const pv={SAPSYSTEMNAME:'S4H',SAPSYSTEM:'00',INSTANCE_NAME:'HDB00',SAPLOCALHOST:HOST,DIR_INSTANCE:'/usr/sap/S4H/HDB00',
          DIR_EXECUTABLE:'/usr/sap/S4H/HDB00/exe',DIR_HOME:`/usr/sap/S4H/HDB00/${HOST}/trace`,DIR_PROFILE:'/usr/sap/S4H/SYS/profile'};
        if(!param){ap('FAIL: Invalid parameter (usage: -function ParameterValue <parameter>)','er');return;}
        ap('OK','su');
        ap(pv[param]!==undefined?pv[param]:'');
        if(pv[param]===undefined)ap(`(시뮬레이터: 프로파일 파라미터 '${param}' 값은 준비돼 있지 않습니다 — ${Object.keys(pv).join(', ')}. HANA ini 파라미터는 global.ini 를 보세요: cdcoc)`,'mu');
      }else if(func==='GetAlertTree'){
        // 머리말: KBA 3227051 의 실제 출력. 노드 구성은 시뮬레이터 요약
        const t='2026 05 08 09:42:17', dk=diskFullSim?'RED':'GREEN';
        apl(['OK',
          'name, parent, ActualValue, description, Time, AnalyseTool, VisibleLevel, HighAlertValue, AlDescription, AlTime, Tid',
          `S4H, -1, ${dk}, , ${t}, , Operator, ${dk}, , , `,
          `${HOST}_S4H_00, 0, ${dk}, , ${t}, , Operator, ${dk}, , , `,
          `OperatingSystem, 1, ${dk}, , ${t}, , Operator, ${dk}, , , `,
          `CPU_Utilization, 2, GREEN, 9 %, ${t}, , Operator, GREEN, , , `,
          `Free memory, 2, ${memLowSim?'RED':'GREEN'}, ${memLowSim?'512':'3221'} MB, ${t}, , Operator, GREEN, , , `,
          `Filesystems, 2, ${dk}, , ${t}, , Operator, ${dk}, , , `,
          `/hana/data, 5, ${dk}, ${diskFullSim?'96':'24'} %, ${t}, , Operator, ${dk}, , , `,
          `/hana/log, 5, GREEN, 12 %, ${t}, , Operator, GREEN, , , `,
        ],diskFullSim||memLowSim?'wa':'');
      }else{
        ap('FAIL: Invalid parameter','er');
        ap(`(시뮬레이터: '${func}' 함수는 지원하지 않습니다 — man sapcontrol 로 지원 목록 확인)`,'mu');
      }
      return;
    }

    /* ── AP 서버 ── */
    const inst=apInst(_srv);
    const isAscs=_srv==='ap1'&&nr==='01';   // AP1 의 -nr 01 = ASCS01 (메시지 서버 + 엔큐 서버). ABAP 인스턴스는 -nr 00.
    const exe=`/usr/sap/S4H/${isAscs?'ASCS01':inst.name}/exe/sapstartsrv`;

    // sapstartsrv 가 떠 있지 않으면(장애 주입 startsrvDown — AP1 의 D00) 어떤 함수도 접속할 수 없다. 복구: StartService <SID>
    //  (KBA 2738531 / 3028932: NIECONN_REFUSED → sapcontrol -nr XX -function StartService SID)
    if(func==='StartService'){
      echo();
      if(!param){ap('FAIL: Invalid parameter (usage: sapcontrol -nr <NR> -function StartService <SID>)','er');return;}
      if(param!=='S4H'){ap(`FAIL: Service start failed: no instance profile found for SID ${param}`,'er');return;}
      ap('OK','su');
      if(_srv==='ap1'&&!isAscs&&faults.startsrvDown){setFault('startsrvDown',false);ap('(sapstartsrv 가 다시 기동됐습니다 — 인스턴스 프로세스는 그대로이며, 이제 sapcontrol 함수가 응답합니다)','mu');}
      else ap('(sapstartsrv 는 이미 실행 중입니다)','mu');
      return;
    }
    if(_srv==='ap1'&&!isAscs&&faults.startsrvDown){echo();refused();return;}
    if(func==='StopService'){
      // sapstartsrv 만 종료 — 인스턴스 프로세스는 그대로. 커널 패치 전에는 시스템과 함께 sapstartsrv 도 내린다 (Note 19466 §4.2)
      echo();ap('OK','su');
      if(_srv==='ap1'&&!isAscs){setFault('startsrvDown',true);ap('(sapstartsrv 가 종료됐습니다 — 다시 띄우려면 sapcontrol -nr 00 -function StartService S4H)','mu');}
      else ap('(시뮬레이터: 이 인스턴스의 sapstartsrv 정지는 표시만 합니다)','mu');
      return;
    }

    if(func==='RestartService'){
      // sapstartsrv 만 재시작 — 인스턴스 프로세스는 영향 없음 (sapstartsrv 의 상태 정보가 틀어졌을 때 사용: KBA 3303514)
      echo();ap('OK','su');return;
    }

    /* ASCS01 */
    if(isAscs){
      if(func==='Start'||func==='StartWait'){
        echo();ap('OK','su');
        if(ascsOn){ap('(ASCS01 은 이미 기동 중입니다)','mu');return;}
        setTimeout(()=>{setAscsState(true);apS(_srv,'(ASCS01 기동 완료 — 메시지 서버·엔큐 서버 Running. GetProcessList 로 확인하세요)','mu');},700);
        return;
      }
      if(func==='Stop'||func==='StopWait'){
        echo();ap('OK','su');
        if(!ascsOn){ap('(ASCS01 은 이미 정지 상태입니다)','mu');return;}
        setTimeout(()=>{setAscsState(false);apS(_srv,'(ASCS01 정지 — 메시지 서버가 내려가면 애플리케이션 서버는 로그온 그룹·락 서비스를 잃습니다)','mu');},600);
        return;
      }
      echo();
      if(func==='GetProcessList'){
        apl(['OK',
          'name, description, dispstatus, textstatus, starttime, elapsedtime, pid',
          ascsOn?'msg_server, MessageServer, GREEN, Running, 2026 04 23 06:20:05, 338:22:12, 28465':'msg_server, MessageServer, GRAY, Stopped, , , 28465',
          ascsOn?'enq_server, Enqueue Server 2, GREEN, Running, 2026 04 23 06:20:05, 338:22:12, 28466':'enq_server, Enqueue Server 2, GRAY, Stopped, , , 28466',
        ],ascsOn?'':'wa');
        setRc(ascsOn?3:4);
      }else if(func==='GetSystemInstanceList'){
        apl(['OK',...sysRows()]);
      }else if(func==='StartSystem'||func==='StopSystem'){
        ap('(시뮬레이터: 시스템 전체 기동/정지는 -nr 00 으로 실행하세요)','wa');
      }else{
        ap('(시뮬레이터: ASCS01(-nr 01)은 Start / Stop / GetProcessList / GetSystemInstanceList 를 지원합니다 — ABAP 인스턴스는 -nr 00)','wa');
      }
      return;
    }

    /* ABAP 인스턴스 (D00 / D01) */
    // Start/Stop 은 요청만 접수하고 즉시 'OK' 를 돌려준다 (KBA 3770726 / 2192740 — 타임스탬프, 함수명, OK). 실제 기동은 비동기.
    const whole=func==='StartSystem'||func==='StopSystem';   // 시스템 단위: ASCS 도 함께
    if(func==='Start'||func==='StartSystem'||func==='StartWait'){
      echo();
      const needAscs=whole&&_srv==='ap1'&&!ascsOn;
      if(sapOn&&!needAscs){ap('OK','su');ap('(인스턴스는 이미 기동 중입니다)','mu');return;}
      if(func!=='StartWait')ap('OK','su');
      setTimeout(()=>{
        if(needAscs)setAscsState(true);
        if(sapOn)return;
        if(_srv==='ap1'&&ipcLeft){
          // 이전 비정상 종료가 남긴 공유 메모리 때문에 디스패처가 초기화에 실패 (Note 17108 "Shared memory still present, startup fails")
          if(func==='StartWait')apS(_srv,'FAIL: process disp+work Dispatcher not running','er');
          apS(_srv,`(${inst.name} 기동 실패 — 이전 실행이 남긴 공유 메모리가 있습니다. ipcs -m / cleanipc ${inst.nr} show 로 확인 후 cleanipc ${inst.nr} remove)`,'er');
          return;
        }
        const kErr=kernelStart(_srv);   // sapcpe 복사 + 커널 상태 판정
        if(kErr){
          if(func==='StartWait')apS(_srv,'FAIL: process disp+work Dispatcher not running','er');
          apS(_srv,`(${kErr})`,'er');_stateChanged();return;
        }
        if(!dbAvail()){
          // DB 에 접속하지 못하면 Work Process 가 초기화에 실패하고 디스패처도 종료된다
          if(func==='StartWait')apS(_srv,'FAIL: process disp+work Dispatcher not running','er');
          apS(_srv,`(${inst.name} 기동 실패 — Work Process 가 DB 에 접속하지 못했습니다. R3trans -d 와 work/dev_w0 를 확인하고 DB 를 먼저 기동하세요)`,'er');
          return;
        }
        setSapState(_srv,true);
        if(func==='StartWait')apS(_srv,'OK','su');
        apS(_srv,ascsOn?`(${inst.name} 기동 완료 — GetProcessList 로 확인하세요)`:`(${inst.name} 은 기동했지만 메시지 서버(ASCS01)에 접속하지 못해 YELLOW 상태입니다)`,ascsOn?'mu':'wa');
        kernelNotes(_srv).forEach(t=>apS(_srv,t,'wa'));
      },1200);
      return;
    }
    if(func==='Stop'||func==='StopSystem'||func==='StopWait'){
      echo();
      const stopAscs=whole&&_srv==='ap1'&&ascsOn;
      if(!sapOn&&!stopAscs){ap('OK','su');ap('(인스턴스는 이미 정지 상태입니다)','mu');return;}
      if(func!=='StopWait')ap('OK','su');
      setTimeout(()=>{
        if(sapOn)setSapState(_srv,false);
        if(stopAscs)setAscsState(false);
        if(func==='StopWait')apS(_srv,'OK','su');
        apS(_srv,`(${inst.name}${stopAscs?' · ASCS01':''} 정지 완료)`,'mu');
      },600);
      return;
    }

    echo();
    const dbOk=dbAvail(), wp=wpTable(_srv);
    if(func==='GetProcessList'){
      // sapstartsrv 는 인스턴스 정지 중에도 응답한다 — 정지 시 전 프로세스 'GRAY, Stopped, , , pid' (KBA 3800178 / 1984140).
      // NIECONN_REFUSED 는 sapstartsrv(포트 5<NR>13) 자체에 접속하지 못할 때 (KBA 1916333)
      if(!sapOn){
        apl(['OK',
          'name, description, dispstatus, textstatus, starttime, elapsedtime, pid',
          'disp+work, Dispatcher, GRAY, Stopped, , , 28472',
          'igswd_mt, IGS Watchdog, GRAY, Stopped, , , 28481',
          'gwrd, Gateway, GRAY, Stopped, , , 28483',
          'icman, ICM, GRAY, Stopped, , , 28490',
        ],'wa');
        setRc(4);return;
      }
      // dispstatus 값은 GRAY/GREEN/YELLOW/RED 4종 (KBA 3601681). 디스패처가 보고하는 것은 GREEN/YELLOW/GRAY (KBA 3415975).
      //  정상   : 'Running, Message Server connection ok, Dialog Queue time: 0.00 sec' (KBA 3468158 / 2265399)
      //  MS 단절: YELLOW 'Running but not connected to Message Server' (Note 2083478, KBA 3303514)
      //  DB 불가: YELLOW 'DB connect without progress […]' (KBA 3415975 / 3435211 — 3415975 는 커널 796+ 서식, 793 에서의 정확한 문구는 미확인)
      const st=!ascsOn?['YELLOW','Running but not connected to Message Server']
        :!dbOk?['YELLOW','DB connect without progress [2 WPs/W0 = 31sec] <09:42:17>']
        :['GREEN','Running, Message Server connection ok, Dialog Queue time: 0.00 sec'];
      apl(['OK',
        'name, description, dispstatus, textstatus, starttime, elapsedtime, pid',
        `disp+work, Dispatcher, ${st[0]}, ${st[1]}, 2026 04 23 06:20:11, 338:22:06, 28472`,
        `igswd_mt, IGS Watchdog, GREEN, Running, 2026 04 23 06:20:13, 338:22:04, 28481`,
        `gwrd, Gateway, GREEN, Running, 2026 04 23 06:20:13, 338:22:04, 28483`,
        `icman, ICM, GREEN, Running, 2026 04 23 06:20:14, 338:22:03, 28490`,
      ],st[0]==='GREEN'?'':'wa');
      if(!ascsOn)ap(`(디스패처가 메시지 서버에 붙지 못한 상태 — ASCS01 을 확인하세요: sapcontrol -nr 01 -function GetProcessList${_srv==='ap2'?'  (AP1 에서)':''})`,'er');
      else if(!dbOk)ap('(WP가 DB 접속/재접속을 끝내지 못하는 상태 — DB 서버를 확인하십시오)','er');
      setRc(st[0]==='GREEN'?3:2);
    }else if(func==='GetSystemInstanceList'){
      apl(['OK',...sysRows()]);
    }else if(func==='ParameterValue'){
      const pv={'rdisp/wp_no_dia':'6','rdisp/wp_no_btc':'3',
        'icm/server_port_0':'PROT=HTTP,PORT=8000','em/initial_size_MB':'4096','rdisp/mshost':AP_HOST,'rdisp/msserv':'sapmsS4H'};
      if(!param){ap('FAIL: Invalid parameter (usage: -function ParameterValue <parameter>)','er');return;}
      ap('OK','su');
      ap(pv[param]!==undefined?pv[param]:'');
      if(pv[param]===undefined)ap(`(시뮬레이터: '${param}' 값은 준비돼 있지 않습니다 — rdisp/wp_no_dia, rdisp/wp_no_btc, icm/server_port_0, em/initial_size_MB, rdisp/mshost)`,'mu');
    }else if(func==='GetEnvironment'){
      apl(['OK',...getApEnv()]);
    }else if(func==='GetVersionInfo'){
      // 형식: KBA 3318846 / 2508911 — 'Filename, VersionInfo, Time'
      // 인스턴스 디렉터리의 파일 버전 — R3trans·tp 는 DB 의존 부분(SAPEXEDB)
      const d=`/usr/sap/S4H/${inst.name}/exe`, ki=kInst();
      const vi=(l,t)=>{const k=KVER[l]||KVER[KP_OLD];return`793, patch ${typeof l==='number'?l:KP_OLD}, changelist ${k.cl}, RKS compatibility level 0, optU (${k.ct.replace(/ (\d\d:)/,', $1')}), linuxx86_64, ${t?k.ts2:k.ts}`;};
      apl(['OK','Filename, VersionInfo, Time',
        `${d}/sapstartsrv, ${vi(ki.exe,1)}`,
        ...['disp+work','gwrd','icman'].map(f=>`${d}/${f}, ${vi(ki.exe)}`),...['R3trans','tp'].map(f=>`${d}/${f}, ${vi(ki.db)}`)]);
    }else if(func==='GetAccessPointList'){
      // 형식: KBA 2818099 — 'address, port, protocol, processname, active'
      const ip=hostInfo(HOST).ip, n=inst.nr;
      apl(['OK','address, port, protocol, processname, active',
        `${ip}, 5${n}13, HTTP, sapstartsrv, Yes`,`${ip}, 5${n}14, HTTPS, sapstartsrv, Yes`,
        ...(sapOn?[`${ip}, 32${n}, ENI, disp+work, Yes`,`${ip}, 33${n}, RFC, gwrd, Yes`,`${ip}, 8000, HTTP, icman, Yes`,`${ip}, 44300, HTTPS, icman, Yes`]:[])]);
    }else if(['GetAlertTree','ABAPGetWPTable','GetQueueStatistic','ABAPReadSyslog'].includes(func)){
      // 디스패처/ABAP 에 접속해야 하는 함수 — 인스턴스 정지 시 접속 거부
      if(!sapOn){refused();return;}
      if(func==='GetAlertTree'){
        // 머리말: KBA 3227051 의 실제 출력. 노드 구성은 시뮬레이터 요약
        const t='2026 05 07 09:42:17';
        apl(['OK',
          'name, parent, ActualValue, description, Time, AnalyseTool, VisibleLevel, HighAlertValue, AlDescription, AlTime, Tid',
          `S4H, -1, GREEN, , ${t}, , Operator, GREEN, , , `,
          `${HOST}_S4H_${inst.nr}, 0, GREEN, , ${t}, , Operator, GREEN, , , `,
          `R3Services, 1, GREEN, , ${t}, , Operator, GREEN, , , `,
          `Dialog, 2, GREEN, , ${t}, , Operator, GREEN, , , `,
          `ResponseTime, 3, GREEN, 42 msec, ${t}, , Operator, GREEN, , , `,
          `Utilisation, 3, GREEN, 17 %, ${t}, , Operator, GREEN, , , `,
          `OperatingSystem, 1, GREEN, , ${t}, , Operator, GREEN, , , `,
          `CPU_Utilization, 6, GREEN, 12 %, ${t}, , Operator, GREEN, , , `,
          `Free memory, 6, ${memLowSim?'RED':'GREEN'}, ${memLowSim?'102':'4221'} MB, ${t}, , Operator, ${memLowSim?'RED':'GREEN'}, , , `,
        ],memLowSim?'wa':'');
      }else if(func==='ABAPGetWPTable'){
        // 열 구성·값 형식(Start=yes/no, Cpu=h:mm:ss, Time=초): KBA 2791392 의 실제 출력
        apl(['OK',
          'No, Typ, Pid, Status, Reason, Start, Err, Sem, Cpu, Time, Program, Client, User, Action, Table',
          ...wp.map(r=>`${r.no.trim()}, ${r.ty}, ${r.pid}, ${r.st}, , yes, ${r.err||''}, , ${r.cpuT}, ${r.sec||''}, ${r.prg}, ${r.prg||r.usr?r.cl:''}, ${r.usr}, ,`),
        ]);
        if(wp.some(r=>r.err))ap('(Err 열 = 해당 Work Process 가 비정상 종료된 횟수. PID 가 다른 WP 와 달리 새 번호면 재시작된 것입니다 → work/dev_disp, dev_w<번호> 확인)','mu');
      }else if(func==='GetQueueStatistic'){
        apl(['OK',
          'Typ, Now, High, Max, Writes, Reads',
          'DIA,   0,    3,  50,    142,   142',
          'UPD,   0,    1,  50,     28,    28',
          'BTC,   0,    1,  50,     17,    17',
          'SPO,   0,    0,  50,      4,     4',
          'UPD2,  0,    0,  50,      2,     2',
        ],'su');
      }else{
        const syslogTs=`${now.getFullYear()}-${String(now.getMonth()+1).padStart(2,'0')}-${String(now.getDate()).padStart(2,'0')} ${String(now.getHours()).padStart(2,'0')}:${String(now.getMinutes()).padStart(2,'0')}:${String(now.getSeconds()).padStart(2,'0')}`;
        apl(['OK',
          'Time,            MsgNo, Type, TD, Group,   Program,    Host,     Message',
          `${syslogTs}, 0051,  W,    ,  dialog,  SAPMV45A,   ${HOST}, Transaction cancelled by user`,
          `${syslogTs}, 0000,  I,    ,  system,  RSBDCSUB,   ${HOST}, Batch job RSSNAPDL started`,
          `${syslogTs}, 0516,  E,    ,  update,  ,           ${HOST}, Update terminated (UPD error)`,
          ...(_srv==='ap1'&&faults.wpCrash?[`${syslogTs}, Q0E,   E,    ,  system,  ,           ${HOST}, Signal 11 received by operating system`,
            `${syslogTs}, Q02,   E,    ,  system,  ,           ${HOST}, Stop Workproc 2, PID 28502`,
            `${syslogTs}, Q01,   I,    ,  system,  ,           ${HOST}, Start Workproc 2, 1 times since system startup. PID 31544`]:[]),
        ]);
      }
    }else{
      ap(`FAIL: Invalid parameter`,'er');
      ap(`(시뮬레이터: '${func}' 함수는 지원하지 않습니다 — man sapcontrol 로 지원 목록 확인)`,'mu');
    }
  },

  dpmon(){
    if(activeTab!=='ap'){ap('bash: dpmon: command not found','er');return;}
    if(!sapOn){ap('DPMON: cannot connect to dispatcher','er');return;}
    // (시뮬레이터 요약 화면 — 실제 dpmon 은 메뉴 방식이며 7.40 SP2 이후 표 형식은 Note 로 확인되지 않았다: docs/references/CMD_hdbsql_views.md)
    apl([
      `DPMON — SID: S4H  Instance: ${activeServer==='ap2'?'D01':'D00'}  Host: ${HOST}`,
      '────────────────────────────────────────────────────────────────',
      ' No Ty   Pid   Status Start Err Sem  CPU   Time Program       Cl  User',
      ...wpTable().map(r=>`${r.no.padStart(3)} ${r.ty.padEnd(4)} ${r.pid}  ${r.st.padEnd(6)} yes   ${(r.err||'0').padStart(3)}   0 ${r.cpu}  ${r.time} ${r.prg.padEnd(13)} ${r.cl}${r.usr?' '+r.usr:''}`),
      '────────────────────────────────────────────────────────────────',
      'DIA: 6/6  BTC: 3/3  SPO: 2/2  UPD: 1/1  UPD2: 1/1',
    ]);
  },

  sm50(args){CMDS.dpmon(args);},

  // R3trans -d : DB 접속 테스트. 결과 상세는 현재 디렉터리의 trans.log 에 기록된다.
  //   성공 출력 = KBA 2461656, 실패 출력·trans.log = KBA 2939586 (2EETW169 / rc=111 Connection refused)
  R3trans(args){
    if(activeTab!=='ap'){ap('bash: R3trans: command not found','er');return;}
    if(args[0]!=='-d'&&args[0]!=='-x'){ap(`(시뮬레이터: R3trans 는 -d(DB 접속 테스트)만 지원합니다)`,'wa');return;}
    ap('This is R3trans version 6.26 (release 793 - 15.01.24 - 03:22:41).');
    ap('unicode enabled version');
    // R3trans는 DB에 직접 접속 — SAP 기동 여부와 무관
    const ok=dbAvail(),ph=primaryHost()+'.corp.com';
    if(ok){ap('R3trans finished (0000).','su');}
    else{
      ap(`2EETW169 no connect possible: "DBMS = HDB                              --- SERVER = '' PORT = ''"`,'er');
      ap('R3trans finished (0012).','er');
      ap('(상세 원인은 현재 디렉터리의 trans.log 에 기록됩니다: cat trans.log)','mu');
    }
    const log=ok?[
      '4 ETW000 R3trans version 6.26 (release 793 - 15.01.24 - 03:22:41).',
      '4 ETW000 unicode enabled version',
      '4 ETW000 ===============================================',
      `4 ETW000 [ dev trc,00000]  Connect to database ${ph} S4H (schema SAPABAP1)`,
      '4 ETW000 [ dev trc,00000]  Connection 0 opened (DBSL handle 0)',
      '4 ETW000 [ dev trc,00000]  Disconnecting from connection 0 ...',
      '4 ETW000 [ dev trc,00000]  Now I\'m disconnected from HDB',
      '4 ETW000 End of Transport (0000).',
    ]:[
      '4 ETW000 R3trans version 6.26 (release 793 - 15.01.24 - 03:22:41).',
      '4 ETW000 unicode enabled version',
      '4 ETW000 ===============================================',
      '4 ETW000 [dbhdbsql.cpp,00000]  *** ERROR => Connect to database failed, rc=1, rcSQL=-10709',
      `4 ETW000 [ dev trc,00000]  SQLERRTEXT : Connection failed (RTE:[89006] System call 'connect' failed, rc=111:Connection refused (${ph}:30015))`,
      '4 ETW000 [    dblink  ,00000]  ***LOG BY2=>sql error -10709 performing CON',
      `4 ETW000 [    dblink  ,00000]  ***LOG BY0=>Connection failed (RTE:[89006] System call 'connect' failed, rc=111:Connection refused (${ph}:30015))`,
      '2EETW169 no connect possible: "DBMS = HDB                              --- SERVER = \'\' PORT = \'\'"',
      '4 ETW000 End of Transport (0012).',
    ];
    FILES[cwd+'/trans.log']=log.join('\n');
    if(FS[cwd]&&!FS[cwd].includes('trans.log'))FS[cwd].push('trans.log');
    if(!ok)setRc(12);
  },

  lgtst(args){
    if(activeTab!=='ap'){ap('bash: lgtst: command not found','er');return;}
    ap('using trcfile: dev_lg');
    if(ascsOn){ // 메시지 서버(ASCS01)는 AP1 에 있다 — 서비스 sapmsS4H = 3601. 출력 형식: Note 2576243
      const srv=[];
      if(ap1On)srv.push('[s4happ01_S4H_00] [s4happ01] [10.10.1.51] [sapdp00/tcp] [3200] [DIA UPD BTC SPO UP2 ICM ]');
      if(haMode&&ap2On)srv.push('[s4happ02_S4H_01] [s4happ02] [10.10.1.53] [sapdp01/tcp] [3201] [DIA UPD BTC SPO UP2 ICM ]');
      apl(['list of reachable application servers','-------------------------------------',...srv,
        'list of selectable logon groups with favorites','------------------------------------------------',
        ...(ap1On?['[PUBLIC] [10.10.1.51] [3200] [793]']:haMode&&ap2On?['[PUBLIC] [10.10.1.53] [3201] [793]']:[])]);
      if(!srv.length)ap('(메시지 서버는 응답하지만 등록된 애플리케이션 서버가 없습니다)','wa');
    }else{
      ap('Error: cannot connect to message server','er');
      ap('(메시지 서버(ASCS01)가 내려가 있습니다 — AP1 에서 sapcontrol -nr 01 -function GetProcessList 로 확인하세요)','mu');
    }
  },

  sappfpar(args){
    if(activeTab!=='ap'){ap('bash: sappfpar: command not found','er');return;}
    const joined=args.join(' ');
    const inst=apInst();
    const pf=(joined.match(/pf=(\S+)/)||[])[1]||`/usr/sap/S4H/SYS/profile/${inst.profile}`;
    const PARAMS={
      'rdisp/wp_no_dia':'6','rdisp/wp_no_btc':'3','rdisp/wp_no_spo':'2',
      'rdisp/wp_no_upd':'1','rdisp/wp_no_up2':'1',
      'em/initial_size_MB':'4096',
      'icm/server_port_0':'PROT=HTTP,PORT=8000',
      'icm/server_port_1':'PROT=HTTPS,PORT=44300',
      'rdisp/max_wprun_time':'600',
      'login/system_client':'000',
      'SAPGLOBALHOST':AP_HOST,'SAPSYSTEMNAME':'S4H','SAPSYSTEM':inst.nr,
    };
    // 출력 형식: check = KBA 3621283(머리말)·3385361(메모리 요약)·2178448(Errors/Warnings detected), 단일 조회는 값만 출력 = Note 2322033
    if(args[0]==='check'){
      if(!isFile(rp(pf))){ap(`sappfpar: profile ${pf} not found`,'er');return;}
      apl([`==   Checking profile:     ${pf}`,'==   SAP Release 793','==   SAP Patch '+(typeof kInst().exe==='number'?kInst().exe:KP_OLD),'==   System ID 390 (AMD/Intel x86_64 with Linux)','',
        '***********************************************************','* Parameters *','***********************************************************','',
        '***********************************************************','* Memory Space Requirements Estimated *','***********************************************************',
        ' Shared memory....................:      8214 MB',' ..in pool 10       40 MB,    0% used',' ..in pool 40      168 MB,    0% used',' ..not in pool:    7998 MB',
        ' Processes........................:       724 MB',' Extended Memory .................:      4096 MB',
        ' ------------------------------------------------',
        ' Total, minimum requirement.......:     13034 MB',' Process local heaps, worst case..:      7629 MB',' Total, worst case requirement....:     20663 MB','',
        'Errors detected..................:    0','Warnings detected................:    0']);
    }else if(args[0]==='all'){
      Object.entries(PARAMS).forEach(([k,v])=>ap(`${k.padEnd(30)} ${v}`));
    }else{
      // sappfpar <파라미터> pf=<프로파일> → 값만 출력. (예전 시뮬레이터 표기 -v 도 받아 준다)
      const param=args.find(a=>!a.startsWith('pf=')&&a!=='-v');
      if(!param){apl(['사용법: sappfpar <파라미터> pf=<프로파일>     (값 조회)','        sappfpar check pf=<프로파일>          (프로파일 검사 · 메모리 요구량)','        sappfpar all pf=<프로파일>            (전체 파라미터)'],'wa');return;}
      if(PARAMS[param]!==undefined)ap(PARAMS[param]);
      else{ap('');ap(`(시뮬레이터: '${param}' 값은 준비돼 있지 않습니다 — sappfpar all 로 목록 확인)`,'mu');}
    }
  },

  // saposcol — OS Collector. SAP Host Agent(7.22)가 구동하며 SAP 인스턴스 기동 여부와 무관하다.
  //  옵션 의미: Note 548699 / KBA 1630624·2180367 (-l/-k 는 사실상 obsolete — Host Agent 가 시작/정지).
  //  상태 리포트(-s) 레이아웃: KBA 1439391 의 실제 출력. 버전 문자열 형식 "COLL xx.yy zzz - <플랫폼별>": Note 918279,
  //  Linux 예시 KBA 2932766(721, IBM Power), 7.22 의 Linux saposcol 버전 v2.49~v2.52: Note 2240028.
  //  x86_64 7.22 의 정확한 문자열은 Note 에 없어 위 근거로 조합한 값이다(추정).
  saposcol(args){
    if(window._saposcolOn===undefined)window._saposcolOn=true;
    const sub=args[0]||'';
    const ver='COLL 22.11 722 - v2.52, AMD/Intel x86_64 with Linux, 2023-06, 64 bit, single threaded, Non-Unicode'; // (추정) 위 주석 참조
    const pid=activeTab==='db'?'3391':'24315';
    if(sub==='-s'){
      if(!window._saposcolOn){
        apl(['Collector Versions :',
          `  dialog  : ${ver}`,
          'Shared Memory       : attached',
          'Collector           : not running',
          '(SAP Host Agent 를 기동하면 saposcol 도 함께 시작됩니다: /usr/sap/hostctrl/exe/saphostexec -restart)'],'wa');
        return;
      }
      apl([
        'Collector Versions :',
        `  running : ${ver}`,
        `  dialog  : ${ver}`,
        'Shared Memory       : attached',
        'Number of records   : 5023',
        'Active Flag         : active (01)',
        `Operating System    : Linux ${HOST} 5.14.21-150400.24.81-default x86_64`,
        `Collector PID       : ${pid}`,
        'Collector           : running',
        'Start time coll.    : Thu Apr 23 06:19:40 2026',
        'Current Time        : Thu May  7 08:41:57 2026',
        'Last write access   : Thu May  7 08:41:51 2026',
        'Last Read  Access   : Thu May  7 08:41:40 2026',
        'Collection Interval : 10 sec (next delay).',
        'Trace level             : 2',
        'Collector in IDLE - mode ? : NO',
      ],'su');
      ap('(점검: running/dialog 버전이 같은지, Last write access 가 Current Time 보다 Collection Interval 이상 뒤처지지 않는지 — KBA 2179983)','mu');
    }else if(sub==='-v'){
      ap(`SAPOSCOL version  ${ver}`);
      ap('(saposcol 은 SAP 커널이 아니라 SAP Host Agent 7.22 에 포함됩니다)','mu');
    }else if(sub==='-l'){
      if(window._saposcolOn){ap(`saposcol already running (PID ${pid})`,'wa');return;}
      window._saposcolOn=true;
      ap('Starting collector (background process)','in');
      ap(`saposcol: started (PID ${pid})`,'su');
      ap('(권장: OS 프롬프트 대신 SAP Host Agent 로 시작/정지)','mu');
    }else if(sub==='-k'){
      if(!window._saposcolOn){ap('saposcol: collector is not running','wa');return;}
      window._saposcolOn=false;
      ap(`Stopping collector (PID ${pid}) ...`,'wa');
      ap('saposcol: stopped.','su');
      ap('(권장: OS 프롬프트 대신 SAP Host Agent 로 시작/정지)','mu');
    }else if(sub==='-d'||sub==='-m'||sub==='-o'){
      if(!window._saposcolOn){ap('saposcol: collector is not running — no data in shared memory','er');return;}
      if(sub==='-d')ap('(saposcol -d 는 대화형 dialog 모드입니다 — 실제로는 프롬프트에서 help(명령 목록)·stat(상태/트레이스 레벨)·exit 를 입력합니다 (Note 548699, KBA 2179983). 아래는 요약 스냅샷)','mu');
      if(sub==='-m')ap('(saposcol -m: 직전 수집 주기에 모은 데이터를 출력 — KBA 2179983. 아래는 요약 스냅샷)','mu');
      const db=activeTab==='db';
      apl([
        `SAP OS Collector — data from shared memory (${HOST})`,
        `  OS type        : Linux 5.14.21 x86_64`,
        `  CPU(s)         : ${db?16:8}`,
        `  CPU load (1m)  : ${db?'0.82':'1.23'}`,
        `  Memory total   : ${db?65536:32072} MB`,
        `  Memory free    : ${memLowSim?(db?512:102):(db?3221:4221)} MB`,
        `  Swap total     : ${db?16383:8191} MB`,
        `  Swap free      : ${memLowSim?(db?1871:2047):(db?16255:7679)} MB`,
        db?`  Disk /hana/data: ${diskFullSim?'191 GB used / 200 GB total (96%)':'48 GB used / 200 GB total (24%)'}`
          :`  Disk /usr/sap  : ${diskFullSim?'28 GB used / 30 GB total (95%)':'18 GB used / 30 GB total (60%)'}`,
      ]);
    }else{
      apl([
        '* Usage:  saposcol -l: Start OS Collector',
        '*         saposcol -k: Stop  OS Collector',
        '*         saposcol -d: OS Collector Dialog Mode',
        '*         saposcol -s: OS Collector Status',
        '*         saposcol -v: OS Collector Version',
        '*         saposcol -m / -o: data from shared memory (last interval / all)',
      ],'wa');
    }
  },

  /* ─── DB 전용 명령어 ─────────────────────── */

  HDB(args){
    if(activeTab!=='db'){ap('bash: HDB: command not found','er');return;}
    const sub=args[0]||'';
    // HDB start/stop 은 내부적으로 sapcontrol 을 호출하는 스크립트다. 출력 행: KBA 3235561·2712577(start), KBA 2349144·2343668(stop).
    //   정상 종료 시의 마지막 'OK' 와 stop 의 첫 두 줄은 Note 에 전문이 없어 실제 스크립트 동작을 따른 것(⬜).
    const sc='/usr/sap/S4H/SYS/exe/hdb/sapcontrol -prot NI_HTTP -nr 00 -function';
    const ts=()=>{const d=new Date(),z=n=>String(n).padStart(2,'0');return`${z(d.getDate())}.${z(d.getMonth()+1)}.${d.getFullYear()} ${z(d.getHours())}:${z(d.getMinutes())}:${z(d.getSeconds())}`;};
    if(sub==='start'){
      if(dbOn&&!idxFailed()){ap('(HANA 인스턴스는 이미 기동 중입니다 — HDB info 로 확인)','wa');return;}
      const _srv=activeServer; // 타이머 완료 전 서버 전환 대비 캡처
      apl(['StartService',"Impromptu CCC initialization by 'rscpCInit'.",'  See SAP note 1266393.','OK','OK',
        `Starting instance using: ${sc} StartWait 2700 2`,'','',ts(),'Start','OK']);
      setTimeout(()=>{apS(_srv,'');apS(_srv,'');apS(_srv,ts());apS(_srv,'StartWait');hdbStart(_srv,true);},400);
    }else if(sub==='stop'){
      if(!dbOn){ap('(HANA 인스턴스는 이미 정지 상태입니다)','wa');return;}
      const _srv=activeServer; // 타이머 완료 전 서버 전환 대비 캡처
      apl(['hdbdaemon will wait maximal 300 seconds for NewDB services finishing.',
        `Stopping instance using: ${sc} Stop 400`,'',ts(),'Stop','OK',
        `Waiting for stopped instance using: ${sc} WaitforStopped 600 2`,'','']);
      setTimeout(()=>{
        apS(_srv,ts());apS(_srv,'WaitforStopped');apS(_srv,'OK');apS(_srv,'hdbdaemon is stopped.');
        setDbState(_srv,false);
      },900);
    }else if(sub==='info'){
      // HDB info 는 <sid>adm 소유 프로세스를 `ps fx` 트리로 보여준다 — 형식은 KBA 2095794 의 실제 출력 기준.
      // HANA 가 정지해 있어도 명령 자체는 동작하며 sapstartsrv 와 셸만 남는다.
      const pf=`/usr/sap/S4H/SYS/profile/S4H_HDB00_${HOST}`;
      const row=(pid,ppid,cpu,vsz,rss,cmd)=>'s4hadm   '+String(pid).padStart(6)+String(ppid).padStart(7)+String(cpu).padStart(5)+String(vsz).padStart(10)+String(rss).padStart(9)+' '+cmd;
      const rows=[
        'USER        PID   PPID %CPU       VSZ      RSS COMMAND',
        row(39981,39980,'0.0',15364,5120,'-bash'),
        row(40112,39981,'0.0',11788,3404,' \\_ /bin/sh /usr/sap/S4H/HDB00/HDB info'),
        row(40143,40112,'0.0',13904,3660,'     \\_ ps fx -U s4hadm -o user:8,pid:8,ppid:8,pcpu:5,vsz:10,rss:10,args'),
      ];
      if(dbOn)rows.push(
        row(34758,1,'0.0',20036,1500,`sapstart pf=${pf}`),
        row(34765,34758,'0.3',815272,294984,` \\_ /usr/sap/S4H/HDB00/${HOST}/trace/hdb.sapS4H_HDB00 -d -nw -f /usr/sap/S4H/HDB00/${HOST}/daemon.ini pf=${pf}`),
        ...['hdbnameserver','hdbcompileserver','hdbpreprocessor','hdbindexserver','hdbwebdispatcher']
          .map(n=>HDB_PROCS.find(p=>p.name===n)).filter(p=>!(p.name==='hdbindexserver'&&idxFailed()))
          .map(p=>row(p.pid,34765,p.cpu,p.vsz,p.rss,'     \\_ '+p.name+(p.arg||''))),
      );
      rows.push(row(34760,1,'0.1',223364,89752,`/usr/sap/S4H/HDB00/exe/sapstartsrv pf=${pf} -D -u s4hadm`));
      apl(rows);
      if(!dbOn)ap('(hdb.sap… 데몬과 hdb* 서비스가 없습니다 — HANA 정지 상태. sapstartsrv 만 남아 있습니다)','wa');
      else if(idxFailed())ap('(hdbindexserver 프로세스가 없습니다 — 테넌트 DB S4H 의 indexserver 가 기동하지 못한 상태)','wa');
    }else if(sub==='version'){
      apl([
        'HDB version info:',
        '  version:             2.00.067.00.1685702766',
        '  branch:              fa/hana2sp06',
        '  machine config:      linuxx86_64',
        '  git hash:            a1b2c3d4e5f698a7b6c5d4e3f2a1b0c9',
        '  git merge time:      2023-06-02 10:12:44',
        '  weekstone:           0000.00.0',
        '  compile date:        2023-06-02 12:46:06',
        '  compile host:        ld5569',
        '  compile type:        rel',
      ]);
    }else{
      ap('사용법: HDB start | stop | info | version','wa');
    }
  },

  hdbsql(args){
    if(activeTab!=='db'){ap('bash: hdbsql: command not found','er');return;}
    const myIp=hostInfo(HOST).ip;
    const dbArg=(()=>{const i=args.indexOf('-d');return i>=0?(args[i+1]||'').toUpperCase():'';})();
    const refuse=port=>ap(`* -10709: Connection failed (RTE:[89006] System call 'connect' failed, rc=111:Connection refused {${myIp}:${port}})`,'er');
    if(!dbOn){refuse(30013);ap('(HANA 인스턴스가 정지 상태입니다)','mu');setRc(1);return;}
    // Secondary 사이트에 hdbsql 접속 시 -10709 Connection refused (KBA 3562151) — Primary 에서 조회해야 함
    if(dbRole()!=='primary'){
      refuse(30015);
      ap(`(Secondary 사이트는 operation mode=logreplay 라 SQL 접속 불가 — Primary(${primaryHost()}) 에서 조회하세요)`,'mu');
      setRc(1);return;
    }
    // 테넌트 indexserver 기동 실패 시: 테넌트(-d S4H)는 접속 불가, SYSTEMDB 는 조회 가능
    if(idxFailed()&&dbArg==='S4H'){
      refuse(30015);
      ap('(테넌트 DB S4H 의 indexserver 가 떠 있지 않습니다 — -d SYSTEMDB 로 접속해 M_SERVICES / M_DATABASES 를 확인하세요)','mu');
      setRc(1);return;
    }
    const apl=lines=>lines.forEach(l=>ap(srvFix(l)));   // 출력의 호스트명을 현재 서버로 (DB2 가 Primary 가 된 경우)
    const idxUp=!idxFailed();
    // 옵션(-i 00 -u USER -p PW -d DB -U KEY -n host:port …)을 건너뛴 나머지가 SQL 문
    const optWithVal=new Set(['-i','-u','-p','-d','-U','-n','-o','-I','-c']);
    const rest=[];
    for(let i=0;i<args.length;i++){
      if(optWithVal.has(args[i])){i++;continue;}
      if(args[i].startsWith('-'))continue;
      rest.push(args[i]);
    }
    const sqlRaw=rest.join(' ').trim();
    const sql=sqlRaw.toUpperCase();

    ap(`hdbsql ${dbArg==='S4H'?'S4H':'SYSTEMDB'}=> ${sqlRaw}`,'mu');

    if(sql.includes('M_SERVICE_REPLICATION')){
      // 컬럼: help.sap.com SQL Reference (M_SERVICE_REPLICATION). 값 예: ACTIVE / ERROR, SECONDARY_ACTIVE_STATUS YES / CONNECTION TIMEOUT (KBA 3260660, 3727151)
      const me=activeServer==='db2'?'db2':'db1',other=me==='db1'?'db2':'db1';
      const paired=srRole[other]==='secondary', act=paired&&(other==='db2'?db2On:db1On);
      const oh=other==='db2'?DB2_HOST:DB_HOST, sn=me==='db1'?'SITE_1':'SITE_2', osn=other==='db1'?'SITE_1':'SITE_2';
      const rows=paired?[[30001,1],[30003,3]].filter(([p])=>idxUp||p!==30003).map(([port,vol])=>
        `${HOST}   ${port}  ${String(vol).padStart(9)}  ${sn}     ${oh}         ${port}            ${osn}               ${(act?'YES':'CONNECTION TIMEOUT').padEnd(23)}  SYNC              ${act?'ACTIVE':'ERROR '}              ${act?'':'Communication channel closed'}`):[];
      rows.unshift('HOST      PORT   VOLUME_ID  SITE_NAME  SECONDARY_HOST  SECONDARY_PORT  SECONDARY_SITE_NAME  SECONDARY_ACTIVE_STATUS  REPLICATION_MODE  REPLICATION_STATUS  REPLICATION_STATUS_DETAILS');
      rows.push(`${rows.length-1} row${rows.length===2?'':'s'} selected (execution time: 2.412 msec)`,'','OK','');
      rows.forEach(l=>ap(l));   // 이미 현재 호스트 기준으로 만들었으므로 srvFix 를 거치지 않는다
      if(!paired)ap('(등록된 Secondary 가 없습니다 — 복제가 구성되지 않았거나 끊긴 상태)','mu');
    }else if(sql.includes('M_SERVICES')){
      // 서비스·포트: KBA 2477204 (HANA 2.0 MDC — statisticsserver 는 indexserver 에 내장)
      apl([
        'SERVICE_NAME      HOST      PORT   ACTIVE_STATUS  DETAIL',
        'nameserver        s4hdb01   30001  YES            master',
        'preprocessor      s4hdb01   30002  YES',
        `indexserver       s4hdb01   30003  ${idxUp?'YES':'NO '}            master, SQL port: 30015`,
        'compileserver     s4hdb01   30010  YES',
        'webdispatcher     s4hdb01   30006  YES',
        '5 rows selected (execution time: 3.127 msec)','','OK','',
      ]);
      if(!idxUp)ap('(indexserver ACTIVE_STATUS = NO — 테넌트 DB S4H 가 서비스되지 않는 상태)','er');
    }else if(sql.includes('M_DATABASES')){
      apl([
        'DATABASE_NAME  DESCRIPTION  ACTIVE_STATUS  OS_USER      OS_GROUP  RESTART_MODE',
        'SYSTEMDB       SystemDB     YES            s4hadm       sapsys    DEFAULT',
        `S4H            S4H          ${idxUp?'YES':'NO '}            s4hadm       sapsys    DEFAULT`,
        '2 rows selected (execution time: 2.841 msec)','','OK','',
      ]);
    }else if(sql.includes('M_DISK_USAGE')){
      apl([
        'HOST      SERVER_TIMESTAMP             USAGE_TYPE  USED_SIZE    TOTAL_SIZE',
        `s4hdb01   2026-05-08 09:42:17.000000   DATA        51,895,123   214,748,364`,
        `s4hdb01   2026-05-08 09:42:17.000000   LOG         12,845,056   107,374,182`,
        `s4hdb01   2026-05-08 09:42:17.000000   TRACE        2,516,582    53,687,091`,
        '3 rows selected (execution time: 5.223 msec)','','OK','',
      ]);
    }else if(sql.includes('M_BACKUP_CATALOG')){
      apl([
        'ENTRY_ID  ENTRY_TYPE_NAME       SYS_START_TIME               STATE_NAME',
        '1234      complete data backup  2026-05-07 02:00:00.000000   successful',
        '1235      log backup            2026-05-08 00:00:01.000000   successful',
        '2 rows selected (execution time: 4.112 msec)','','OK','',
      ]);
    }else if(sql.includes('M_CONNECTIONS')){
      apl([
        'CONNECTION_ID  USER      CLIENT_HOST    CLIENT_IP      PORT   STATUS  CREATED_AT',
        '        65540  SYSTEM    s4happ01       10.10.1.51     39244  IDLE    2026-05-08 09:14:22.000000',
        '        65541  SAPABAP1  s4happ01       10.10.1.51     39246  IDLE    2026-05-08 09:14:23.000000',
        '        65542  SAPABAP1  s4happ01       10.10.1.51     39248  IDLE    2026-05-08 09:14:23.000000',
        '        65543  SAPABAP1  s4happ01       10.10.1.51     39250  RUNNING 2026-05-08 09:14:23.000000',
        '4 rows selected (execution time: 2.841 msec)','','OK','',
      ]);
    }else if(sql.includes('M_SYSTEM_OVERVIEW')){
      apl([
        'SECTION         DESCRIPTION               VALUE',
        'System          Instance ID               HDB00',
        'System          Instance Start Time       2026-04-23 06:20:01',
        'System          HANA Version              2.00.067.00',
        'Disk            Data disk size (GB)       200.0',
        'Disk            Data disk used (GB)        48.3',
        'Disk            Log disk size (GB)        100.0',
        'Disk            Log disk used (GB)         12.1',
        'Memory          Physical memory (GB)       64.0',
        'Memory          Used by HANA (GB)          46.8',
        'Memory          Used by OS (GB)             3.2',
        'Alerts          High priority alerts            0',
        'Alerts          Medium priority alerts          1',
        '13 rows selected (execution time: 6.341 msec)','','OK','',
      ]);
    }else if(sql.includes('M_VOLUME_SIZES')){
      apl([
        'HOST      PORT   SERVICE_NAME   VOL_ID  TYPE  TOTAL_SIZE       USED_SIZE',
        's4hdb01   30003  indexserver         1  DATA  214748364800     51895123456',
        's4hdb01   30003  indexserver         2  LOG   107374182400     12715802624',
        '2 rows selected (execution time: 4.521 msec)','','OK','',
      ]);
    }else if(sql.includes('M_LICENSE')){
      apl([
        'SYSTEM_ID  HARDWARE_KEY   INSTALLED_DATE        EXPIRATION_DATE       PRODUCT_LIMIT  PRODUCT_USAGE  VALID',
        'S4H        I1234567890    2024-01-15 00:00:00   9999-12-31 00:00:00              48             46  TRUE',
        '1 row selected (execution time: 1.245 msec)','','OK','',
      ]);
    }else if(sql){
      ap(`* 257: sql syntax error: ${sql}`,'er');
      ap('(지원 쿼리: M_SERVICES, M_DATABASES, M_SERVICE_REPLICATION, M_DISK_USAGE, M_BACKUP_CATALOG, M_CONNECTIONS, M_SYSTEM_OVERVIEW, M_VOLUME_SIZES, M_LICENSE)','mu');
    }else{
      ap('사용법: hdbsql -i 00 -u <user> -p <pw> "SELECT * FROM <view>"','wa');
    }
  },

  hdbcons(args){
    if(activeTab!=='db'){ap('bash: hdbcons: command not found','er');return;}
    if(!dbOn){ap('hdbcons: cannot connect to indexserver (HANA not running)','er');return;}
    const cmd=args.join(' ').toLowerCase().trim(); // 따옴표는 토크나이저가 제거
    const me=activeServer==='db2'?'db2':'db1',other=me==='db1'?'db2':'db1';
    const isSecondary=srRole[me]!=='primary', paired=srRole[me]!==srRole[other];
    const otherHost=other==='db2'?DB2_HOST:DB_HOST, otherSite=other==='db1'?'SITE_1':'SITE_2';
    const act=paired&&(other==='db2'?db2On:db1On);

    ap(`hdbcons version 2.00.067`,'mu');
    ap('⚠ hdbcons는 전문가 전용 도구입니다. 프로덕션 환경에서 잘못된 명령 실행 시 시스템 장애가 발생할 수 있습니다.','wa');

    if(cmd.includes('replication')){
      // (시뮬레이터 요약 형식 — 실제 'replication info' 출력은 훨씬 길다)
      apl([
        '> replication info',
        '────────────────────────────────────────',
        `  Replication Mode   : ${isSecondary?'SYNC (secondary)':'PRIMARY'}`,
        `  Replication Status : ${!paired?'NOT CONFIGURED':act?'ACTIVE':'ERROR'}`,
        !paired?'  Secondary Site     : (없음)':isSecondary?`  Primary Site       : ${otherHost} (${otherSite})`:`  Secondary Site     : ${otherHost} (SYNC)`, // hdbnsutil -sr_state 와 동일하게 SYNC
        ...(act?['  Replication Lag    : 0.5 sec','  Last Sync Time     : 2026-05-08 09:41:55']:[]),
        '  Log Position       : 1234567',
        '────────────────────────────────────────',
      ],act?'su':'wa');
    }else if(cmd){
      ap(`> ${cmd}`)
      ap(`hdbcons: unknown command '${cmd}'`,'er');
      ap('(지원 명령어: "replication info")','mu');
    }else{
      ap('사용법: hdbcons "replication info"','wa');
    }
  },

  hdbuserstore(args){
    if(activeTab!=='db'){ap('bash: hdbuserstore: command not found','er');return;}
    const sub=args[0]||'', key=args[1]||'';
    const header=()=>{
      ap(`DATA FILE       : ${homeOf(user)}/.hdb/${HOST}/SSFS_HDB.DAT`);
      ap(`KEY FILE        : ${homeOf(user)}/.hdb/${HOST}/SSFS_HDB.KEY`);
      ap('');
    };
    if(sub==='list'){
      header();
      const keys=Object.entries(hdbuserStore);
      if(!keys.length){ap('(No entries)','mu');}
      else keys.forEach(([k,v])=>{ap(`KEY ${k}`);ap(`  ENV : ${v.env}`);ap(`  USER: ${v.user}`);});
    }else if(sub==='get'){
      if(!key){ap('사용법: hdbuserstore get <KEY>','wa');return;}
      if(!hdbuserStore[key]){ap(`* Key '${key}' does not exist`,'er');return;}
      header();
      ap(`KEY ${key}`);ap(`  ENV : ${hdbuserStore[key].env}`);ap(`  USER: ${hdbuserStore[key].user}`);
    }else if(sub==='set'){
      // hdbuserstore set KEY HOST:PORT USER PASSWORD
      const env=args[2]||'', huser=args[3]||'', pw=args[4]||'';
      if(!key||!env||!huser||!pw){ap('사용법: hdbuserstore set <KEY> <HOST:PORT> <USER> <PASSWORD>','wa');return;}
      hdbuserStore[key]={env,user:huser}; // pw는 보안상 저장 안 함 (실제 동작과 동일)
      ap(`Key '${key}' set successfully.`,'su');
    }else if(sub==='delete'){
      if(!key){ap('사용법: hdbuserstore delete <KEY>','wa');return;}
      if(!hdbuserStore[key]){ap(`* Key '${key}' does not exist`,'er');return;}
      delete hdbuserStore[key];
      ap(`Key '${key}' deleted.`,'su');
    }else{
      ap('사용법: hdbuserstore list | get <KEY> | set <KEY> <ENV> <USER> <PW> | delete <KEY>','wa');
    }
  },

  /* ─── 공통 명령어 (AP/DB 모두 사용 가능) ─── */

  ping(args){
    const cArg=args.indexOf('-c');
    const count=cArg>=0?parseInt(args[cArg+1])||4:4;
    // -c 뒤 숫자 인덱스를 건너뛰고 호스트를 찾음
    const skipIdx=new Set(cArg>=0?[cArg,cArg+1]:[]);
    const host=args.find((a,i)=>!skipIdx.has(i)&&!a.startsWith('-'))||'';
    if(!host){ap('Usage: ping [-c count] <host>','wa');return;}
    const hi=hostInfo(host);
    const knownHosts=hi?{[host]:{ip:hi.ip,fqdn:hi.fqdn}}:{localhost:{ip:'127.0.0.1',fqdn:'localhost'}};
    const h=knownHosts[host];
    if(!h){
      ap(`PING ${host} (unknown host)`);
      ap(`From ${HOST} icmp_seq=1 Destination Host Unreachable`,'er');
      ap(`--- ${host} ping statistics ---`,'mu');
      ap(`${count} packets transmitted, 0 received, 100% packet loss`,'er');
      return;
    }
    ap(`PING ${h.fqdn} (${h.ip}) 56(84) bytes of data.`);
    for(let i=1;i<=count;i++){
      const ms=(0.1+Math.random()*0.3).toFixed(3);
      ap(`64 bytes from ${h.fqdn} (${h.ip}): icmp_seq=${i} ttl=64 time=${ms} ms`,'su');
    }
    ap(`--- ${h.fqdn} ping statistics ---`,'mu');
    ap(`${count} packets transmitted, ${count} received, 0% packet loss, time ${count*250}ms`,'su');
    ap(`rtt min/avg/max/mdev = 0.112/0.221/0.334/0.052 ms`,'mu');
  },

  du(args){
    // du -sh <path>  또는  du -h --max-depth=N <path>
    const joined=args.join(' ');
    const depthMatch=joined.match(/--max-depth[= ](\d+)/);
    const depth=depthMatch?parseInt(depthMatch[1]):-1;
    const pathArg=args.find(a=>!a.startsWith('-')&&!a.match(/^\d+$/))||'.';
    const target=rp(pathArg);

    // 디렉토리별 가상 크기 (AP)
    const DIR_SIZE_AP={
      '/usr/sap/trans':       '4.2G',
      '/usr/sap/trans/data':  '1.8G',
      '/usr/sap/trans/cofiles':'512M',
      '/usr/sap/trans/log':   '256M',
      '/usr/sap/trans/tmp':   '128M',
      '/usr/sap/trans/buffer':'1.2G',
      '/usr/sap/trans/actlog':'384M',
      '/usr/sap/S4H':         '12G',
      '/usr/sap/S4H/D00':     '8.5G',
      '/usr/sap/S4H/D00/work':'1.2G',
      '/usr/sap/S4H/SYS':     '3.4G',
      '/hana/backup':         '52G',
      '/hana/backup/data':    '48G',
      '/hana/backup/log':     '3.8G',
      '/hana/backup/catalog': '240M',
      '/var/log':             '84M',
      '/var/log/sap':         '2.4M',
    };
    const DIR_SIZE_DB={
      '/hana/backup':         '52G',
      '/hana/backup/data':    '48G',
      '/hana/backup/log':     '3.8G',
      '/hana/backup/catalog': '240M',
      '/hana/data/S4H':       '48G',
      '/hana/log/S4H':        '12G',
      '/hana/shared/S4H':     '18G',
      '/usr/sap/S4H/HDB00':   '2.1G',
      '/usr/sap/S4H/HDB00/s4hdb01/trace':'1.8G',
    };
    const baseMap=activeTab==='db'?DIR_SIZE_DB:DIR_SIZE_AP;
    const sizeMap=new Proxy({},{get:(_,k)=>baseMap[k]||baseMap[String(k).replace(/D01/g,'D00')]}); // AP2(D01) 경로 → D00 크기표

    if(!FS[target]&&!isFile(target)){ap(`du: ${pathArg}: No such file or directory`,'er');return;}
    if(isFile(target)){const m=FILE_META[target];ap(`${m?(m.size_mb<1?Math.round(m.size_mb*1024)+'K':m.size_mb<1024?Math.round(m.size_mb)+'M':Math.round(m.size_mb/1024)+'G'):'4.0K'}\t${target}`);return;}

    if(depth===-1||args.includes('-s')){
      // du -sh: 총합만
      ap(`${sizeMap[target]||'4.0K'}\t${target}`);
    }else{
      // du -h --max-depth=N
      (FS[target]||[]).forEach(e=>{
        const full=(target==='/'?'':target)+'/'+e;
        ap(`${sizeMap[full]||'4.0K'}\t${full}`);
      });
      ap(`${sizeMap[target]||'4.0K'}\t${target}`);
    }
  },

  // systemctl — SAP 인스턴스의 sapstartsrv 는 systemd 유닛 SAP<SID>_<NR>.service 로 관리된다 (SAP Note 3139184 / 3115048, SAP.slice).
  //   유닛은 sapstartsrv "서비스"만 관리하며, 인스턴스(디스패처·Work Process)의 기동/정지는 sapcontrol 로 한다.
  systemctl(args){
    const sub=args[0]||'',svc=(args[1]||'').replace(/\.service$/,'');
    const SUBS=['status','start','stop','restart','is-active','list-units'];
    if(!SUBS.includes(sub)){ap(`(시뮬레이터: systemctl 은 ${SUBS.join(' | ')} 를 지원합니다)`,'wa');return;}
    const db=activeTab==='db',isAp1=activeServer==='ap1';
    const pfDb=`/usr/sap/S4H/SYS/profile/S4H_HDB00_${HOST}`;
    // 이 호스트의 유닛들
    const U={
      saphostagent:{desc:'SAP Host Agent',active:()=>true,pid:1630,proc:'saphostexec',exec:'/usr/sap/hostctrl/exe/saphostexec pf=/usr/sap/hostctrl/exe/host_profile',slice:'system.slice'},
      sapinit:{desc:'LSB: Start the sapstartsrv',exited:true},
    };
    if(db)U.SAPS4H_00={desc:'SAP Instance SAPS4H_00',active:()=>true,pid:34760,proc:'sapstartsrv',exec:`/usr/sap/S4H/HDB00/exe/sapstartsrv pf=${pfDb}`,slice:'SAP.slice'};
    else{
      const inst=apInst();
      U[`SAPS4H_${inst.nr}`]={desc:`SAP Instance SAPS4H_${inst.nr}`,active:()=>!(isAp1&&faults.startsrvDown),pid:28470,proc:'sapstartsrv',
        exec:`/usr/sap/S4H/${inst.name}/exe/sapstartsrv pf=/usr/sap/S4H/SYS/profile/${inst.profile}`,slice:'SAP.slice',fault:isAp1};
      if(isAp1)U.SAPS4H_01={desc:'SAP Instance SAPS4H_01',active:()=>true,pid:28460,proc:'sapstartsrv',
        exec:'/usr/sap/S4H/ASCS01/exe/sapstartsrv pf=/usr/sap/S4H/SYS/profile/S4H_ASCS01_s4happ01',slice:'SAP.slice'};
    }
    if(sub==='list-units'){
      ap('  UNIT                    LOAD   ACTIVE SUB     DESCRIPTION');
      Object.entries(U).forEach(([n,u])=>{
        const act=u.exited?['active','exited ']:u.active()?['active','running']:['failed','failed '];
        ap(`${act[0]==='failed'?'●':' '} ${(n+'.service').padEnd(23)} loaded ${act[0].padEnd(6)} ${act[1]} ${u.desc}`,act[0]==='failed'?'er':'');
      });
      return;
    }
    if(!svc){ap(`Usage: systemctl ${sub} <unit>   (이 호스트의 SAP 유닛: ${Object.keys(U).join(', ')})`,'wa');return;}
    const u=U[svc];
    if(!u){
      if(sub==='is-active'){ap('inactive');setRc(3);return;}
      apl(sub==='status'?[`Unit ${svc}.service could not be found.`]:[`Failed to ${sub} ${svc}.service: Unit ${svc}.service not found.`],'er');
      ap(`(이 호스트의 SAP 관련 유닛: ${Object.keys(U).join(', ')} — hdbdaemon·sapstartsrv_* 같은 유닛은 존재하지 않습니다)`,'mu');
      setRc(sub==='status'?4:5);return;
    }
    if(sub==='is-active'){const a=u.exited||u.active();ap(a?'active':'failed',a?'':'er');setRc(a?0:3);return;}
    if(sub!=='status'){
      if(user!=='root'){
        // 권한 없는 사용자가 유닛을 조작하면 polkit 인증을 요구한다 (KBA 3369963 의 'Interactive authentication required')
        ap(`Failed to ${sub} ${svc}.service: Interactive authentication required.`,'er');
        ap('(root 권한이 필요합니다: su - root 후 다시 실행. sapstartsrv 는 <sid>adm 으로 sapcontrol -function StartService <SID> 로도 시작할 수 있습니다)','mu');
        setRc(1);return;
      }
      if(u.exited){ap('(sapinit 은 systemd 통합 이전 방식의 스크립트입니다 — 이 시스템의 인스턴스는 SAP<SID>_<NR>.service 로 관리됩니다)','mu');return;}
      if(u.fault){
        if(sub==='stop'){setFault('startsrvDown',true);ap(`(${svc}.service 정지 — sapstartsrv 가 내려가 sapcontrol 이 응답하지 않습니다. 인스턴스 프로세스는 그대로입니다)`,'mu');}
        else{setFault('startsrvDown',false);ap(`(${svc}.service ${sub==='start'?'시작':'재시작'} — sapstartsrv 가 다시 응답합니다)`,'mu');}
      }else ap(`(${svc}.service ${sub} 완료)`,'mu');
      return;
    }
    // status
    if(u.exited){
      apl([`● ${svc}.service - ${u.desc}`,
        `     Loaded: loaded (/etc/init.d/${svc}; generated)`,
        '     Active: active (exited) since Thu 2026-04-23 06:19:40 KST; 2 weeks 0 days ago',
        '       Docs: man:systemd-sysv-generator(8)']);
      ap('(sapinit 은 systemd 통합 이전 방식 — 이 시스템의 인스턴스 서비스는 SAPS4H_<NR>.service 입니다: systemctl list-units)','mu');
      return;
    }
    const on=u.active();
    if(on){
      const kids=svc==='saphostagent'?['├─1630 '+u.exec,'├─1633 /usr/sap/hostctrl/exe/sapstartsrv pf=/usr/sap/hostctrl/exe/host_profile -D','└─'+(db?3391:24315)+' /usr/sap/hostctrl/exe/saposcol -l -w60 pf=/usr/sap/hostctrl/exe/host_profile']
        :[`└─${u.pid} ${u.exec}`];
      apl([`● ${svc}.service - ${u.desc}`,
        `     Loaded: loaded (/etc/systemd/system/${svc}.service; enabled; vendor preset: disabled)`,
        '     Active: active (running) since Thu 2026-04-23 06:19:58 KST; 2 weeks 0 days ago',
        `   Main PID: ${u.pid} (${u.proc})`,
        `     CGroup: /${u.slice}/${svc}.service`,
        ...kids.map(k=>'             '+k)],'su');
      if(svc.startsWith('SAPS4H'))ap(`(유닛이 active 여도 인스턴스가 떠 있다는 뜻은 아닙니다 — 인스턴스 상태는 sapcontrol -nr ${svc.slice(-2)} -function GetProcessList)`,'mu');
    }else{
      // 실패 상태 표시 형식: KBA 3423956
      apl([`● ${svc}.service - ${u.desc}`,
        `     Loaded: loaded (/etc/systemd/system/${svc}.service; enabled; vendor preset: disabled)`,
        '     Active: failed (Result: signal) since Thu 2026-05-07 09:39:02 KST; 3min 15s ago',
        `    Process: ${u.pid} ExecStart=${u.exec} (code=killed, signal=KILL)`,
        `   Main PID: ${u.pid} (code=killed, signal=KILL)`],'er');
      setRc(3);
    }
  },

  hdbbackupdiag(args){
    if(activeTab!=='db'){ap('bash: hdbbackupdiag: command not found','er');return;}
    if(args[0]!=='--check'){ap('사용법: hdbbackupdiag --check','wa');return;}
    apl([
      'Backup Diagnosis Tool — SAP HANA 2.00.067',
      '══════════════════════════════════════════',
      'Checking backup configuration ...',
    ]);
    ap('  Backup destination   : /hana/backup/data     [OK]','su');
    ap('  Log backup dest      : /hana/backup/log      [OK]','su');
    ap('  Backup catalog       : /hana/backup/catalog  [OK]','su');
    ap('Checking last data backup ...');
    ap('  Last data backup     : 2026-05-07 02:00:00   [OK]','su');
    ap('  Backup size          : 48.3 GB               [OK]','su');
    ap('  Backup age           : 31:42:17              [OK] (< 48h)','su');
    ap('Checking last log backup ...');
    ap('  Last log backup      : 2026-05-08 00:00:01   [OK]','su');
    ap('  Log backup age       : 9:42:16               [OK] (< 15min: YES)','su');
    ap('══════════════════════════════════════════');
    ap('Overall result: OK — all backup checks passed.','su');
  },

  hdbbackupcheck(args){
    if(activeTab!=='db'){ap('bash: hdbbackupcheck: command not found','er');return;}
    // 암호화 백업 무결성 검증 도구 (SAP Note 2165194)
    const prefix=args[0]||'';
    if(!prefix){
      ap('사용법: hdbbackupcheck <backup-prefix>','wa');
      ap('예)  hdbbackupcheck /hana/backup/data/COMPLETE_DATA_BACKUP_0_1','mu');
      return;
    }
    apl([
      `Checking backup: ${prefix}`,
      '══════════════════════════════════════════',
    ]);
    ap('  Backup type          : complete data backup','mu');
    ap('  Encryption           : AES-256-CBC        [OK]','su');
    ap('  Integrity check      : CRC valid           [OK]','su');
    ap('  Catalog consistency  : verified            [OK]','su');
    ap('  Backup file readable : YES                 [OK]','su');
    ap('══════════════════════════════════════════');
    ap('Backup verification passed. Restore is possible.','su');
  },

  /* ── id: 사용자 UID/GID 정보 ── */
  id(args){
    const target=args[0]||user;
    const userMap={
      's4hadm':   {uid:1001,gid:1000,groups:'1000(sapsys) 1001(s4hadm)'},
      'root':     {uid:0,   gid:0,   groups:'0(root)'},
      'sapadm':   {uid:1003,gid:1000,groups:'1000(sapsys) 1003(sapadm)'},
    };
    const u=userMap[target];
    if(!u){ap(`id: '${target}': no such user`,'er');return;}
    ap(`uid=${u.uid}(${target}) gid=${u.gid}(${target==='root'?'root':'sapsys'}) groups=${u.groups}`);
  },

  /* ── groups: 사용자 그룹 목록 ── */
  groups(args){
    const target=args[0]||user;
    const groupMap={
      's4hadm':    `${target} : sapsys s4hadm`,
      'root':      `${target} : root`,
      'sapadm':    `${target} : sapsys sapadm`,
    };
    const g=groupMap[target];
    if(!g){ap(`groups: '${target}': no such user`,'er');return;}
    ap(g);
  },

  /* ── nslookup: DNS 조회 시뮬레이션 ── */
  nslookup(args){
    const host=args[0]||'';
    if(!host){ap('Usage: nslookup <hostname>','wa');return;}
    const hi=hostInfo(host);
    const dns=hi?{[host]:hi.ip}:{};
    ap('Server:   10.10.1.1');
    ap('Address:  10.10.1.1#53');
    ap('');
    if(dns[host]){
      ap('Non-authoritative answer:');
      ap(`Name:   ${host.includes('.')?host:host+'.corp.com'}`);
      ap(`Address: ${dns[host]}`);
    }else{
      ap(`** server can't find ${host}: NXDOMAIN`,'er');
    }
  },

  /* ── telnet: 포트 연결성 확인 ── */
  telnet(args){
    const host=args[0]||'';
    const port=args[1]||'';
    if(!host||!port){ap('Usage: telnet <host> <port>','wa');return;}
    const hi=hostInfo(host);
    if(!hi){
      ap(`telnet: could not resolve ${host}/telnet: Name or service not known`,'er');
      return;
    }
    ap(`Trying ${hi.ip}...`);
    // 대상 서버에서 실제로 LISTEN 중인 포트만 연결 성공 (netstat/lsof 와 동일 데이터)
    const isOpen=getListeners(hi.server).some(l=>l.port===parseInt(port,10));
    if(isOpen){
      ap(`Connected to ${host}.`);
      ap(`Escape character is '^]'.`);
      ap(`Connection closed by foreign host.`,'mu');
    }else{
      ap(`telnet: connect to address ${hi.ip}: Connection refused`,'er');
    }
  },

  // journalctl — systemd 저널. SAP 인스턴스는 sapstartsrv 유닛(SAP<SID>_<NR>.service)의 기록만 남고,
  //   인스턴스 내부(디스패처·Work Process)의 일은 work 디렉터리의 dev_* 트레이스에 있다. (행 내용은 시뮬레이터 구성 — systemd 표준 문구)
  journalctl(args){
    const VAL=new Set(['-u','-n','-p','-S','-U','--since','--until']);
    let unit='',n=0,prio='';
    for(let i=0;i<args.length;i++){
      const a=args[i];
      if(a==='-u')unit=(args[++i]||'').replace(/\.service$/,'');
      else if(a==='-n')n=parseInt(args[++i],10)||10;
      else if(a==='-p')prio=args[++i]||'';
      else if(VAL.has(a))i++;
      else if(/^-n\d+$/.test(a))n=parseInt(a.slice(2),10);
      else if(['-e','-x','-b','-r','-f','-k','--no-pager','-xe','-ex'].includes(a)){/* 표시 방식 옵션 — 내용은 같다 */}
      else if(a.startsWith('-')){ap(`journalctl: invalid option -- '${a.replace(/^-+/,'')}'`,'er');return;}
    }
    const db=activeTab==='db',H=HOST,isAp1=activeServer==='ap1',inst=apInst();
    const sapUnit=db?'SAPS4H_00':`SAPS4H_${inst.nr}`, sapPid=db?34760:28470;
    const L={
      [sapUnit]:[
        `Apr 23 06:19:58 ${H} systemd[1]: Starting SAP Instance ${sapUnit}...`,
        `Apr 23 06:19:59 ${H} systemd[1]: Started SAP Instance ${sapUnit}.`,
        ...(!db&&isAp1&&faults.startsrvDown?[
          `May 07 09:39:02 ${H} systemd[1]: ${sapUnit}.service: Main process exited, code=killed, status=9/KILL`,
          `May 07 09:39:02 ${H} systemd[1]: ${sapUnit}.service: Failed with result 'signal'.`]:[]),
      ],
      saphostagent:[
        `Apr 23 06:19:38 ${H} systemd[1]: Starting SAP Host Agent...`,
        `Apr 23 06:19:38 ${H} saphostexec[1630]: start hostcontrol using profile /usr/sap/hostctrl/exe/host_profile`,
        `Apr 23 06:19:40 ${H} systemd[1]: Started SAP Host Agent.`,
      ],
      sshd:[
        `May 07 08:55:12 ${H} sshd[29801]: Accepted publickey for s4hadm from 10.10.1.10 port 51844 ssh2`,
        `May 07 08:55:12 ${H} sshd[29801]: pam_unix(sshd:session): session opened for user s4hadm(uid=1001) by (uid=0)`,
      ],
    };
    if(!db&&isAp1)L.SAPS4H_01=[`Apr 23 06:19:55 ${H} systemd[1]: Starting SAP Instance SAPS4H_01...`,`Apr 23 06:19:56 ${H} systemd[1]: Started SAP Instance SAPS4H_01.`];
    let lines;
    if(unit){
      if(!L[unit]){ap('-- No entries --','mu');ap(`(이 호스트의 유닛: ${Object.keys(L).join(', ')} — hdbdaemon·sapinit 같은 이름의 SAP 유닛 기록은 없습니다)`,'mu');return;}
      lines=L[unit];
    }else{
      const kern=!db&&isAp1&&faults.wpCrash?[`May 07 09:38:40 ${H} kernel: dw.sapS4H_D00[${WP_CRASH.oldPid}]: segfault at 18 ip 00007f6b0c2e4a31 sp 00007ffc8a1d2f40 error 4 in dw.sapS4H_D00[7f6b0a000000+4e00000]`]:[];
      lines=[...Object.values(L).flat(),...kern,
        `May 07 09:00:01 ${H} systemd[1]: Started Timeline of Snapper Snapshots.`,
        `May 07 09:10:11 ${H} sshd[30177]: Failed password for invalid user admin from 10.10.1.99 port 40122 ssh2`]
        .sort((x,y)=>{const k=l=>(l.startsWith('Apr')?'04':'05')+l.slice(4,15);return k(x)<k(y)?-1:1;});
    }
    if(prio&&/^(err|3|crit|2|alert|emerg)$/.test(prio))lines=lines.filter(l=>/Failed|segfault|exited, code=killed/.test(l));
    if(n)lines=lines.slice(-n);
    ap(`-- Journal begins at Thu 2026-04-23 06:18:02 KST, ends at Thu 2026-05-07 09:42:17 KST. --`,'mu');
    if(!lines.length){ap('-- No entries --','mu');return;}
    lines.forEach(l=>ap(l,/Failed|segfault|code=killed/.test(l)?'er':''));
  },

  /* ── iostat: 디스크 I/O 통계 ── */
  iostat(args){
    const xflag=args.includes('-x');
    ap('Linux 5.14.21-150400.24.81-default ('+HOST+')   '+new Date().toLocaleDateString('ko-KR'));
    ap('');
    ap('avg-cpu:  %user   %nice %system %iowait  %steal   %idle');
    ap('           2.34    0.00    1.12    0.45    0.00   96.09');
    ap('');
    if(xflag){
      apl([
        'Device            r/s     w/s   rkB/s   wkB/s  rrqm/s  wrqm/s  %util',
        'sda              1.23    8.45    49.2   338.0    0.00    0.12    1.2',
        'sdb             42.10  312.80 16840.0 125120.0   0.00    1.24   38.7',
      ]);
    }else{
      apl([
        'Device             tps    kB_read/s    kB_wrtn/s    kB_read    kB_wrtn',
        'sda               9.68        49.2        338.0     403968    2772992',
        'sdb             354.90     16840.0     125120.0  138117120 1026007040',
      ]);
    }
  },

  /* ── disp+work -version: SAP 커널 버전 확인 ── */
  'disp+work'(args){
    if(activeTab!=='ap'){ap('bash: disp+work: command not found','er');return;}
    if(!args.includes('-version')&&!args.includes('--version')&&!args.includes('-V')){
      ap('usage: disp+work -version | -V','wa');return;
    }
    // 어느 디렉터리의 disp+work 인가: 경로로 실행했으면 그 디렉터리, 아니면 PATH 맨 앞의 인스턴스 디렉터리
    const kdir=activeServer==='ap1'&&_invokedPath?kreal(fsParent(_invokedPath)):null;
    const lev=(kdir&&kdirs[kdir]?kdirs[kdir]:kInst()).exe;
    if(typeof lev!=='number'){ap('bash: '+(_invokedPath?'./':'')+'disp+work: cannot execute binary file: Exec format error','er');ap('(실행 파일이 온전하지 않습니다 — 압축 해제가 중간에 끊긴 커널)','mu');setRc(126);return;}
    const kv=KVER[lev]||KVER[KP_NEW];
    // 블록 구성: Note 2293782(753) 의 실제 출력 — 793 의 블록은 Note 에 없어 같은 구성에 값만 맞춤. 'compiled on' 형식: KBA 3032720
    apl([
      '--------------------',
      'disp+work information',
      '--------------------',
      '',
      'kernel release                793',
      'kernel make variant           793_REL',
      'compiled on                   Linux GNU SLES-15 x86_64 cc10.2.1 use-pr220929 for linuxx86_64',
      'compiled for                  64 BIT',
      'compilation mode              UNICODE',
      'compile time                  '+kv.ct,
      'update level                  0',
      'patch number                  '+lev,
      'source id                     0.'+lev,
      'RKS compatibility level       0',
    ]);
  },

  /* ── dmesg: 커널 메시지 링 버퍼 ── */
  dmesg(args){
    apl([
      '[    0.000000] Linux version 5.14.21-150400.24.81-default (geeko@buildhost)',
      '[    0.000000] BIOS-provided physical RAM map:',
      '[    1.234567] EXT4-fs (sda1): mounted filesystem with ordered data mode',
      '[    2.345678] XFS (sdb1): Mounting V5 Filesystem',
      '[    2.456789] XFS (sdb1): Ending clean mount',
      '[   15.678901] sapstartsrv[1234]: SAP host agent started',
      '[   18.901234] hdbdaemon['+( activeTab==='db'?34765:28472)+']: HANA daemon initialized',
      '[  120.123456] NET: Registered PF_INET6 protocol family',
      `[ ${Math.floor(Date.now()/1000-86400).toString().padStart(5,' ')}.000000] ${HOST} kernel: NFS: nfs4_reclaim_open_state: 0 recovery`,
    ],'mu');
  },

  /* ── tp: 전송 관리 명령어 (세션 내 버퍼 상태 유지) ── */
  tp(args){
    if(activeTab!=='ap'){ap('bash: tp: command not found','er');return;}
    const sub=args[0]||'';
    if(!sub){
      ap('usage: tp <command> [<transport>] [<SID>] [options]','wa');
      ap('       commands: showbuffer, addtobuffer, import, importall, count, connect','wa');
      return;
    }
    // 세션 내 버퍼 상태 (초기값: 3건)
    if(!window._tpBuffer) window._tpBuffer=[
      {num:'K900001.S4H',date:'2026/05/01',user:'s4hadm'},
      {num:'K900002.S4H',date:'2026/05/06',user:'s4hadm'},
      {num:'K900003.S4H',date:'2026/05/08',user:'s4hadm'},
    ];
    const buf=window._tpBuffer;
    // 버전 줄·종료 문구: KBA 3645910(793) / 2490101, connect 성공 문구: Note 47316, addtobuffer: Note 72892
    const TP_VER='This is tp version 381.584.54 (release 793, unicode enabled)';
    const tpEnd=(rc=0)=>apl([`tp finished with return code: ${rc}`,'meaning:',rc===0?'  Everything OK':'  A tool used by tp produced warnings'],rc?'wa':'');
    if(sub==='showbuffer'){
      const sid=args[1]||SID;
      ap(TP_VER);
      ap(``);
      ap(`Bufferfile for ${sid} at: /usr/sap/trans/buffer/${sid}`);
      ap(``);
      buf.forEach(e=>ap(`  SALM  ${e.num}   Import ${e.date} ${e.user}`));
      ap(``);
      ap(`${buf.length} entr${buf.length===1?'y':'ies'} in buffer for ${sid}`);
      tpEnd();
    }else if(sub==='count'){
      const sid=args[1]||SID;
      ap(`${buf.length} request${buf.length===1?'':'s'} in buffer for ${sid}`);
    }else if(sub==='connect'){
      const sid=args[1]||SID;
      ap(TP_VER);
      if(dbAvail()){ap(`Connection to Database of ${sid} was successful.`,'su');tpEnd();}
      else{ap(`ERROR: Connect to ${sid} failed (20260508094217, probably wrong environment).`,'er');apl(['tp returncode summary:','','TOOLS: Highest return code of single steps was: 0','ERRORS: Highest tp internal error was: 0232','tp finished with return code: 232','meaning:','  connect failed'],'er');setRc(232);}
    }else if(sub==='addtobuffer'){
      const trnum=args[1]||'';
      const sid=args[2]||SID;
      if(!trnum){ap('usage: tp addtobuffer <TRNUMBER> <SID>','wa');return;}
      const today=new Date().toISOString().slice(0,10).replace(/-/g,'/');
      buf.push({num:trnum,date:today,user});
      ap(TP_VER);
      ap(`Addtobuffer successful for ${trnum}`,'su');tpEnd();
    }else if(sub==='importall'){
      const sid=args[1]||SID;
      ap(TP_VER);
      ap(`Importing all requests for ${sid} ...`,'in');
      buf.forEach(e=>ap(`  ${e.num}  return code: 0`,'su'));
      const cnt=buf.length;
      window._tpBuffer=[];
      ap(`(${cnt} request${cnt===1?'':'s'} imported)`,'mu');tpEnd();
    }else if(sub==='import'){
      const trnum=args[1]||'',sid=args[2]||SID;
      if(!trnum){ap('usage: tp import <TRNUMBER> <SID> [client=<nnn>] [U<모드>]','wa');return;}
      const i=buf.findIndex(e=>e.num.replace(/\.S4H$/,'')===trnum.replace(/\.S4H$/,'')||e.num===trnum);
      ap(TP_VER);
      if(i<0){ap(`ERROR: ${trnum} is not in the buffer of ${sid} — tp addtobuffer ${trnum} ${sid} 를 먼저 실행하세요`,'er');apl(['tp finished with return code: 212','meaning:','  could not access file as supposed (see dev_tp or SLOG for more details)'],'er');setRc(212);return;}
      if(!dbAvail()){ap(`ERROR: Connect to ${sid} failed`,'er');setRc(232);return;}
      buf.splice(i,1);
      ap(`(${trnum} 을 ${sid} 에 import — 로그: /usr/sap/trans/log/ALOG*.log, SLOG.log)`,'mu');tpEnd();
    }else{
      ap(`(시뮬레이터: tp ${sub} 는 지원하지 않습니다 — showbuffer, addtobuffer, import, importall, count, connect)`,'wa');
    }
  },

  /* ── hdbnsutil: HANA System Replication 상태 / 테이크오버 / 재등록 ──
     역할은 srRole(01-state.js)이 관리한다. 사이트 ID·이름은 호스트에 고정(DB1=1/SITE_1, DB2=2/SITE_2). */
  hdbnsutil(args){
    if(activeTab!=='db'){ap('bash: hdbnsutil: command not found','er');return;}
    const sub=(args[0]||'').replace(/^--/,'-');
    const me=activeServer==='db2'?'db2':'db1', other=me==='db1'?'db2':'db1';
    const SITE={db1:{id:1,name:'SITE_1',host:DB_HOST},db2:{id:2,name:'SITE_2',host:DB2_HOST}};
    const isPrimary=srRole[me]==='primary';
    const otherUp=other==='db2'?db2On:db1On;
    // 상대 사이트가 이 사이트의 Secondary/Primary 로 연결돼 있는가 (단일 모드에서도 DB2 는 존재하는 것으로 본다)
    const paired=srRole[me]!==srRole[other];
    const pri=srRole.db1==='primary'?'db1':'db2', sec=pri==='db1'?'db2':'db1';

    if(sub==='-sr_state'){
      // 레이아웃 근거: Primary = KBA 3193844, Secondary = KBA 3110398 (online/mode/operation mode/site/is … 블록),
      //  Host Mappings 의 '<host> -> [<site>] <host>' 형식 = help.sap.com "Monitoring SAP HANA System Replication with hdbnsutil".
      //  오프라인에서도 실행되며 online: false 로 나오고 Host Mappings 는 표시되지 않는다 (Note 2315257).
      //  Site Mappings 이하 블록은 Note 근거 미확보(HANA 2.0 실출력 형태를 따른 것 — docs/references/CMD_HDB.md ⬜).
      const u=v=>dbOn?v:'unknown';
      const lines=[
        'System Replication State',
        '~~~~~~~~~~~~~~~~~~~~~~~~',
        '',
        `online: ${dbOn}`,
        '',
        `mode: ${isPrimary?'primary':'sync'}`,
        `operation mode: ${u(isPrimary?'primary':'logreplay')}`,
        `site id: ${SITE[me].id}`,
        `site name: ${SITE[me].name}`,
        '',
        `is source system: ${u(isPrimary&&paired)}`,
        `is secondary/consumer system: ${!isPrimary}`,
        `has secondaries/consumers attached: ${u(isPrimary&&paired)}`,
        'is a takeover active: false',
      ];
      if(isPrimary)lines.push('is primary suspended: false');
      else lines.push(`active primary site: ${SITE[other].id}`,'',`primary masters: ${SITE[other].host}`);
      if(dbOn){
        lines.push('','Host Mappings:','~~~~~~~~~~~~~~','');
        if(paired)lines.push(`${HOST} -> [${SITE[other].name}] ${SITE[other].host}`);
        lines.push(`${HOST} -> [${SITE[me].name}] ${HOST}`,'','','Site Mappings:','~~~~~~~~~~~~~~');
        if(paired)lines.push(
          `${SITE[pri].name} (primary/primary)`,
          `    |---${SITE[sec].name} (sync/logreplay)`,
          '',
          `Tier of ${SITE[pri].name}: 1`,
          `Tier of ${SITE[sec].name}: 2`,
          '',
          `Replication mode of ${SITE[pri].name}: primary`,
          `Replication mode of ${SITE[sec].name}: sync`,
          '',
          `Operation mode of ${SITE[pri].name}: primary`,
          `Operation mode of ${SITE[sec].name}: logreplay`,
          '',
          `Mapping: ${SITE[pri].name} -> ${SITE[sec].name}`,
        );
        else lines.push(`${SITE[me].name} (primary/primary)`,'',`Tier of ${SITE[me].name}: 1`,'',`Replication mode of ${SITE[me].name}: primary`,'',`Operation mode of ${SITE[me].name}: primary`);
      }
      lines.push('','done.');
      apl(lines,dbOn?(isPrimary?'':'in'):'wa');
      if(!dbOn)ap('(HANA 정지 상태 — online: false, Host Mappings 는 표시되지 않습니다)','mu');
      if(isPrimary&&!paired)ap(`(주의: ${SITE[other].host} 도 Primary 로 설정돼 있습니다 — 복제가 끊긴 상태. 한쪽을 정지한 뒤 hdbnsutil -sr_register 로 Secondary 로 등록하세요)`,'wa');

    }else if(sub==='-sr_stateConfiguration'){
      // 설정 파일(global.ini [system_replication])을 읽어 표시 — SPS11+ (Note 2315257). 출력 전문은 Note 에 없어 -sr_state 의 앞부분 형식을 따른다(⬜).
      const lines=['System Replication State','~~~~~~~~~~~~~~~~~~~~~~~~','',
        `mode: ${isPrimary?'primary':'sync'}`,`site id: ${SITE[me].id}`,`site name: ${SITE[me].name}`];
      if(!isPrimary)lines.push(`active primary site: ${SITE[other].id}`,'',`primary masters: ${SITE[other].host}`);
      lines.push('done.');
      apl(lines,isPrimary?'':'in');

    }else if(sub==='-sr_takeover'){
      // 온라인·오프라인 모두 실행 가능 (help.sap.com "Perform a Takeover with hdbnsutil"). 테이크오버는 옛 Primary 를 정지시키지 않는다 (KBA 3393378).
      if(isPrimary){
        // KBA 2244930 의 오류 출력
        ap('checking local nameserver ...');
        ap('error: site is already primary site, cannot take over; failed. trace file nameserver_'+HOST+'.00000.000.trc may contain more error details.','er');
        setRc(1);return;
      }
      srRole[me]='primary';
      syncSrConfig();_stateChanged();
      ap('done.','su'); // 성공 시 출력 전문은 Note 에 없음(⬜) — 'done.' 만 표시
      if(!dbOn)ap('(HANA 가 정지 상태 — 테이크오버는 다음 기동 때 실제로 수행됩니다: HDB start)','mu');
      if(srRole[other]==='primary'&&otherUp)
        ap(`(주의: 옛 Primary ${SITE[other].host} 가 아직 Primary 로 기동 중입니다 — 테이크오버는 옛 Primary 를 정지시키지 않습니다. 이중 Primary 를 막으려면 그쪽을 정지한 뒤 -sr_register 로 재등록하세요. KBA 3393378)`,'wa');

    }else if(sub==='-sr_register'){
      const opt=n=>{const a=args.find(x=>x.startsWith('--'+n+'='));return a?a.slice(n.length+3):'';};
      const rHost=opt('remoteHost'),rInst=opt('remoteInstance'),rMode=opt('replicationMode'),oMode=opt('operationMode'),name=opt('name');
      if(!rHost||!rInst||!rMode||!name){
        apl(['사용법: hdbnsutil -sr_register --remoteHost=<Primary 호스트> --remoteInstance=<NR> \\',
             '          --replicationMode=sync|syncmem|async --operationMode=logreplay --name=<사이트명> [--online]'],'wa');
        ap(`예: hdbnsutil -sr_register --remoteHost=${SITE[other].host} --remoteInstance=00 --replicationMode=sync --operationMode=logreplay --name=${SITE[me].name}`,'mu');
        setRc(1);return;
      }
      if(!['sync','syncmem','async'].includes(rMode)){ap(`(시뮬레이터: 지원하지 않는 replicationMode '${rMode}' — sync | syncmem | async)`,'er');return;}
      if(oMode&&!['logreplay','delta_datashipping','logreplay_readaccess'].includes(oMode)){ap(`(시뮬레이터: 지원하지 않는 operationMode '${oMode}')`,'er');return;}
      const online=args.includes('--online');
      // -sr_register 는 오프라인에서 실행 (help.sap.com Command Line Reference: Online/Offline = Offline). --online 이면 자동 재기동.
      if(dbOn&&!online){
        ap('(시뮬레이터: HANA 가 기동 중입니다 — sr_register 는 정지 상태에서 실행합니다. HDB stop 후 다시 실행하거나 --online 옵션을 쓰세요. 실제 오류 문구는 미확인)','er');
        return;
      }
      const target=hostInfo(rHost);
      apl(['adding site ...','checking for inactive nameserver ...',`nameserver ${HOST}:30001 not responding.`,'collecting information ...']);
      // 원격이 상대 DB 호스트가 아니거나, 정지 상태거나, Primary 가 아니면 접속 실패 (KBA 3499334 / 3099639 의 오류 형식)
      const okTarget=target&&target.server===other&&rInst==='00'&&srRole[other]==='primary'&&otherUp;
      if(!okTarget){
        ap(`unable to contact primary site host ${target?target.ip:rHost} (${rHost}):40002. internal error,location=${target?target.ip:rHost}:40002. Trying old-style port (port offset +100)...`,'er');
        ap(`failed. trace file nameserver_${HOST}.00000.000.trc may contain more error details.`,'er');
        if(target&&target.server===other&&!otherUp)ap(`(${SITE[other].host} 의 HANA 가 정지 상태입니다 — Primary 가 기동 중이어야 등록할 수 있습니다)`,'mu');
        else if(target&&target.server===other&&srRole[other]!=='primary')ap(`(${SITE[other].host} 는 Primary 가 아닙니다 — 먼저 그쪽에서 hdbnsutil -sr_takeover 를 실행하세요)`,'mu');
        else if(rInst!=='00'&&target&&target.server===other)ap('(remoteInstance 는 Primary 의 인스턴스 번호 00 입니다)','mu');
        else ap(`(remoteHost 는 Primary 사이트의 호스트여야 합니다: ${SITE[other].host})`,'mu');
        setRc(1);return;
      }
      srRole[me]='secondary';
      syncSrConfig();_stateChanged();
      apl(['updating local ini files ...','done.'],'su'); // 이 두 줄은 Note 에 없음(⬜)
      ap(online?'(--online: 인스턴스를 자동으로 재기동해 Secondary 로 복제를 시작합니다)':'(다음 단계: HDB start — Secondary 로 기동해 Primary 와 동기화를 시작합니다)','mu');

    }else{
      ap(sub?`hdbnsutil: unknown option '${args[0]}'`:'usage: hdbnsutil <option>',sub?'er':'wa');
      apl(['  -sr_state                  복제 상태 (온라인/오프라인 모두 가능)',
           '  -sr_stateConfiguration     설정 파일 기준 복제 구성',
           '  -sr_takeover               Secondary 를 Primary 로 승격 (Secondary 에서 실행)',
           '  -sr_register --remoteHost=… --remoteInstance=… --replicationMode=… --operationMode=… --name=…',
           '                             이 사이트를 Secondary 로 등록 (정지 상태에서 실행)'],'wa');
    }
  },

  /* ── HANA Python 지원 스크립트: systemReplicationStatus.py / landscapeHostConfiguration.py ──
     출력 형식·종료 코드: help.sap.com "Example: Checking the Status on the Primary and Secondary Systems",
     "Checking the Status with systemReplicationStatus.py" (10 NoHSR, 11 Error, 12 Unknown, 13 Initializing, 14 Syncing, 15 Active) */
  'HDBSettings.sh'(args){
    if(activeTab!=='db'){ap('bash: HDBSettings.sh: command not found','er');return;}
    const script=(args[0]||'').split('/').pop();
    if(!script){ap('사용법: HDBSettings.sh systemReplicationStatus.py | landscapeHostConfiguration.py','wa');return;}
    const me=activeServer==='db2'?'db2':'db1', other=me==='db1'?'db2':'db1';
    const SITE={db1:{id:1,name:'SITE_1',host:DB_HOST},db2:{id:2,name:'SITE_2',host:DB2_HOST}};
    const isPrimary=srRole[me]==='primary',paired=srRole[me]!==srRole[other];
    const otherUp=other==='db2'?db2On:db1On;
    if(script==='systemReplicationStatus.py'){
      if(!dbOn||!isPrimary){
        ap('this system is either not running or not the primary system replication site','wa');
        if(!isPrimary)apl(['',`mode: SYNC`,`site id: ${SITE[me].id}`,`site name: ${SITE[me].name}`,`active primary site: ${SITE[other].id}`,`primary masters: ${SITE[other].host}`]);
        setRc(12);return;
      }
      if(!paired){
        ap('there are no secondary sites attached','wa');
        apl(['','Local System Replication State','~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~','','mode: PRIMARY',`site id: ${SITE[me].id}`,`site name: ${SITE[me].name}`]);
        setRc(10);return;
      }
      const act=otherUp, st=act?'ACTIVE':'ERROR', det=act?'':'Communication channel closed';
      const col=(v,w)=>String(v).padEnd(w);
      const hdr1=['Database','Host','Port','Service Name','Volume ID','Site ID','Site Name','Secondary','Secondary','Secondary','Secondary','Secondary','Replication','Replication','Replication'];
      const hdr2=['','','','','','','','Host','Port','Site ID','Site Name','Active Status','Mode','Status','Status Details'];
      const W=[8,8,5,12,9,7,9,9,9,9,9,18,11,11,28];
      const line=cells=>'| '+cells.map((c,i)=>col(c,W[i])).join(' | ')+' |';
      const rows=[['SYSTEMDB','nameserver',30001,1],['S4H','indexserver',30003,3]]
        .map(([db,svc,port,vol])=>line([db,HOST,port,svc,vol,SITE[me].id,SITE[me].name,SITE[other].host,port,SITE[other].id,SITE[other].name,act?'YES':'CONNECTION TIMEOUT','SYNC',st,det]));
      apl([line(hdr1),line(hdr2),'| '+W.map(w=>'-'.repeat(w)).join(' | ')+' |',...rows,'',
        `status system replication site "${SITE[other].id}": ${st}`,
        `overall system replication status: ${st}`,
        '','Local System Replication State','~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~','',
        'mode: PRIMARY',`site id: ${SITE[me].id}`,`site name: ${SITE[me].name}`],act?'':'wa');
      if(!act)ap(`(Secondary ${SITE[other].host} 가 정지 상태 — 복제 채널이 끊겼습니다)`,'mu');
      setRc(act?15:11);
    }else if(script==='landscapeHostConfiguration.py'){
      if(!dbOn){ap(`nameserver ${HOST}:30001 not responding.`,'wa');}
      const st=dbOn?'ok':'error';
      apl([
        '| Host     | Host   | Host   | Failover | Remove | Storage   | Storage   | Failover | Failover | NameServer | NameServer | IndexServer | IndexServer | Host   | Host   | Worker  | Worker  |',
        '|          | Active | Status | Status   | Status | Config    | Actual    | Config   | Actual   | Config     | Actual     | Config      | Actual      | Config | Actual | Config  | Actual  |',
        '|          |        |        |          |        | Partition | Partition | Group    | Group    | Role       | Role       | Role        | Role        | Roles  | Roles  | Groups  | Groups  |',
        '| -------- | ------ | ------ | -------- | ------ | --------- | --------- | -------- | -------- | ---------- | ---------- | ----------- | ----------- | ------ | ------ | ------- | ------- |',
        `| ${HOST.padEnd(8)} | ${(dbOn?'yes':'no').padEnd(6)} | ${st.padEnd(6)} |          |        |         1 |         1 | default  | default  | master 1   | ${(dbOn?'master':'').padEnd(10)} | worker      | ${(dbOn?'master':'').padEnd(11)} | worker | worker | default | default |`,
        '',
        `overall host status: ${st}`,
      ],dbOn?'':'wa');
      setRc(dbOn?4:1); // 종료 코드 4 = ok (help.sap.com 예시)
    }else{
      ap(`HDBSettings.sh: ${script}: 지원하지 않는 스크립트 (systemReplicationStatus.py | landscapeHostConfiguration.py)`,'er');
    }
  },
  python(args){
    const script=(args[0]||'').split('/').pop();
    if(activeTab==='db'&&/^(systemReplicationStatus|landscapeHostConfiguration)\.py$/.test(script)){
      // cdpy(…/exe/python_support) 에서 실행하거나 전체 경로를 준 경우만
      if(!args[0].includes('/')&&!cwd.endsWith('/python_support')){ap(`python: can't open file '${args[0]}': [Errno 2] No such file or directory`,'er');ap('(cdpy 로 python_support 디렉터리로 이동하거나 HDBSettings.sh <스크립트> 로 실행하세요)','mu');return;}
      CMDS['HDBSettings.sh'](args);return;
    }
    if(!args.length){ap('Python 3.6.15 (시뮬레이터: 대화형 인터프리터는 지원하지 않습니다)','mu');return;}
    ap(`python: can't open file '${args[0]}': [Errno 2] No such file or directory`,'er');
  },


  /* ═══ SAP Host Agent — /usr/sap/hostctrl/exe (PATH 에 없으므로 전체 경로로 실행) ═══
     출력 형식: saphostexec -status = KBA 2665681, -version 첫 줄 = KBA 3415455, -restart = KBA 2515066,
                saphostctrl ListInstances = KBA 1831200, ListDatabases = Note 2518569, GetDatabaseStatus = KBA 2629520 */
  saphostexec(args){
    const sub=args[0]||'';
    const osc=window._saposcolOn!==false;
    if(sub==='-status'){
      apl(['saphostexec running (pid = 1630)','sapstartsrv running (pid = 1633)',osc?`saposcol running (pid = ${activeTab==='db'?3391:24315})`:'saposcol stopped']);
    }else if(sub==='-version'){
      apl(['/usr/sap/hostctrl/exe/./saphostexec: 722, patch 1300, changelist 2203916, linuxx86_64, opt (EXT) (Jun 24 2023, 11:22:18)',
        '','--------------------','SAPHOSTAGENT information','--------------------',
        'kernel release                722','kernel make variant           722_REL','compiled on                   Linux GNU SLES-12 x86_64 cc8.2.1 use-pr230530 for linuxx86_64',
        'compiled for                  64 BIT','compilation mode              Non-Unicode','compile time                  Jun 24 2023 11:22:18',
        'patch number                  1300','latest change number          2203916']);
    }else if(sub==='-restart'){
      if(user!=='root'){ap('saphostexec: -restart 는 root 로 실행해야 합니다 (su - root)','er');return;}
      window._saposcolOn=true;
      apl(['saphostexec is already running (pid=1630). Stopping...-> Start /usr/sap/hostctrl/exe/saphostexec pf=/usr/sap/hostctrl/exe/host_profile <-',
        'start hostcontrol using profile /usr/sap/hostctrl/exe/host_profile']);
      ap('(Host Agent 가 재시작되며 saposcol 도 함께 다시 올라옵니다)','mu');
    }else{
      apl(['usage: /usr/sap/hostctrl/exe/saphostexec -status | -version | -restart'],'wa');
    }
  },
  saphostctrl(args){
    const joined=args.join(' ');
    const func=(joined.match(/-function\s+(\S+)/)||[])[1]||'';
    if(!func){ap('usage: /usr/sap/hostctrl/exe/saphostctrl -function ListInstances | ListDatabases | GetDatabaseStatus -dbname <이름> -dbtype hdb','wa');return;}
    const hana=`Instance name: HDB00, Hostname: ${primaryHost()}, Vendor: HDB, Type: hdb, Release: 2.00.067.00.1685702766`;
    if(func==='ListInstances'){
      // ' Inst Info : <SID> - <NR> - <host> - <커널 릴리스>, patch <n>, changelist <n>' — 이 호스트에 설치된 인스턴스(기동 여부 무관)
      if(activeTab==='db')ap(` Inst Info : S4H - 00 - ${HOST} - 753, patch 1134, changelist 2167538`);
      else{
        const inst=apInst();
        if(activeServer==='ap1')ap(` Inst Info : S4H - 01 - ${HOST} - 793, patch 100, changelist 2190214`);
        {const l=typeof kInst().exe==='number'?kInst().exe:KP_OLD;ap(` Inst Info : S4H - ${inst.nr} - ${HOST} - 793, patch ${l}, changelist ${(KVER[l]||KVER[KP_OLD]).cl}`);}
      }
    }else if(func==='ListDatabases'){
      const up=dbAvail();
      apl([hana,`Database name: SYSTEMDB, Status: ${db1On||(haMode&&db2On)?'Running':'Stopped'}`,`Database name: S4H, Status: ${up?'Running':faults.hanaSvcFail&&db1On?'Error':'Stopped'}`],up?'':'wa');
    }else if(func==='GetDatabaseStatus'){
      const name=(joined.match(/-dbname\s+(\S+)/)||[])[1];
      if(!name){ap('ERROR: Missing mandatory parameter: -dbname <이름> -dbtype hdb','er');return;}
      if(!/^(S4H|SYSTEMDB)$/i.test(name)){ap(`ERROR: Database '${name}' not found`,'er');return;}
      const inst=db1On||(haMode&&db2On), up=dbAvail();
      apl([`Database Status: ${up?'Running':inst?'Error':'Stopped'}`,
        `Component name: sapstartsrv (HDB sapstartsrv), Status: Running (Running)`,
        `Component name: hdbnameserver (HDB Nameserver), Status: ${inst?'Running (Running)':'Stopped (Stopped)'}`,
        `Component name: hdbindexserver (HDB Indexserver-S4H), Status: ${up?'Running (Running)':'Stopped (Stopped)'}`,
        `Component name: hdbconnectivity (HDB Connectivity), Status: ${up?'Running (SQL Connect is possible)':'Error (SQLconnect not possible)'}`],up?'':'wa');
    }else{
      ap(`(시뮬레이터: saphostctrl -function ${func} 는 지원하지 않습니다 — ListInstances | ListDatabases | GetDatabaseStatus)`,'wa');
    }
  },

  /* ═══ IPC ═══ */
  // ipcs — SAP 인스턴스의 공유 메모리 키는 10000 + NR*100 + 세그먼트 번호 (NR 00 → 0x00002711~)
  ipcs(args){
    const onlyM=args.includes('-m'),onlyS=args.includes('-s'),onlyQ=args.includes('-q');
    const all=!onlyM&&!onlyS&&!onlyQ;
    const live=activeTab==='ap'?(sapOn||(activeServer==='ap1'&&ipcLeft)):dbOn;
    const base=activeTab==='ap'?10000+parseInt(apInst().nr,10)*100:10000;
    const hex=n=>'0x'+n.toString(16).padStart(8,'0');
    if(all||onlyQ)apl(['','------ Message Queues --------','key        msqid      owner      perms      used-bytes   messages    ']);
    if(all||onlyM){
      apl(['','------ Shared Memory Segments --------','key        shmid      owner      perms      bytes      nattch     status      ']);
      ap(`0x00004dbe 32768      root       777        2097152    1                       `);   // saposcol
      if(live&&activeTab==='ap')[[1,4096],[2,40024],[3,134217728],[4,1048576],[6,536870912],[31,4806000],[62,85983232]].forEach(([id,b],i)=>
        ap(`${hex(base+id)} ${String(65537+i*32769).padEnd(10)} s4hadm     740        ${String(b).padEnd(10)} ${String(sapOn?14:0).padEnd(10)}                  `));
      if(live&&activeTab==='db')[[1,4096],[2,1048576]].forEach(([id,b],i)=>
        ap(`${hex(base+id)} ${String(98305+i*32769).padEnd(10)} s4hadm     640        ${String(b).padEnd(10)} 6                       `));
    }
    if(all||onlyS){
      apl(['','------ Semaphore Arrays --------','key        semid      owner      perms      nsems     ']);
      if(live&&activeTab==='ap')[1,2,3].forEach((id,i)=>ap(`${hex(base+id)} ${String(32768+i*32769).padEnd(10)} s4hadm     740        1         `));
    }
    ap('');
    if(activeTab==='ap'&&!sapOn&&activeServer==='ap1'&&ipcLeft)ap('(인스턴스가 정지했는데 s4hadm 의 공유 메모리가 남아 있습니다 — nattch 0. cleanipc 00 show 로 확인)','wa');
  },
  // cleanipc <NR> show|remove — 정지한 인스턴스가 남긴 IPC 자원 정리 (Note 17108).
  //   실행 중인 인스턴스에 쓰면 애플리케이션 서버가 죽는다 (KBA 1827388 / 2822478). 출력 형식은 Note 에 없어 요약 표시(⬜).
  cleanipc(args){
    if(activeTab!=='ap'){ap('bash: cleanipc: command not found','er');return;}
    const nr=args[0],act=args[1]||'show',inst=apInst();
    if(!/^\d\d$/.test(nr||'')||!['show','remove'].includes(act)){ap('usage: cleanipc <인스턴스 번호 2자리> [show|remove]      예: cleanipc 00 show','wa');return;}
    const mine=nr===inst.nr, left=mine&&activeServer==='ap1'&&ipcLeft&&!sapOn;
    const n=mine&&sapOn?10:left?10:0;
    if(act==='remove'&&mine&&sapOn){
      ap(`(시뮬레이터: 실행 중인 인스턴스(${inst.name})에는 cleanipc remove 를 실행하지 않습니다 — 실제로 실행하면 애플리케이션 서버가 즉시 죽습니다. KBA 1827388)`,'er');
      return;
    }
    apl([`Show/Cleanup SAP-IPC-Objects (instance ${nr})`,
      act==='show'?`Number of IPC-Objects...........:   ${n}`:`Number of removed IPC-Objects...:   ${n}`]);
    if(act==='show'&&left)ap('(정지한 인스턴스의 IPC 자원이 남아 있습니다 — 이 상태로는 기동에 실패할 수 있습니다: cleanipc 00 remove)','wa');
    if(act==='remove'&&left){ipcLeft=false;_stateChanged();ap('(남은 공유 메모리·세마포어를 제거했습니다 — 이제 인스턴스를 기동할 수 있습니다)','mu');}
  },

  /* ═══ OS 점검 ═══ */
  mount(args){
    if(args.length){ap('(시뮬레이터: mount 는 인자 없이 현재 마운트 목록만 표시합니다)','wa');return;}
    const ip=hostInfo(HOST).ip;
    const opt={ext4:'rw,relatime',xfs:'rw,noatime,attr2,inode64,logbufs=8,logbsize=32k,noquota',
      nfs4:`rw,relatime,vers=4.1,rsize=1048576,wsize=1048576,namlen=255,hard,proto=tcp,timeo=600,retrans=2,sec=sys,clientaddr=${ip},local_lock=none,addr=10.10.1.60`};
    apl(['sysfs on /sys type sysfs (rw,nosuid,nodev,noexec,relatime)','proc on /proc type proc (rw,nosuid,nodev,noexec,relatime)',
      ...mountTable().map(m=>m.type==='tmpfs'?`tmpfs on ${m.mp} type tmpfs (rw,nosuid,nodev,size=${parseInt(m.size,10)*1048576}k)`:`${m.dev} on ${m.mp} type ${m.type} (${opt[m.type]})`)]);
  },
  lsblk(){
    apl(activeTab==='db'?[
      'NAME   MAJ:MIN RM  SIZE RO TYPE MOUNTPOINTS',
      'sda      8:0    0   66G  0 disk ',
      '├─sda1   8:1    0   50G  0 part /',
      '└─sda2   8:2    0   16G  0 part [SWAP]',
      'sdb      8:16   0  1.1T  0 disk ',
      '├─sdb1   8:17   0  300G  0 part /hana/shared',
      '├─sdb2   8:18   0  200G  0 part /hana/data',
      '├─sdb3   8:19   0  100G  0 part /hana/log',
      '└─sdb4   8:20   0  500G  0 part /hana/backup',
    ]:[
      'NAME   MAJ:MIN RM  SIZE RO TYPE MOUNTPOINTS',
      'sda      8:0    0   88G  0 disk ',
      '├─sda1   8:1    0   50G  0 part /',
      '├─sda2   8:2    0    8G  0 part [SWAP]',
      '└─sda3   8:3    0   30G  0 part /usr/sap',
    ]);
    if(activeTab==='ap')ap('(/sapmnt 와 /usr/sap/trans 는 NFS 라서 블록 장치 목록에 없습니다 — mount | grep nfs 로 확인)','mu');
  },
  ip(args){
    const a=args.filter(x=>!x.startsWith('-'))[0]||'';
    const h=hostInfo(HOST),mac='00:50:56:9a:1b:'+h.ip.split('.').pop();
    if(/^a(d(d(r(ess)?)?)?)?$/.test(a)){
      apl(['1: lo: <LOOPBACK,UP,LOWER_UP> mtu 65536 qdisc noqueue state UNKNOWN group default qlen 1000',
        '    link/loopback 00:00:00:00:00:00 brd 00:00:00:00:00:00',
        '    inet 127.0.0.1/8 scope host lo','       valid_lft forever preferred_lft forever',
        '2: eth0: <BROADCAST,MULTICAST,UP,LOWER_UP> mtu 1500 qdisc mq state UP group default qlen 1000',
        `    link/ether ${mac} brd ff:ff:ff:ff:ff:ff`,
        `    inet ${h.ip}/24 brd 10.10.1.255 scope global eth0`,'       valid_lft forever preferred_lft forever']);
    }else if(/^r(o(u(te)?)?)?$/.test(a)){
      apl(['default via 10.10.1.1 dev eth0 proto static ',`10.10.1.0/24 dev eth0 proto kernel scope link src ${h.ip} `]);
    }else if(/^l(i(nk?)?)?$/.test(a)){
      apl(['1: lo: <LOOPBACK,UP,LOWER_UP> mtu 65536 qdisc noqueue state UNKNOWN mode DEFAULT group default qlen 1000','    link/loopback 00:00:00:00:00:00 brd 00:00:00:00:00:00',
        '2: eth0: <BROADCAST,MULTICAST,UP,LOWER_UP> mtu 1500 qdisc mq state UP mode DEFAULT group default qlen 1000',`    link/ether ${mac} brd ff:ff:ff:ff:ff:ff`]);
    }else ap('Usage: ip [ -4 ] { addr | route | link }      예: ip a, ip r','wa');
  },
  ulimit(args){
    // <sid>adm 한도 — SAP 권장: nofile 1048576 (limits.d/99-sap.conf)
    const L=[['core file size','blocks, -c','unlimited'],['data seg size','kbytes, -d','unlimited'],['scheduling priority','-e','0'],['file size','blocks, -f','unlimited'],
      ['pending signals','-i','255838'],['max locked memory','kbytes, -l','unlimited'],['max memory size','kbytes, -m','unlimited'],['open files','-n','1048576'],
      ['pipe size','512 bytes, -p','8'],['POSIX message queues','bytes, -q','819200'],['real-time priority','-r','0'],['stack size','kbytes, -s','8192'],
      ['cpu time','seconds, -t','unlimited'],['max user processes','-u','unlimited'],['virtual memory','kbytes, -v','unlimited'],['file locks','-x','unlimited']];
    const f=args[0]||'';
    if(f==='-a'){L.forEach(([n,o,v])=>ap(`${(n+' ').padEnd(24,' ')}(${o}) ${v}`.replace(/^(.{24})/,m=>m)));return;}
    const hit=L.find(([,o])=>o.endsWith(f));
    if(!f)ap('unlimited');else if(hit&&/^-[a-z]$/.test(f))ap(hit[2]);else ap(`bash: ulimit: ${f}: invalid option`,'er');
  },
  sysctl(args){
    // SAP/HANA 권장 커널 파라미터 예시값 (sapconf/saptune 이 설정하는 항목들 — 값은 시스템 크기에 따라 다르다)
    const db=activeTab==='db';
    const P={'kernel.sem':'32000\t1024000000\t500\t32000','kernel.shmmax':'18446744073692774399','kernel.shmall':'1152921504606846720','kernel.shmmni':'32768',
      'vm.max_map_count':'2147483647','vm.swappiness':'10','vm.dirty_ratio':'20','vm.dirty_background_ratio':'10',
      'net.ipv4.ip_local_port_range':db?'40000\t61000':'32768\t60999','net.core.somaxconn':'4096','net.ipv4.tcp_keepalive_time':'300','kernel.numa_balancing':'0','fs.file-max':'20000000'};
    const keys=args.filter(a=>!a.startsWith('-'));
    if(args.includes('-a')||args.includes('-A')){Object.entries(P).forEach(([k,v])=>ap(`${k} = ${v}`));return;}
    if(!keys.length){ap('usage: sysctl <변수> | sysctl -a      예: sysctl vm.max_map_count','wa');return;}
    if(args.includes('-w')||keys.some(k=>k.includes('='))){ap(user==='root'?'(시뮬레이터: 커널 파라미터 변경은 지원하지 않습니다 — 조회만)':`sysctl: permission denied on key "${keys[0].split('=')[0]}"`,user==='root'?'wa':'er');return;}
    keys.forEach(k=>P[k]!==undefined?ap(`${k} = ${P[k]}`):ap(`sysctl: cannot stat /proc/sys/${k.replace(/\./g,'/')}: No such file or directory`,'er'));
  },
  crontab(args){
    if(args[0]!=='-l'){ap('(시뮬레이터: crontab 은 -l(목록 보기)만 지원합니다)','wa');return;}
    if(user==='root'){ap('no crontab for root');return;}
    apl(activeTab==='db'?['# m h dom mon dow command','30 1 * * * /home/s4hadm/hdb_backup_check.sh >> /tmp/hdb_backup_check.log 2>&1']
      :['# m h dom mon dow command','0 6 * * * /home/s4hadm/sap_trans_check.sh >> /tmp/sap_trans_check.log 2>&1']);
  },
  rpm(args){
    const PK=['sles-release-15.4-150400.58.7.3.x86_64','SLES_SAP-release-15.4-150400.3.6.1.x86_64','kernel-default-5.14.21-150400.24.81.1.x86_64','glibc-2.31-150300.52.2.x86_64',
      'libgcc_s1-12.3.0+git1204-150000.1.16.1.x86_64','libstdc++6-12.3.0+git1204-150000.1.16.1.x86_64','libatomic1-12.3.0+git1204-150000.1.16.1.x86_64',
      'saptune-3.1.0-150400.15.3.1.x86_64','sapconf-5.0.5-150400.16.1.noarch','uuidd-2.37.2-150400.8.20.1.x86_64','insserv-compat-0.1-150000.4.6.1.noarch',
      'chrony-4.1-150400.16.3.1.x86_64','nfs-client-2.1.1-150100.10.37.1.x86_64','systemd-249.16-150400.8.33.1.x86_64'];
    if(args[0]==='-qa'||args[0]==='-aq'){PK.forEach(p=>ap(p));return;}
    if(args[0]==='-q'&&args[1]){const h=PK.find(p=>p.startsWith(args[1]+'-'));h?ap(h):ap(`package ${args[1]} is not installed`,'er');return;}
    ap('usage: rpm -qa [| grep <이름>]   |   rpm -q <패키지>','wa');
  },
  which(args){
    if(!args.length)return;
    args.filter(a=>!a.startsWith('-')).forEach(c=>{
      const p=cmdPath(c);
      if(p)ap(p);else{ap(`which: no ${c} in (${(getEnvList().find(e=>e.startsWith('PATH='))||'PATH=').slice(5)})`,'er');
        if(c==='saphostexec'||c==='saphostctrl')ap(`(Host Agent 도구는 PATH 에 없습니다 — /usr/sap/hostctrl/exe/${c} 로 실행하세요)`,'mu');}
    });
  },
  type(args){
    args.forEach(c=>{
      if(SHELL_BUILTINS.includes(c))ap(`${c} is a shell builtin`);
      else if(cdAliasTarget(c))ap(`${c} is aliased to \`cd ${cdAliasTarget(c)}'`);
      else if(cmdPath(c))ap(`${c} is ${cmdPath(c)}`);
      else ap(`bash: type: ${c}: not found`,'er');
    });
  },
  alias(args){
    if(args.length){ap('(시뮬레이터: alias 정의는 지원하지 않습니다 — 인자 없이 실행하면 목록을 봅니다)','wa');return;}
    Object.keys(CD_ALIASES[activeTab]).forEach(k=>ap(`alias ${k}='cd ${cdAliasTarget(k)}'`));
  },
  file(args){
    if(!args.length){ap('Usage: file <경로>...','wa');return;}
    args.filter(a=>!a.startsWith('-')).forEach(a=>{
      const t=rp(a);
      if(FS[t])return ap(`${a}: directory`);
      if(!isFile(t))return ap(`${a}: cannot open \`${a}' (No such file or directory)`,'er');
      const body=FILES[t];
      const kind=binaryKind(t)||(isLongScript(t)?(/\.py$/.test(t)?'Python script, ASCII text executable':'Bourne-Again shell script, ASCII text executable')
        :body===''?'empty':body&&body.startsWith('#!')?'Bourne-Again shell script, ASCII text executable':/[^\x00-\x7f]/.test(body||'')?'UTF-8 Unicode text':'ASCII text');
      ap(`${a}: ${kind}`);
    });
  },
  // <sid>adm 로그인 스크립트(sapenv / hdbenv.sh)가 정의하는 이동 별칭 — cdexe, cdpro, cdglo, cdD / cdhdb, cdtrace, cdcoc, cdpy
  cdexe(){cdAlias('cdexe');}, cdpro(){cdAlias('cdpro');}, cdglo(){cdAlias('cdglo');}, cdD(){cdAlias('cdD');},
  cdhdb(){cdAlias('cdhdb');}, cdtrace(){cdAlias('cdtrace');}, cdcoc(){cdAlias('cdcoc');}, cdpy(){cdAlias('cdpy');},

  /* ── fault: 장애 주입 (시뮬레이터 전용 명령 — 실제 SAP/Linux 명령이 아님) ── */
  fault(args){
    const sub=(args[0]||'list').toLowerCase(), name=(args[1]||'').toLowerCase();
    const row=([k,d])=>`  ${k.padEnd(9)} ${(d.on()?'ON ':'off').padEnd(4)} ${d.where.padEnd(4)} ${d.title}`;
    if(sub==='list'){
      apl(['(시뮬레이터 전용 명령) 장애 주입 — 퀴즈 없이 장애 상황을 직접 만들어 연습합니다',
        '  이름      상태 서버 내용',...Object.entries(FAULT_CMDS).map(row),
        '',"사용법: fault on <이름> | fault off <이름|all> | fault list     예: fault on wpcrash"],'in');
      return;
    }
    if(sub!=='on'&&sub!=='off'){ap('사용법: fault list | fault on <이름> | fault off <이름|all>','wa');return;}
    if(sub==='off'&&(name==='all'||!name)){Object.values(FAULT_CMDS).forEach(d=>d.set(false));ap('(모든 장애 주입을 해제하고 정상 상태로 되돌렸습니다)','su');return;}
    const d=FAULT_CMDS[name];
    if(!d){ap(`fault: 알 수 없는 장애 '${name}' — fault list 로 목록 확인`,'er');return;}
    d.set(sub==='on');
    ap(sub==='on'?`(장애 주입: ${d.title} — ${d.hint})`:`(해제: ${d.title})`,sub==='on'?'wa':'su');
  },

};

/* ═══════════════════════════════════════════
   PHASE 3 — 퀴즈 시스템
═══════════════════════════════════════════ */

/* ───────────────────────────────────────────
   HANA 기동 공용 로직 / 장애 주입 정의
─────────────────────────────────────────── */
// HANA 인스턴스 기동 (HDB start · sapcontrol Start/StartWait 공용). wait=true 면 완료 시 OK / FAIL 을 출력한다.
//   장애 주입 hanaSvcFail: 원인(데이터 볼륨 파일 소유자)을 chown 으로 바로잡은 뒤 재기동해야 indexserver 가 올라온다.
function hdbStart(server,wait){
  setTimeout(()=>{
    const failing=server==='db1'&&faults.hanaSvcFail;
    if(failing&&_hsfCauseFixed&&!db1On){_hsfCauseFixed=false;faults.hanaSvcFail=false;}   // 원인 해소 + 완전 재기동 → 정상화
    else if(failing&&_hsfCauseFixed&&db1On){
      // 인스턴스가 떠 있는 채로 Start 만 다시 호출해도 데몬이 실패한 서비스를 재기동한다
      _hsfCauseFixed=false;faults.hanaSvcFail=false;
    }
    setDbState(server,true);
    if(server==='db1'&&faults.hanaSvcFail){
      if(wait)apS(server,'FAIL: Timeout','er');   // KBA 3235561 의 형식
      apS(server,'(HANA 인스턴스는 떴지만 hdbindexserver 가 기동에 실패했습니다 — sapcontrol -nr 00 -function GetProcessList 와 indexserver 트레이스를 확인하세요)','er');
      return;
    }
    if(wait)apS(server,'OK','su');
    apS(server,dbRole(server)==='primary'?'(HDB00 기동 완료)':'(HDB00 기동 완료 — Secondary 로서 Primary 와 동기화를 시작합니다)','mu');
  },1200);
}

// fault 명령이 다루는 장애 목록 (이름은 소문자)
const FAULT_CMDS={
  diskfull:{where:'공통',title:'디스크 풀 (/usr/sap · /hana/data 95% 이상)',hint:'df -h, du -sh 로 확인',on:()=>diskFullSim,set:v=>setFault('diskFull',v)},
  memlow:  {where:'공통',title:'메모리 부족 (free 고갈 · swap 사용)',hint:'free -m, top, vmstat 로 확인',on:()=>memLowSim,set:v=>setFault('memLow',v)},
  wpcrash: {where:'AP1',title:'Work Process 크래시 후 자동 재시작 (signal 11)',hint:'ABAPGetWPTable 의 Err 열, work/dev_disp · dev_w2 확인',on:()=>faults.wpCrash,set:v=>setFault('wpCrash',v)},
  msdown:  {where:'AP1',title:'메시지 서버 정지 (ASCS01 down)',hint:'GetProcessList 가 YELLOW, lgtst 실패 → sapcontrol -nr 01 -function Start 로 복구',on:()=>!ascsOn,set:v=>setAscsState(!v)},
  dbdown:  {where:'DB1',title:'DB 정지 — ABAP 의 DB 접속 불가',hint:'AP 에서 R3trans -d, GetProcessList 확인 → DB 탭에서 HDB start',on:()=>!db1On,set:v=>setDbState('db1',!v)},
  hanasvc: {where:'DB1',title:'HANA indexserver 기동 실패 (데이터 볼륨 파일 권한)',hint:'DB 탭: GetProcessList 의 RED, indexserver 트레이스 → 원인 파일 chown 후 재기동',on:()=>faults.hanaSvcFail,set:v=>{_hsfCauseFixed=false;setFault('hanaSvcFail',v);}},
  startsrv:{where:'AP1',title:'sapstartsrv 다운 — sapcontrol 접속 거부',hint:'NIECONN_REFUSED, ps 에 sapstartsrv 없음 → sapcontrol -nr 00 -function StartService S4H',on:()=>faults.startsrvDown,set:v=>setFault('startsrvDown',v)},
};

/* ───────────────────────────────────────────
   파일 조작 (cp / mv / mkdir / rm) — 쓰기 가능한 영역 안에서만 동작 (04-core.js fsCanWrite)
─────────────────────────────────────────── */
Object.assign(CMDS,{
  cp(args){_fsTransfer('cp',args,false);},
  mv(args){_fsTransfer('mv',args,true);},
  mkdir(args){
    const par=args.includes('-p')||args.includes('--parents');
    const ops=args.filter(a=>!a.startsWith('-'));
    if(!ops.length){ap('mkdir: missing operand','er');return;}
    for(const o of ops){
      const t=kreal(rp(o));
      if(fsExists(t)){if(!(par&&FS[t]))ap(`mkdir: cannot create directory '${o}': File exists`,'er');continue;}
      // -p: 없는 상위 디렉터리부터 차례로
      const chain=[];let c=t;
      while(!FS[c]&&c!=='/'){chain.unshift(c);c=fsParent(c);}
      if(chain.length>1&&!par){ap(`mkdir: cannot create directory '${o}': No such file or directory`,'er');continue;}
      if(!fsCanWrite(chain[0])){_fsDenied('mkdir','cannot create directory',o);return;}
      chain.forEach(d=>fsMkdir(d));
    }
  },
  rm(args){
    const flags=args.filter(a=>/^-[a-zA-Z]+$/.test(a)).join(''), rec=/[rR]/.test(flags), force=/f/.test(flags);
    const ops=args.filter(a=>!/^-[a-zA-Z]+$/.test(a));
    if(!ops.length){if(!force)ap('rm: missing operand','er');return;}
    for(const o of ops){
      const g=fsGlob(o);
      if(g.nomatch||g.paths.some(p=>!fsExists(p))){if(!force)ap(`rm: cannot remove '${o}': No such file or directory`,'er');continue;}
      for(const p of g.paths.map(kreal)){
        if(FS[p]&&!rec){ap(`rm: cannot remove '${o}': Is a directory`,'er');continue;}
        if(!fsCanWrite(p)){_fsDenied('rm','cannot remove',g.all?p:o);return;}
        fsRemove(p);
      }
      // 커널 디렉터리를 'dir/*' 로 비웠다
      if(g.all&&kdirs[g.all]){kdirs[g.all]={exe:null,db:null};kernelChanged(g.all);}
    }
  },
});

/* ───────────────────────────────────────────
   SAP 커널 패치 (AP1) — SAPCAR / saproot.sh / sapcpe / kernel(시뮬레이터 전용)
   절차: SAP Note 19466 §4.2 (패치를 임시 디렉터리에 풀기 → SAP 시스템과 sapstartsrv 정지 → 커널 디렉터리 백업
         → 풀어 둔 파일을 커널 디렉터리(/usr/sap/<SID>/SYS/exe/run → /sapmnt/<SID>/exe/<uc|nuc>/<플랫폼>)로 복사 → 기동, sapcpe 가 인스턴스 디렉터리로 복사)
   SAPEXE.SAR(DB 독립) + SAPEXEDB.SAR(DB 의존)를 둘 다 적용해야 커널 전체가 갱신된다 (Note 19466 §3.1)
─────────────────────────────────────────── */
Object.assign(CMDS,{
  SAPCAR(args){
    if(activeTab!=='ap'){ap('bash: SAPCAR: command not found','er');return;}
    const mode=args.find(a=>/^-[a-zA-Z]+$/.test(a)&&/[xt]/.test(a)&&/f/.test(a));
    if(!mode){
      apl(['usage: SAPCAR -xvf <archive>.SAR [-R <대상 디렉터리>]   압축 해제 (기본 대상: 현재 디렉터리)',
           '       SAPCAR -tvf <archive>.SAR                        내용 목록'],'wa');
      return;
    }
    const arcArg=args[args.indexOf(mode)+1], ri=args.indexOf('-R'), dirArg=ri>=0?args[ri+1]:'';
    if(!arcArg){ap('SAPCAR: no archive name given','er');return;}
    const arc=rp(arcArg), info=_sarInfo(fsBase(arc));
    if(!isFile(arc)){ap(`SAPCAR: could not open archive ${arcArg} (error 28). No such file or directory`,'er');return;}
    if(!info){ap(`SAPCAR: ${arcArg} is not a SAPCAR archive`,'er');return;}
    const files=K_FILES[info.part], v=KVER[info.level]||KVER[KP_NEW];
    // 형식: KBA 3446056 — 'SAPCAR: processing archive <경로> (version 2.01)' / 'x <파일>' / 'SAPCAR: N file(s) extracted'. (-tvf 목록 행·오류 문구는 Note 에 없어 추정)
    ap(`SAPCAR: processing archive ${arcArg} (version 2.01)`);
    if(mode.includes('t')){
      files.forEach(f=>ap(`${/\.(mf|lst)$/.test(f)?'-rw-r--r--':'-rwxr-xr-x'}  ${String(([...f].reduce((a,ch)=>(a*31+ch.charCodeAt(0))%9973,7)+211)*4096).padStart(11)}    ${v.ct.slice(4,6).trim().padStart(2)} ${v.ct.slice(0,3)} ${v.ct.slice(7,11)} ${v.ct.slice(12,17)} ${f}`));
      ap('(시뮬레이터: 실제 아카이브에는 수백 개의 파일이 있습니다 — 여기서는 실습에 쓰는 파일만 보입니다)','mu');
      return;
    }
    const dir=kreal(dirArg?rp(dirArg):cwd);
    if(!FS[dir]){ap(`SAPCAR: could not change to directory ${dirArg} (error 28). No such file or directory`,'er');return;}
    if(!fsCanWrite(dir+'/x')){
      ap(`SAPCAR: could not open for writing ${files[0]} (error 28). Permission denied`,'er');
      ap('(시뮬레이터: 압축은 /tmp, 홈 디렉터리, 커널 디렉터리(/sapmnt/S4H/exe/…), /sapmnt/S4H/kernel_patch 아래에만 풀 수 있습니다. 인스턴스 디렉터리(D00/exe)는 기동 때 sapcpe 가 채웁니다)','mu');
      return;
    }
    const verbose=mode.includes('v');
    files.forEach(f=>{_fsAddEntry(dir+'/'+f);if(verbose)ap('x '+f);});
    const k=kdirs[dir]={...(kdirs[dir]||{exe:null,db:null})};
    k[info.part]=info.level;
    const rootWas=kRootDone;
    kernelChanged(dir);
    if(info.part==='db')kRootDone=rootWas;   // setuid 대상(icmbnd·sapuxuserchk)은 SAPEXE 쪽 — DB 부분만 풀면 다시 할 필요 없다
    _stateChanged();
    ap(`SAPCAR: ${files.length} file(s) extracted`);
    if(dir===KDIR_CENTRAL){
      if(sapOn||ascsOn)ap('(실행 중인 프로세스는 인스턴스 디렉터리의 사본으로 돌고 있어 계속 옛 커널입니다 — 재기동해야 sapcpe 가 새 파일을 복사합니다. 그 전에는 다른 애플리케이션 서버를 기동하지 마세요: Note 2350788)','mu');
      if(info.part==='exe')ap('(커널 디렉터리의 파일이 바뀌었습니다 — root 로 ./saproot.sh S4H 를 실행해 권한을 다시 맞추세요)','mu');
    }
  },

  // saproot.sh <SID> — 커널 디렉터리에서 root 로 실행. setuid 가 필요한 파일(icmbnd·sapuxuserchk 등)의 소유자·권한을 맞춘다
  'saproot.sh'(args){
    if(activeServer!=='ap1'){ap('bash: saproot.sh: command not found','er');return;}
    // <sid>adm 은 PATH(…/SYS/exe/run)로 찾지만, root 의 PATH 에는 없어 경로(./saproot.sh)로 실행해야 한다
    const dir=_invokedPath?kreal(fsParent(_invokedPath)):user==='root'?null:KDIR_CENTRAL;
    if(!dir||!kdirs[dir]){ap('bash: saproot.sh: command not found','er');ap('(saproot.sh 는 커널 디렉터리 안에서 ./saproot.sh <SID> 로 실행합니다)','mu');return;}
    if(user!=='root'){ap('saproot.sh: must be run as root','er');ap('(su - root 후 커널 디렉터리에서 ./saproot.sh S4H)','mu');setRc(1);return;}
    if((args[0]||'').toUpperCase()!=='S4H'){ap('usage: ./saproot.sh <SAPSID>','wa');setRc(1);return;}
    // icmbnd.new → icmbnd 복사 후 소유자·권한 설정 (KBA 3170377). 출력 문구는 Note 에 없어 추정
    if(FS[dir].includes('icmbnd.new'))_fsAddEntry(dir+'/icmbnd');
    K_SUID.filter(f=>FS[dir].includes(f)).forEach(f=>ap(`Preparing ${dir===KDIR_CENTRAL?KDIR_RUN:dir}/${f} ...`));
    ap('done');
    if(dir===KDIR_CENTRAL){kRootDone=true;_stateChanged();}
  },

  // sapcpe pf=<프로파일> — 중앙 디렉터리의 실행 파일을 인스턴스 디렉터리로 복사 (평소에는 인스턴스 기동 때 자동 실행)
  sapcpe(args){
    if(activeServer!=='ap1'){ap('bash: sapcpe: command not found','er');return;}
    if(!args.some(a=>/^pf=/.test(a))){ap('usage: sapcpe pf=<instance profile>','wa');return;}
    if(sapOn){ap('(시뮬레이터: 인스턴스가 실행 중입니다 — 실행 중인 파일은 덮어쓸 수 없으므로 정지한 뒤 실행하세요)','wa');setRc(1);return;}
    const ok=sapcpeRun();
    FILES_AP[_WORK+'/sapcpe.log'].split('\n').forEach(l=>ap(l,/ERROR/.test(l)?'er':''));
    _stateChanged();
    if(!ok)setRc(1);
  },

  // kernel — 시뮬레이터 전용: 커널 패치 실습 상태 보기 / 초기화
  kernel(args){
    if(activeTab!=='ap'){ap('(kernel 명령은 AP 서버 탭에서 사용합니다)','wa');return;}
    const sub=(args[0]||'status').toLowerCase();
    const lv=k=>!k?'(디렉터리 없음)':`SAPEXE ${k.exe===null?'없음':k.exe==='partial'?'불완전':'patch '+k.exe} / SAPEXEDB ${k.db===null?'없음':k.db==='partial'?'불완전':'patch '+k.db}`;
    if(sub==='reset'){
      kernelReset();_stateChanged();
      ap('(커널 패치 실습 상태를 처음으로 되돌렸습니다 — 커널 patch 100, 만들거나 지운 파일 복원)','su');return;
    }
    if(sub==='break'){
      kdirs[KDIR_CENTRAL]={exe:'partial',db:(kdirs[KDIR_CENTRAL]||{}).db??KP_OLD};
      if(!FS_AP[KDIR_CENTRAL]){ap('(중앙 커널 디렉터리가 없습니다 — kernel reset 후 다시 시도)','wa');return;}
      kernelChanged(KDIR_CENTRAL);_stateChanged();
      ap('(장애 주입: 중앙 커널 디렉터리의 압축 해제가 중간에 끊긴 상태로 만들었습니다 — 다음 기동이 실패합니다)','wa');return;
    }
    if(sub!=='status'){ap('사용법: kernel [status|reset|break]','wa');return;}
    apl(['커널 패치 실습 상태 (시뮬레이터 전용 — 실제 시스템에는 없는 명령)',
      `  중앙 디렉터리   ${KDIR_CENTRAL}`,`                  ${lv(kdirs[KDIR_CENTRAL])}`,
      `  인스턴스 디렉터리 ${KDIR_INST}`,`                  ${lv(kdirs[KDIR_INST])}`,
      `  saproot.sh 적용  ${kRootDone?'예':'아니오 — root 로 ./saproot.sh S4H 필요'}`,
      `  sapuxuserchk     ${kSux.own&&kSux.suid?'root 소유 + s-bit (정상)':'s-bit 없음 — 인스턴스 디렉터리에서 chown root:sapsys → chmod u+s,o-rwx (Note 927637)'}`,
      `  D00 상태         ${ap1On?'기동 중 (기동할 때 복사된 인스턴스 디렉터리의 커널로 실행)':'정지'}`,
      ...Object.keys(kdirs).filter(d=>d!==KDIR_CENTRAL&&d!==KDIR_INST).map(d=>`  그 밖의 커널 사본  ${d} — ${lv(kdirs[d])}`)],'in');
  },
});
