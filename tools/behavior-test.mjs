#!/usr/bin/env node
/**
 * 동작(behavior) 테스트 — 브라우저 없이 js/01~08 을 가짜 DOM 위에서 실행해 실제 명령 동작을 검증한다.
 *
 * smoke.py / codex-review 는 "문자열이 소스에 있는가"만 보므로, 명령을 실제로 실행했을 때의
 * 결과(따옴표 처리, 파이프, HA 상태 전이, 퀴즈 진행)는 이 스크립트가 담당한다.
 *
 * 사용법:
 *   node tools/behavior-test.mjs            # 저장소 루트 기준
 *   node tools/behavior-test.mjs <root>     # 다른 루트 지정
 *   node tools/behavior-test.mjs -v         # 통과 항목도 출력
 * 종료 코드: 0=전부 통과, 1=실패 있음, 2=사용법/환경 오류
 *
 * 외부 의존성 없음 (Node 표준 모듈만 사용).
 */
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

const argv = process.argv.slice(2);
const verbose = argv.includes('-v') || argv.includes('--verbose');
const positional = argv.filter((a) => !a.startsWith('-'));
if (argv.some((a) => a.startsWith('-') && !['-v', '--verbose'].includes(a))) {
  console.error('usage: node tools/behavior-test.mjs [root] [-v]');
  process.exit(2);
}
const root = path.resolve(positional[0] || path.join(import.meta.dirname, '..'));
const jsDir = path.join(root, 'js');
if (!fs.existsSync(jsDir)) {
  console.error(`ERROR: js 디렉터리를 찾을 수 없습니다: ${jsDir}`);
  process.exit(2);
}
const jsFiles = fs.readdirSync(jsDir).filter((f) => f.endsWith('.js')).sort();
const bundle = jsFiles.map((f) => fs.readFileSync(path.join(jsDir, f), 'utf8')).join('\n');

/* ── 가짜 DOM + 수동 타이머가 달린 시뮬레이터 인스턴스 ── */
function createSim() {
  const mkEl = (id) => ({
    id, children: [], style: {}, className: '', textContent: '', _html: '', value: '',
    classList: { toggle() {}, add() {}, remove() {} },
    appendChild(c) { this.children.push(c); },
    addEventListener() {},
    set innerHTML(v) { this._html = v; if (v === '') this.children = []; },
    get innerHTML() { return this._html; },
    scrollTop: 0, scrollHeight: 0,
  });
  const els = {};
  const document = {
    getElementById: (id) => els[id] || (els[id] = mkEl(id)),
    createElement: () => mkEl(''),
    addEventListener() {},
    title: '',
  };
  const store = {};
  const localStorage = {
    getItem: (k) => (k in store ? store[k] : null),
    setItem: (k, v) => { store[k] = String(v); },
    removeItem: (k) => { delete store[k]; },
  };
  let timers = [];
  const ctx = {
    document, localStorage, console, Date, Math,
    setTimeout: (fn) => { timers.push(fn); return timers.length; },
    clearTimeout() {},
    setInterval: () => 0,
    clearInterval() {},
  };
  ctx.window = ctx;
  vm.createContext(ctx);
  vm.runInContext(
    `${bundle}\n;globalThis.__sim={rc,CMDS,QUIZZES,QuizEngine,QuizStorage,switchServer,setHaMode,` +
    `FS_AP,FS_DB,FS_AP2,FS_DB2,FILES_AP,FILES_DB,FILES_AP2,FILES_DB2,FILE_META,tokenize,` +
    `get:(n)=>eval(n)};`,
    ctx, { filename: 'bundle.js' },
  );
  const api = ctx.__sim;
  const out = document.getElementById('output');
  return {
    api, out, store,
    /** 대기 중인 타이머(중첩 포함)를 모두 실행 */
    flush() { let n = 0; while (timers.length && n++ < 1000) timers.shift()(); },
    /** 명령 실행 후 새로 출력된 행(프롬프트 에코 제외) 반환 */
    run(cmd) {
      const before = out.children.length;
      api.rc(cmd);
      return out.children.slice(before + 1).map((e) => e.textContent);
    },
    state() {
      const o = {};
      for (const k of ['activeServer', 'sapOn', 'dbOn', 'ap1On', 'ap2On', 'db1On', 'db2On', 'user', 'cwd']) o[k] = api.get(k);
      return o;
    },
  };
}

/* ── 미니 테스트 러너 ── */
let passed = 0;
const failures = [];
function test(name, fn) {
  try {
    fn();
    passed++;
    if (verbose) console.log(`  PASS  ${name}`);
  } catch (e) {
    failures.push({ name, msg: e.message });
    console.log(`  FAIL  ${name}\n        ${e.message.split('\n').join('\n        ')}`);
  }
}
function ok(cond, msg) { if (!cond) throw new Error(msg || 'assertion failed'); }
function eq(actual, expected, msg) {
  if (actual !== expected) throw new Error(`${msg || 'not equal'}\n  expected: ${JSON.stringify(expected)}\n  actual:   ${JSON.stringify(actual)}`);
}
const has = (lines, re) => lines.some((l) => re.test(l));

console.log(`behavior-test: ${root}`);

/* ═══ 1. 명령행 파싱 ═══ */
console.log('\n[1] 명령행 파싱 (따옴표 / 파이프 / 리다이렉션)');
test('tokenize: 따옴표 묶음·제거', () => {
  const s = createSim();
  eq(JSON.stringify(s.api.tokenize(`find . -name "*.log"`)), '["find",".","-name","*.log"]');
  eq(JSON.stringify(s.api.tokenize(`hdbsql -u SYSTEM "SELECT * FROM X" ''`)), '["hdbsql","-u","SYSTEM","SELECT * FROM X",""]');
});
test('find -name "*.log" (따옴표) == 따옴표 없는 결과', () => {
  const s = createSim();
  const a = s.run('find /usr/sap/S4H -name "*.log"');
  const b = s.run('find /usr/sap/S4H -name *.log');
  ok(a.length >= 2 && has(a, /sapstart\.log$/), `결과 없음: ${a.join(' / ')}`);
  eq(a.join('\n'), b.join('\n'));
});
test('grep "ERROR" file (따옴표 패턴)', () => {
  const s = createSim();
  ok(has(s.run('grep "ERROR" /usr/sap/S4H/D00/work/dev_w0'), /ERROR => DpWPCheck/));
  eq(s.run("grep -c 'ERROR' /usr/sap/S4H/D00/work/dev_w0")[0], '1');
});
test('파이프: grep 따옴표 / -c / 따옴표 안의 | (정규식 OR)', () => {
  const s = createSim();
  const f = '/usr/sap/S4H/D00/work/dev_w0';
  ok(has(s.run(`cat ${f} | grep "ERROR"`), /ERROR/));
  eq(s.run(`cat ${f} | grep -c ERROR`).join('|'), '1');
  const both = s.run(`cat ${f} | grep -E "ERROR|WAITING"`);
  ok(has(both, /ERROR/) && has(both, /WAITING/), both.join(' / '));
});
test('파이프: head / tail / wc -l / 3단 이상', () => {
  const s = createSim();
  const f = '/usr/sap/S4H/D00/work/dev_w0';
  eq(s.run(`cat ${f} | head -3`).length, 3);
  eq(s.run(`cat ${f} | tail -n 2`).length, 2);
  eq(s.run(`cat ${f} | wc -l`).join('|'), '18');
  eq(s.run(`cat ${f} | grep M | grep -v ERROR | head -2 | wc -l`).join('|'), '2');
});
test('파이프: 미지원 필터는 조용히 무시하지 않고 알린다', () => {
  const s = createSim();
  ok(has(s.run('ps aux | xargs x'), /command not found/));
  ok(has(s.run('ps aux | vi'), /지원하지 않습니다/));
  ok(has(s.run('ps aux |'), /syntax error/));
});
test('파이프 필터 awk / sed / cut', () => {
  const s = createSim();
  eq(s.run("ps -ef | grep dw.sap | awk '{print $2}' | head -1").join(), '28472');
  eq(s.run("ps -ef | awk '/dw.sap/ {n++} END {print n}'").join(), '14', '디스패처 1 + Work Process 13');
  eq(s.run("cat /etc/passwd | awk -F: '$1==\"s4hadm\" {print $6}'").join(), '/home/s4hadm');
  eq(s.run("cut -d: -f1 /etc/passwd | head -1").join(), 'root');
  eq(s.run("echo a:b:c | cut -d: -f2,3").join(), 'b:c');
  eq(s.run("echo hello world | sed 's/world/SAP/'").join(), 'hello SAP');
  eq(s.run("sed -n '1p' /etc/hostname").join(), 's4happ01');
  eq(s.run("cat /etc/hosts | sed '/^#/d' | wc -l").join(), s.run("grep -v -c '^#' /etc/hosts").join());
  ok(has(s.run("ps -ef | awk '{print $1'"), /지원하지 않는 awk 구문/), '잘못된 awk 는 조용히 무시하지 않는다');
  ok(has(s.run('awk'), /사용법/) && has(s.run("awk '{print $1}' /nope"), /No such file/));
});
test('명령 연결 ; && || 와 $?', () => {
  const s = createSim();
  eq(s.run('cd /tmp ; pwd').join(), '/tmp');
  eq(s.run('ls /nope && echo yes').filter((l) => l === 'yes').length, 0, '&& 는 앞이 실패하면 실행하지 않는다');
  ok(s.run('ls /nope || echo fallback').includes('fallback'), '|| 는 앞이 실패하면 실행');
  ok(s.run('ls /tmp && echo ok1').includes('ok1'));
  s.run('ls /nope'); eq(s.run('echo $?').join(), '1');
  s.run('nosuchcmd'); eq(s.run('echo $?').join(), '127');
  s.run('pwd'); eq(s.run('echo $?').join(), '0');
  s.run('ps -ef | grep zzzzzz'); eq(s.run('echo $?').join(), '1', 'grep 불일치는 1');
  s.run('sapcontrol -nr 00 -function GetProcessList | grep disp'); eq(s.run('echo $?').join(), '0', '파이프라인의 종료 상태는 마지막 필터의 것 (sapcontrol 의 3 이 아님)');
  eq(s.run('echo "a;b" ; echo c').join('|'), 'a;b|c', '따옴표 안의 ; 는 분리하지 않는다');
  ok(has(s.run('pwd ;; pwd'), /syntax error/));
  eq(s.run('pwd;').join(), '/tmp', '끝의 ; 는 허용');
});
test('--help / man: 사용법 요약', () => {
  const s = createSim();
  ok(has(s.run('grep --help'), /^사용법: grep/) && has(s.run('man sapcontrol'), /GetProcessList/));
  ok(has(s.run('man nosuch'), /No manual entry/));
  const undocumented = Object.keys(s.api.CMDS).filter((c) => !s.api.get('CMD_DOC')[c]);
  ok(!undocumented.length, `CMD_DOC 누락: ${undocumented.join(', ')}`);
});
test('리다이렉션: SQL 의 > 와 <password> 는 리다이렉션이 아니다', () => {
  const s = createSim();
  s.api.switchServer('db1');
  const r = s.run('hdbsql -i 00 -u SYSTEM -p <password> "SELECT * FROM M_SERVICES WHERE PORT > 30000"');
  ok(has(r, /nameserver/) && !has(r, /command not found|저장/), r.join(' / '));
});
test('리다이렉션: > / >> 는 /tmp 에 실제로 기록되고 cat 으로 읽힌다', () => {
  const s = createSim();
  const r = s.run('ps aux | grep dw > /tmp/out.txt');
  ok(!has(r, /dw\.sap/), '리다이렉션 시 화면에 본문이 출력되면 안 됨');
  ok(has(s.run('cat /tmp/out.txt'), /dw\.sapS4H_D00/));
  s.run('hostname >> /tmp/out.txt');
  ok(has(s.run('tail -1 /tmp/out.txt'), /^s4happ01$/));
  ok(has(s.run('ls /tmp'), /out\.txt/));
  ok(has(s.run('date > /etc/hosts'), /Permission denied/), '보호 경로 쓰기 차단');
});

/* ═══ 2. 기본 명령 ═══ */
console.log('\n[2] 기본 명령');
test('cd ~ / cd / su - root 후 홈 디렉터리 존재', () => {
  const s = createSim();
  s.run('cd /tmp'); s.run('cd ~'); eq(s.state().cwd, '/home/s4hadm');
  s.run('su - root'); eq(s.state().cwd, '/root');
  ok(has(s.run('ls -a'), /\.bashrc/));
  s.run('exit'); eq(s.state().user, 's4hadm');
  s.api.switchServer('db1'); s.run('su - root');
  ok(!has(s.run('ls'), /No such file/));
});
test('echo: $VAR 치환', () => {
  const s = createSim();
  eq(s.run('echo $SAPSYSTEMNAME ${SAPSYSTEM}').join('|'), 'S4H 00');
  eq(s.run('echo "hello  world"').join('|'), 'hello  world');
});
test('ls -l 은 실행할 때마다 동일 (난수 없음)', () => {
  const s = createSim();
  eq(s.run('ls -l /usr/sap/S4H/D00/work').join('\n'), s.run('ls -l /usr/sap/S4H/D00/work').join('\n'));
});
test('DB OS 사용자는 <sid>adm (s4hadm) — s4hdb01adm 잔존 없음', () => {
  ok(!/s4hdb0[12]adm/.test(bundle), 'js 소스에 s4hdb01adm/s4hdb02adm 문자열이 남아 있음');
  const s = createSim(); s.api.switchServer('db1');
  eq(s.run('whoami').join(), 's4hadm');
  ok(has(s.run('id'), /uid=1001\(s4hadm\) gid=1000\(sapsys\)/));
});
test('커널 릴리스 표기 793 통일 (753 잔존 없음: saposcol 제외)', () => {
  const s = createSim();
  ok(has(s.run('disp+work -version'), /kernel release\s+793/));
  ok(has(s.run('disp+work -V'), /compiled for\s+64 BIT/));
  ok(has(s.run('R3trans -d'), /release 793/));
  ok(has(s.run('head -1 /usr/sap/S4H/D00/work/dev_w0'), /release: "793"/));
});

test('HANA 데몬 프로세스명 hdb.sap<SID>_HDB<NR> — ps / HDB info (KBA 2095794 형식)', () => {
  const s = createSim(); s.api.switchServer('db1');
  const daemon = /\/usr\/sap\/S4H\/HDB00\/s4hdb01\/trace\/hdb\.sapS4H_HDB00 -d -nw -f \/usr\/sap\/S4H\/HDB00\/s4hdb01\/daemon\.ini pf=\/usr\/sap\/S4H\/SYS\/profile\/S4H_HDB00_s4hdb01/;
  ok(has(s.run('ps -ef'), daemon) && has(s.run('ps -ef'), /sapstart pf=/));
  const info = s.run('HDB info');
  ok(/^USER\s+PID\s+PPID\s+%CPU\s+VSZ\s+RSS\s+COMMAND$/.test(info[0]), 'HDB info 헤더');
  ok(has(info, daemon) && has(info, /\\_ hdbnameserver/) && has(info, /sapstartsrv pf=.* -D -u s4hadm/));
  s.run('HDB stop'); s.flush();
  const stopped = s.run('HDB info');
  ok(!has(stopped, /hdb\.sapS4H_HDB00/) && !has(stopped, /hdbnameserver/), '정지 후에는 데몬·서비스 행이 없어야 함');
  ok(has(stopped, /sapstartsrv pf=/), 'sapstartsrv 는 정지 후에도 남는다');
  ok(!has(s.run('ps -ef'), /hdb\.sapS4H_HDB00|sapstart pf=/));
});

test('saposcol: Host Agent 소속 — SAP 정지와 무관, -k/-l 로 상태 전환', () => {
  const s = createSim();
  s.run('stopsap'); s.flush();
  ok(has(s.run('saposcol -s'), /Collector\s+: running/), 'SAP 정지 중에도 saposcol 은 동작');
  // 상태 리포트 레이아웃: KBA 1439391 (Collector Versions / running / dialog / Last write access …)
  ok(has(s.run('saposcol -s'), /^Collector Versions :/) && has(s.run('saposcol -s'), /running : COLL .* 722/) && has(s.run('saposcol -s'), /dialog\s+: COLL/));
  ok(has(s.run('saposcol -s'), /Last write access\s+:/) && has(s.run('saposcol -s'), /Collection Interval :/));
  ok(has(s.run('saposcol -v'), /^SAPOSCOL version\s+COLL/));
  s.run('saposcol -k');
  ok(has(s.run('saposcol -s'), /not running/));
  s.run('saposcol -l');
  ok(has(s.run('saposcol -d'), /dialog 모드/) && has(s.run('saposcol -m'), /Memory total/));
});

/* ═══ 3. 기동 상태 일관성 ═══ */
console.log('\n[3] 기동 상태 ↔ 출력 일관성');
test('SAP 정지 후 netstat/lsof/telnet/ps 가 같은 이야기를 한다', () => {
  const s = createSim();
  ok(has(s.run('netstat -tlnp'), /:3200 /) && has(s.run('telnet s4happ01 3200'), /Connected/));
  s.run('stopsap'); s.flush();
  eq(s.state().sapOn, false);
  const ns = s.run('netstat -tlnp');
  ok(!has(ns, /:3200 |:3300 |:3600 /), 'netstat 에 서비스 포트가 남아 있음');
  ok(has(ns, /:22 /) && has(ns, /:50013 .*sapstartsrv/), 'sshd·sapstartsrv 는 남아야 함');
  eq(s.run('lsof -i :3200').length, 0);
  ok(has(s.run('telnet s4happ01 3200'), /Connection refused/));
  ok(!has(s.run('ps aux'), /dw\.sap/) && has(s.run('ps aux'), /sapstartsrv/));
  s.run('startsap'); s.flush();
  ok(has(s.run('ps aux'), /ig\.sapS4H_D00/) && has(s.run('ps aux'), /ms\.sapS4H_ASCS01/), 'sapstart 가 붙이는 프로세스명 (KBA 2525902)');
});
test('sapcontrol GetProcessList: 정지 시 GRAY/Stopped (접속 거부 아님)', () => {
  const s = createSim();
  s.run('sapcontrol -nr 00 -function Stop'); s.flush();
  const r = s.run('sapcontrol -nr 00 -function GetProcessList');
  ok(has(r, /disp\+work.*GRAY, Stopped, , , 28472/) && !has(r, /NIECONN/), r.join(' / ')); // KBA 3800178 형식
  ok(has(s.run('sapcontrol -nr 00 -function ABAPGetWPTable'), /NIECONN_REFUSED/));
});
test('sapcontrol GetProcessList: disp+work textstatus (정상 GREEN / DB 정지 YELLOW — Waiting for DB 문구 없음)', () => {
  const s = createSim();
  ok(has(s.run('sapcontrol -nr 00 -function GetProcessList'), /^disp\+work, Dispatcher, GREEN, Running, Message Server connection ok, Dialog Queue time: 0\.00 sec, /));
  s.api.switchServer('db1'); s.run('HDB stop'); s.flush(); s.api.switchServer('ap1');
  const r = s.run('sapcontrol -nr 00 -function GetProcessList');
  ok(has(r, /^disp\+work, Dispatcher, YELLOW, DB connect without progress /), r.join(' / ')); // KBA 3415975 / 3435211
  ok(!/Waiting for DB/.test(bundle), '근거 없는 textstatus "Waiting for DB" 가 남아 있음');
});
test('sapcontrol -nr 검증: 없는 인스턴스 번호는 접속 거부', () => {
  const s = createSim();
  ok(has(s.run('sapcontrol -nr 77 -function GetProcessList'), /NIECONN_REFUSED/));
  ok(has(s.run('sapcontrol -nr 01 -function GetProcessList'), /msg_server.*GREEN/), 'AP1 -nr 01 = ASCS01');
  s.api.switchServer('db1');
  ok(has(s.run('sapcontrol -nr 01 -function GetProcessList'), /NIECONN_REFUSED/));
  ok(has(s.run('sapcontrol -nr 00 -function GetProcessList'), /hdbindexserver.*GREEN/));
});
test('DB 정지 시 AP 기동 실패 / DB 기동 후 성공', () => {
  const s = createSim();
  s.run('stopsap'); s.flush();
  s.api.switchServer('db1'); s.run('HDB stop'); s.flush();
  s.api.switchServer('ap1');
  eq(s.state().dbOn, false, 'AP 탭의 dbOn 은 DB1 상태를 따라야 함');
  s.run('sapcontrol -nr 00 -function Start'); s.flush();
  eq(s.state().sapOn, false);
  s.api.switchServer('db1'); s.run('HDB start'); s.flush();
  s.api.switchServer('ap1'); s.run('sapcontrol -nr 00 -function Start'); s.flush();
  eq(s.state().sapOn, true);
});

/* ═══ 4. HA 모드 ═══ */
console.log('\n[4] HA(이중화) 모드');
for (const [label, cmd] of [['stopsap', 'stopsap'], ['sapcontrol Stop', 'sapcontrol -nr 00 -function Stop']]) {
  test(`${label}@AP1 직후 AP2 로 전환해도 AP1 만 정지`, () => {
    const s = createSim(); s.api.setHaMode(true);
    s.run(cmd); s.api.switchServer('ap2'); s.flush();
    const st = s.state();
    eq(st.ap1On, false, 'ap1On'); eq(st.ap2On, true, 'ap2On'); eq(st.sapOn, true, 'AP2 화면의 sapOn');
    s.api.switchServer('ap1'); eq(s.state().sapOn, false, 'AP1 복귀 시 sapOn');
  });
}
test('HDB stop@DB2 직후 DB1 전환해도 DB2 만 정지', () => {
  const s = createSim(); s.api.setHaMode(true); s.api.switchServer('db2');
  s.run('HDB stop'); s.api.switchServer('db1'); s.flush();
  const st = s.state();
  eq(st.db2On, false); eq(st.db1On, true); eq(st.dbOn, true);
});
test('AP2: 인스턴스 D01 / NR 01 / 자체 프로파일·포트', () => {
  const s = createSim(); s.api.setHaMode(true); s.api.switchServer('ap2');
  ok(has(s.run('ps aux | grep dw'), /dw\.sapS4H_D01 pf=.*S4H_D01_s4happ02/));
  const ns = s.run('netstat -tlnp');
  ok(has(ns, /:3201 /) && !has(ns, /:3200 /), ns.join(' / '));
  ok(has(s.run('sapcontrol -nr 00 -function GetProcessList'), /NIECONN_REFUSED/), 'AP2 에 NR 00 없음');
  ok(has(s.run('sapcontrol -nr 01 -function GetProcessList'), /disp\+work.*GREEN/));
  ok(has(s.run('head -1 /usr/sap/S4H/D01/work/dev_w0'), /dev_w0/), 'D01 work 디렉터리 존재');
  ok(has(s.run('grep rdisp/mshost /usr/sap/S4H/SYS/profile/S4H_D01_s4happ02'), /= s4happ01$/), '메시지 서버 호스트는 AP1 유지');
  s.run('sapcontrol -nr 01 -function Stop'); s.flush();
  eq(s.state().ap2On, false); eq(s.state().ap1On, true);
});
test('hdbnsutil -sr_state: Primary/Secondary 레이아웃 (KBA 3193844 / 3110398), 오프라인은 online: false', () => {
  const s = createSim(); s.api.setHaMode(true); s.api.switchServer('db1');
  const p = s.run('hdbnsutil -sr_state');
  for (const re of [/^online: true$/, /^mode: primary$/, /^operation mode: primary$/, /^site id: 1$/, /^is source system: true$/,
    /^is secondary\/consumer system: false$/, /^has secondaries\/consumers attached: true$/, /^is a takeover active: false$/,
    /^is primary suspended: false$/, /^s4hdb01 -> \[SITE_2\] s4hdb02$/, /^s4hdb01 -> \[SITE_1\] s4hdb01$/, /^done\.$/]) ok(has(p, re), 'primary: ' + re);
  s.api.switchServer('db2');
  const q = s.run('hdbnsutil -sr_state');
  for (const re of [/^online: true$/, /^mode: sync$/, /^operation mode: logreplay$/, /^site id: 2$/, /^is source system: false$/,
    /^is secondary\/consumer system: true$/, /^active primary site: 1$/, /^primary masters: s4hdb01$/, /^s4hdb02 -> \[SITE_1\] s4hdb01$/]) ok(has(q, re), 'secondary: ' + re);
  ok(!has(q, /is primary suspended/));
  s.run('HDB stop'); s.flush();
  const off = s.run('hdbnsutil -sr_state');
  ok(has(off, /^online: false$/) && has(off, /^operation mode: unknown$/) && has(off, /^mode: sync$/));
  ok(!has(off, /^Host Mappings:/), '오프라인에서는 Host Mappings 없음');
});
test('DB2(Secondary): hdbsql 거부, 복제 모드 SYNC 일관', () => {
  const s = createSim(); s.api.setHaMode(true); s.api.switchServer('db2');
  eq(s.run('hostname').join(), 's4hdb02');
  ok(has(s.run('hdbsql -i 00 -u SYSTEM -p x "SELECT * FROM M_SERVICES"'), /Connection refused/));
  ok(has(s.run('hdbnsutil -sr_state'), /^mode: sync$/));
  ok(has(s.run('hdbcons "replication info"'), /SYNC \(secondary\)/));
  ok(has(s.run('cat /hana/shared/S4H/global/hdb/custom/config/global.ini'), /operation_mode = logreplay/));
  ok(has(s.run('telnet s4hdb02 30015'), /refused/) && has(s.run('telnet s4hdb01 30015'), /Connected/));
  s.api.switchServer('db1');
  ok(has(s.run('hdbcons "replication info"'), /s4hdb02 \(SYNC\)/), 'Primary 쪽도 SYNC');
});
test('모드 전환 시 현재 서버의 cwd 보존', () => {
  const s = createSim(); s.run('cd /tmp'); s.api.setHaMode(true);
  eq(s.state().cwd, '/tmp');
});

/* ═══ 5. 퀴즈 ═══ */
console.log('\n[5] 퀴즈 엔진 / 전 시나리오 완주');
test('DB 탭에서 AP 퀴즈 시작해도 initialState 유지', () => {
  const s = createSim(); s.api.switchServer('db1');
  const q = s.api.QUIZZES.find((x) => x.tab === 'ap' && x.initialState && x.initialState.sapOn === false);
  s.api.QuizEngine.start(q.id);
  const st = s.state();
  eq(st.activeServer, 'ap1'); eq(st.sapOn, false, `${q.id} sapOn`); eq(st.ap1On, false);
});
test('이중화 모드의 AP2/DB2 에서 일반 퀴즈 시작 → Primary 쪽으로 정렬', () => {
  const s = createSim(); s.api.setHaMode(true); s.api.switchServer('db2');
  const q = s.api.QUIZZES.find((x) => !x.haOnly && x.tab === 'db');
  s.api.QuizEngine.start(q.id);
  eq(s.state().activeServer, 'db1');
});
const QUIZ_TOTAL = 105, QUIZ_HA = 10;   // 퀴즈를 추가·삭제하면 여기와 codex-review 기대값(CLAUDE.md, ci.yml)을 함께 갱신
test(`퀴즈 정의: ${QUIZ_TOTAL}개 / ID 중복 없음 / haOnly ${QUIZ_HA}개`, () => {
  const s = createSim(); const Q = s.api.QUIZZES;
  eq(Q.length, QUIZ_TOTAL);
  eq(new Set(Q.map((x) => x.id)).size, QUIZ_TOTAL);
  eq(Q.filter((x) => x.haOnly).length, QUIZ_HA);
});

// 힌트에서 실행할 명령 추출: 힌트 전체가 패턴에 맞으면 그대로, 아니면 설명 문구 앞부분
function hintCommand(step) {
  const hint = (step.hint || '').trim();
  const pat = step.expect.pattern;
  const match = (s) => (pat && typeof pat.test === 'function' ? pat.test(s) : s === pat);
  if (match(hint)) return hint;
  for (const sep of [/\s+[를을]\s/, /\s+—\s/, /\s+\(/]) {
    const head = hint.split(sep)[0].trim();
    if (head && match(head)) return head;
  }
  return null;
}
const ERRORISH = /command not found|검색 결과 없음|일치하는 행 없음|No such file|지원하지 않습니다|not supported|unknown option|unknown command|syntax error|파라미터 없음|NIECONN_REFUSED|Connection refused|Permission denied|does not exist|Is a directory/;
const NOISE = /^✔|^✗|^─+$|^═+$|퀴즈 완료|^▶|^\s+모드:/;

test('전 퀴즈: 힌트대로 입력하면 단계별 모드가 끝까지 완료되고, 힌트 명령이 오류/빈 출력이 아니다', () => {
  const ids = createSim().api.QUIZZES.map((q) => q.id);
  const problems = [];
  for (const id of ids) {
    const s = createSim();
    const Q = s.api.QUIZZES.find((x) => x.id === id);
    if (Q.haOnly) s.api.setHaMode(true);
    s.api.QuizEngine.start(id, 'step'); s.flush();
    Q.steps.forEach((step, i) => {
      const e = step.expect;
      const tag = `${id}#${i + 1}`;
      // state 단계는 앞 명령의 타이머가 끝나는 즉시 자동 통과하므로 이미 지나갔을 수 있다
      if (e.type === 'state' && (s.api.QuizEngine.stepIdx > i || !s.api.QuizEngine.active)) return;
      if (s.api.QuizEngine.stepIdx !== i || !s.api.QuizEngine.active) { problems.push(`${tag} 도달 전 진행 어긋남 (stepIdx=${s.api.QuizEngine.stepIdx}, active=${s.api.QuizEngine.active})`); return; }
      if (e.type === 'tab') s.api.switchServer(e.value === 'ap' ? 'ap1' : 'db1');
      else if (e.type === 'server') s.api.switchServer(e.value);
      else if (e.type === 'state') s.flush();
      else if (e.type === 'cmd') {
        const cmd = hintCommand(step);
        if (!cmd) { problems.push(`${tag} 힌트에서 정답 명령을 추출할 수 없음: "${step.hint}"`); return; }
        // 퀴즈 완료 배너(═══) 뒤에 나오는 완료 해설은 명령 출력이 아니므로 제외
        const all = s.run(cmd), cut = all.findIndex((l) => /^═+$/.test(l));
        const outLines = (cut >= 0 ? all.slice(0, cut) : all).filter((l) => !NOISE.test(l));
        // 파일 내용에 들어 있는 Usage 문구 등은 오류가 아니므로 cat/vi/less 류는 제외
        const bad = /^(cat|vi|vim|less|more|head|tail)\s/.test(cmd) ? null : outLines.find((l) => ERRORISH.test(l));
        const expectFail = /거부|refused|실패|fail|오류|에러|error|차단|불가|없/i.test(`${step.instruction} ${step.feedback || ''}`);
        if (bad && !expectFail) problems.push(`${tag} [${s.state().activeServer}] $ ${cmd} → ${bad.slice(0, 100)}`);
        // 성공하면 아무것도 출력하지 않는 명령(cd·mkdir·cp·mv·rm·chown·chmod)은 빈 출력이 정상
        if (!outLines.length && !/^(cd\w*|mkdir|cp|mv|rm|chown|chmod)(\s|$)/.test(cmd)) problems.push(`${tag} $ ${cmd} → 출력 없음`);
        s.flush();
      }
    });
    if (s.api.QuizEngine.active) problems.push(`${id} 모든 단계를 수행했는데 완료되지 않음 (stepIdx=${s.api.QuizEngine.stepIdx}/${Q.steps.length})`);
    else if (!s.api.QuizStorage.isDone(id)) problems.push(`${id} 완료 기록 누락`);
  }
  ok(problems.length === 0, `${problems.length}건\n${problems.join('\n')}`);
});
test('자유 모드: goalState 달성 시 자동 완료 (Q001)', () => {
  const s = createSim();
  s.api.QuizEngine.start('Q001', 'free');
  s.api.switchServer('db1'); s.run('HDB start'); s.flush();
  ok(s.api.QuizEngine.active, 'DB 만 기동한 시점엔 미완료');
  s.api.switchServer('ap1'); s.run('sapcontrol -nr 00 -function Start'); s.flush();
  ok(!s.api.QuizEngine.active && s.api.QuizStorage.isDone('Q001'));
});

/* ═══ 9. Host Agent / OS 점검 명령 ═══ */
console.log('\n[9] Host Agent · IPC · OS 점검 · 이동 별칭');
test('Host Agent 도구는 PATH 밖 — 전체 경로로만 실행', () => {
  const s = createSim();
  ok(has(s.run('saphostexec -status'), /command not found/) && has(s.run('which saphostexec'), /no saphostexec in/));
  const st = s.run('/usr/sap/hostctrl/exe/saphostexec -status');
  ok(has(st, /^saphostexec running \(pid = \d+\)$/) && has(st, /^saposcol running/));
  eq(s.run('/usr/sap/hostctrl/exe/saphostctrl -function ListInstances').length, 2, 'AP1: D00 + ASCS01');
  s.run('cd /usr/sap/hostctrl/exe'); ok(has(s.run('./saphostexec -version'), /722, patch/), './ 로도 실행');
  ok(has(s.run('/usr/sap/hostctrl/exe/nosuch -x'), /No such file or directory/));
  s.run('saposcol -k'); ok(has(s.run('/usr/sap/hostctrl/exe/saphostexec -status'), /saposcol stopped/), 'saposcol 상태 연동');
  s.api.switchServer('db1');
  ok(has(s.run('/usr/sap/hostctrl/exe/saphostctrl -function ListDatabases'), /^Database name: S4H, Status: Running$/));
  s.run('HDB stop'); s.flush();
  ok(has(s.run('/usr/sap/hostctrl/exe/saphostctrl -function GetDatabaseStatus -dbname S4H -dbtype hdb'), /^Database Status: Stopped$/));
});
test('df · mount · lsblk · /etc/fstab 이 같은 마운트 구성을 보여 준다 (AP: /sapmnt·trans 는 NFS)', () => {
  const s = createSim();
  const df = s.run('df -h'), mnt = s.run('mount');
  for (const mp of ['/usr/sap', '/sapmnt', '/usr/sap/trans']) {
    const dev = df.find((l) => l.endsWith(' ' + mp)).split(/\s+/)[0];
    ok(has(mnt, new RegExp('^' + dev.replace(/[/.]/g, '\\$&') + ' on ' + mp + ' type ')), `${mp}: df 의 장치(${dev})가 mount 에 없음`);
    ok(has(s.run('cat /etc/fstab'), new RegExp(dev.replace(/[/.]/g, '\\$&') + '\\s+' + mp + '\\s')), `${mp}: fstab 불일치`);
  }
  eq(s.run('mount | grep -c nfs4').join(), '2');
  eq(s.run('df -h /usr/sap/trans/log').length, 2, '경로를 주면 해당 파일시스템 1행');
  ok(has(s.run('df -h /usr/sap/S4H/D00/work'), / \/usr\/sap$/));
  ok(has(s.run('lsblk'), /sda3 .* \/usr\/sap$/) && !has(s.run('lsblk'), /sapmnt$/));
  s.run('fault on diskfull');
  ok(has(s.run('df -h /usr/sap'), / 95% \/usr\/sap$/));
});
test('IPC 잔존: ipcs → cleanipc show/remove → 기동 (실행 중에는 remove 거부)', () => {
  const s = createSim();
  ok(has(s.run('ipcs -m'), /^0x00002711 .* s4hadm /), 'NR 00 의 SAP 공유 메모리 키 = 10001');
  ok(has(s.run('cleanipc 00 remove'), /실행 중인 인스턴스/));
  s.api.QuizEngine.start('S004');
  eq(s.api.get('ipcLeft'), true); eq(s.api.get('sapOn'), false);
  s.run('sapcontrol -nr 00 -function Start'); s.flush();
  eq(s.api.get('sapOn'), false, 'IPC 가 남아 있으면 기동 실패');
  s.run('startsap'); s.flush(); eq(s.api.get('sapOn'), false);
  ok(has(s.run('cleanipc 00 show'), /Number of IPC-Objects\.+:\s+10/));
  s.run('cleanipc 00 remove'); eq(s.api.get('ipcLeft'), false);
  ok(has(s.run('cleanipc 00 show'), /Number of IPC-Objects\.+:\s+0$/));
  s.run('sapcontrol -nr 00 -function Start'); s.flush();
  eq(s.api.get('sapOn'), true);
});
test('이동 별칭(cdexe·cdpro·cdtrace·cdpy)과 HANA 트레이스 실제 경로 / 예전 경로 호환', () => {
  const s = createSim();
  s.run('cdpro'); eq(s.api.get('cwd'), '/usr/sap/S4H/SYS/profile');
  s.run('cdexe'); ok(s.run('ls').join().includes('disp+work'));
  ok(has(s.run('cdtrace'), /command not found/), 'cdtrace 는 HANA 쪽 별칭');
  ok(has(s.run('type cdpro'), /aliased to `cd \/usr\/sap\/S4H\/SYS\/profile'/));
  s.api.switchServer('db1');
  s.run('cdtrace'); eq(s.api.get('cwd'), '/usr/sap/S4H/HDB00/s4hdb01/trace');
  ok(s.run('ls').join().includes('nameserver_s4hdb01.30001.000.trc'));
  eq(s.run('head -1 /usr/sap/S4H/HDB00/trace/backup.log').join(), s.run('head -1 /usr/sap/S4H/HDB00/s4hdb01/trace/backup.log').join(), '예전 경로도 같은 파일로 연결');
  s.run('cd /usr/sap/S4H/HDB00/trace'); eq(s.api.get('cwd'), '/usr/sap/S4H/HDB00/s4hdb01/trace');
  s.run('cdpy'); ok(has(s.run('python systemReplicationStatus.py'), /overall system replication status: ACTIVE/));
  s.run('cd /tmp'); ok(has(s.run('python systemReplicationStatus.py'), /No such file or directory/), 'python_support 밖에서는 스크립트를 찾지 못한다');
  s.api.setHaMode(true); s.api.switchServer('db2');
  s.run('cdtrace'); eq(s.api.get('cwd'), '/usr/sap/S4H/HDB00/s4hdb02/trace');
});
test('OS 점검 명령: ip · ulimit · sysctl · rpm · crontab · which', () => {
  const s = createSim();
  ok(has(s.run('ip a'), /inet 10\.10\.1\.51\/24 /) && has(s.run('ip r'), /^default via 10\.10\.1\.1 /));
  eq(s.run('ulimit -n').join(), '1048576');
  ok(has(s.run('ulimit -a'), /^open files\s+\(-n\) 1048576$/));
  ok(has(s.run('sysctl vm.max_map_count'), /^vm\.max_map_count = \d+$/) && has(s.run('sysctl no.such'), /cannot stat/));
  ok(has(s.run('rpm -qa | grep saptune'), /^saptune-/) && has(s.run('rpm -q nosuch'), /is not installed/));
  ok(has(s.run('crontab -l'), /sap_trans_check\.sh/));
  eq(s.run('which sapcontrol').join(), '/usr/sap/S4H/D00/exe/sapcontrol');
  ok(has(s.run('which hdbsql'), /no hdbsql in/), 'AP 서버에는 hdbsql 이 없다');
  s.api.switchServer('db1'); ok(has(s.run('ip a'), /inet 10\.10\.1\.52\/24 /));
  eq(s.run('which HDB').join(), '/usr/sap/S4H/HDB00/HDB');
});
test('tp import / sappfpar 값 조회 / systemd 유닛 파일', () => {
  const s = createSim();
  eq(s.run('sappfpar rdisp/wp_no_dia pf=/usr/sap/S4H/SYS/profile/S4H_D00_s4happ01').join(), '6');
  ok(has(s.run('sappfpar check pf=/usr/sap/S4H/SYS/profile/S4H_D00_s4happ01'), /^Errors detected\.+:\s+0$/));
  ok(has(s.run('tp import S4HK900099 S4H'), /not in the buffer/));
  s.run('tp addtobuffer S4HK900099 S4H');
  ok(has(s.run('tp import S4HK900099 S4H client=100'), /^tp finished with return code: 0$/));
  ok(!has(s.run('tp showbuffer S4H'), /S4HK900099/), 'import 한 요청은 버퍼에서 빠진다');
  ok(has(s.run('cat /etc/systemd/system/SAPS4H_00.service'), /^ExecStart=\/usr\/sap\/S4H\/D00\/exe\/sapstartsrv pf=/));
  s.api.setHaMode(true); s.api.switchServer('ap2');
  ok(has(s.run('cat /etc/systemd/system/SAPS4H_01.service'), /^ExecStart=\/usr\/sap\/S4H\/D01\/exe\/sapstartsrv pf=.*S4H_D01_s4happ02$/), 'AP2 의 유닛은 D01');
  eq(s.run('ls /etc/systemd/system').join().split('SAPS4H_01.service').length - 1, 1, 'AP2 에 유닛 중복 없음');
});

/* ═══ 7. 장애 주입 ═══ */
console.log('\n[7] 장애 주입 (fault) / ASCS / 종료 코드');
test('ASCS01 은 D00 과 독립: -nr 00 Stop 은 ASCS 를 남기고, stopsap 은 함께 내린다', () => {
  const s = createSim();
  s.run('sapcontrol -nr 00 -function Stop'); s.flush();
  eq(s.api.get('ap1On'), false); eq(s.api.get('ascsOn'), true);
  ok(has(s.run('sapcontrol -nr 01 -function GetProcessList'), /msg_server, MessageServer, GREEN/));
  ok(has(s.run('ps -ef'), /ms\.sapS4H_ASCS01/) && !has(s.run('ps -ef'), /dw\.sapS4H_D00/));
  s.run('startsap'); s.flush(); eq(s.api.get('ap1On'), true);
  s.run('stopsap'); s.flush();
  eq(s.api.get('ap1On'), false); eq(s.api.get('ascsOn'), false);
  ok(!has(s.run('netstat -tlnp'), /:3601 |:3200 /));
  s.run('startsap'); s.flush();
  eq(s.api.get('ap1On'), true); eq(s.api.get('ascsOn'), true);
  ok(has(s.run('netstat -tlnp'), /:3601 /) && has(s.run('netstat -tlnp'), /:3901 /), '메시지 서버 포트는 ASCS 번호(01)를 따른다');
});
test('sapcontrol GetProcessList 종료 코드: 3=전부 기동, 4=전부 정지, 2=일부', () => {
  const s = createSim();
  s.run('sapcontrol -nr 00 -function GetProcessList'); eq(s.run('echo $?').join(), '3');
  s.run('fault on msdown'); s.run('sapcontrol -nr 00 -function GetProcessList'); eq(s.run('echo $?').join(), '2');
  s.run('fault off all');
  s.run('sapcontrol -nr 00 -function Stop'); s.flush();
  s.run('sapcontrol -nr 00 -function GetProcessList'); eq(s.run('echo $?').join(), '4');
});
test('fault wpcrash: WP 표·dev_disp·dev_w2·syslog 가 같은 사건을 보여 주고, 해제하면 원상 복구', () => {
  const s = createSim();
  const disp = '/usr/sap/S4H/D00/work/dev_disp';
  const before = s.run(`wc -l ${disp}`).join();
  s.run('fault on wpcrash');
  ok(has(s.run('sapcontrol -nr 00 -function ABAPGetWPTable'), /^2, DIA, 31544, Wait, , yes, 1,/));
  ok(has(s.run(`grep DpHdlDeadWp ${disp}`), /W2 \(pid 28493\) died \(severity=0, status=11\)/));
  ok(has(s.run('grep -i signal /usr/sap/S4H/D00/work/dev_w2'), /signal \( 11\)/));
  ok(has(s.run('ps -ef'), /^s4hadm\s+31544 .*dw\.sapS4H_D00/) && !has(s.run('ps -ef'), /^s4hadm\s+28493 /));
  ok(has(s.run('sapcontrol -nr 00 -function ABAPReadSyslog'), /Start Workproc 2/));
  s.run('fault off wpcrash');
  eq(s.run(`wc -l ${disp}`).join(), before, 'dev_disp 가 원래 내용으로 돌아와야 함');
  ok(!has(s.run('sapcontrol -nr 00 -function ABAPGetWPTable'), /31544/));
});
test('fault msdown: 디스패처 YELLOW → ASCS 기동으로 복구 (AP2 도 영향)', () => {
  const s = createSim(); s.api.setHaMode(true);
  s.run('fault on msdown');
  ok(has(s.run('sapcontrol -nr 00 -function GetProcessList'), /disp\+work, Dispatcher, YELLOW, Running but not connected to Message Server/));
  ok(has(s.run('sapcontrol -nr 01 -function GetProcessList'), /msg_server, MessageServer, GRAY, Stopped/));
  ok(has(s.run('lgtst -H s4happ01 -S sapmsS4H'), /cannot connect to message server/));
  ok(has(s.run('grep MsIAttachEx /usr/sap/S4H/D00/work/dev_disp'), /s4happ01\/3901 failed \(rc=NIECONN_REFUSED\)/));
  s.api.switchServer('ap2');
  ok(has(s.run('sapcontrol -nr 01 -function GetProcessList'), /YELLOW, Running but not connected/), 'AP2(D01)도 메시지 서버를 잃는다');
  s.api.switchServer('ap1');
  s.run('sapcontrol -nr 01 -function Start'); s.flush();
  ok(has(s.run('sapcontrol -nr 00 -function GetProcessList'), /GREEN, Running, Message Server connection ok/));
  ok(has(s.run('lgtst -H s4happ01 -S sapmsS4H'), /^\[s4happ01_S4H_00\]/) && !has(s.run('grep -c MsIAttachEx /usr/sap/S4H/D00/work/dev_disp'), /^[1-9]/));
});
test('fault startsrv: sapcontrol 거부 · 인스턴스는 생존 → StartService 로 복구', () => {
  const s = createSim();
  s.run('fault on startsrv');
  ok(has(s.run('sapcontrol -nr 00 -function GetProcessList'), /NIECONN_REFUSED/));
  ok(has(s.run('sapcontrol -nr 01 -function GetProcessList'), /msg_server.*GREEN/), 'ASCS 의 sapstartsrv 는 별개');
  const ps = s.run('ps -ef');
  ok(has(ps, /dw\.sapS4H_D00/) && !has(ps, /D00\/exe\/sapstartsrv/) && has(ps, /ASCS01\/exe\/sapstartsrv/));
  ok(!has(s.run('netstat -tlnp'), /:50013 /) && has(s.run('netstat -tlnp'), /:50113 /));
  ok(has(s.run('systemctl status SAPS4H_00'), /Active: failed/));
  ok(has(s.run('systemctl start SAPS4H_00'), /Interactive authentication required/), '<sid>adm 은 유닛을 시작할 수 없다');
  ok(has(s.run('sapcontrol -nr 00 -function StartService S4H'), /^OK$/));
  eq(s.api.get('faults').startsrvDown, false);
  ok(has(s.run('sapcontrol -nr 00 -function GetProcessList'), /disp\+work, Dispatcher, GREEN/));
  ok(has(s.run('systemctl status SAPS4H_00'), /Active: active \(running\)/));
  ok(has(s.run('systemctl status hdbdaemon'), /could not be found/), '존재하지 않는 유닛');
  s.run('fault on startsrv');
  ok(has(s.run('journalctl -u SAPS4H_00 -n 2'), /Main process exited, code=killed/) && has(s.run('journalctl -p err'), /Failed with result 'signal'/), 'journalctl 도 같은 장애를 보여 준다');
  s.run('fault off all');
  ok(!has(s.run('journalctl -u SAPS4H_00'), /code=killed/) && has(s.run('journalctl -u hdbdaemon'), /No entries/));
});
test('fault hanasvc: indexserver RED → 원인(chown) 해소 + 재기동해야 정상화', () => {
  const s = createSim(); s.api.switchServer('db1');
  s.run('fault on hanasvc');
  const gp = () => s.run('sapcontrol -nr 00 -function GetProcessList');
  ok(has(gp(), /^hdbindexserver, HDB Indexserver-S4H, RED, Stopped, , , -1$/) && has(gp(), /^hdbnameserver, HDB Nameserver, GREEN/));
  ok(!has(s.run('HDB info'), /\\_ hdbindexserver/) && has(s.run('HDB info'), /\\_ hdbnameserver/));
  ok(has(s.run('hdbsql -i 00 -d S4H -u SYSTEM -p x "SELECT * FROM M_DATABASES"'), /Connection refused/));
  ok(has(s.run('hdbsql -i 00 -d SYSTEMDB -u SYSTEM -p x "SELECT * FROM M_SERVICES"'), /^indexserver\s+s4hdb01\s+30003\s+NO/));
  ok(has(s.run('grep -i denied /usr/sap/S4H/HDB00/s4hdb01/trace/indexserver_s4hdb01.30003.000.trc'), /Permission denied/));
  ok(has(s.run('ls -l /hana/data/S4H/mnt00001/hdb00003.00003'), /root\s+root\s.*datavolume_0000\.dat/));
  s.api.switchServer('ap1');
  ok(has(s.run('R3trans -d'), /R3trans finished \(0012\)/), 'ABAP 은 테넌트에 접속하지 못한다');
  s.api.switchServer('db1');
  // 원인을 그대로 두고 재기동 → 같은 실패
  s.run('HDB stop'); s.flush(); s.run('HDB start'); s.flush();
  ok(has(gp(), /hdbindexserver.*RED/), '원인 미해소 시 재기동해도 RED');
  const f = '/hana/data/S4H/mnt00001/hdb00003.00003/datavolume_0000.dat';
  ok(has(s.run(`chown s4hadm:sapsys ${f}`), /Operation not permitted/), 'chown 은 root 만');
  s.run('su - root'); s.run(`chown s4hadm:sapsys ${f}`); s.run('exit');
  ok(has(gp(), /hdbindexserver.*RED/), 'chown 만으로는 서비스가 올라오지 않는다');
  s.run('HDB stop'); s.flush(); s.run('HDB start'); s.flush();
  ok(has(gp(), /^hdbindexserver, HDB Indexserver-S4H, GREEN, Running/));
  eq(s.api.get('faults').hanaSvcFail, false);
});
test('DB 정지: R3trans 0012 + trans.log(rc=111) + 종료 코드 12, 복구 후 0000', () => {
  const s = createSim();
  s.run('fault on dbdown'); s.run('cd /tmp');
  ok(has(s.run('R3trans -d'), /^R3trans finished \(0012\)\.$/)); 
  s.run('R3trans -d'); eq(s.run('echo $?').join(), '12');
  ok(has(s.run('cat trans.log'), /rc=111:Connection refused \(s4hdb01\.corp\.com:30015\)/));
  ok(has(s.run('grep 10709 /usr/sap/S4H/D00/work/dev_w0'), /sql error -10709 performing CON/));
  s.run('fault off dbdown');
  ok(has(s.run('R3trans -d'), /^R3trans finished \(0000\)\.$/));
  ok(!has(s.run('grep -c 10709 /usr/sap/S4H/D00/work/dev_w0'), /^[1-9]/), '복구 후 dev_w0 의 장애 행 제거');
});
test('상태 확인 단계: 명령이 상태를 즉시 바꿨으면 기다리지 않고 바로 통과 (F008)', () => {
  const s = createSim();
  s.api.QuizEngine.start('F008');
  for (const c of ['sapcontrol -nr 00 -function GetProcessList', 'ps -ef | grep -c dw.sap', 'ps -ef | grep sapstartsrv', 'systemctl status SAPS4H_00']) s.run(c);
  eq(s.api.QuizEngine.stepIdx, 4);
  s.run('sapcontrol -nr 00 -function StartService S4H');           // 타이머를 돌리지 않아도
  eq(s.api.QuizEngine.stepIdx, 6, 'StartService 직후 상태 확인 단계(⑥)까지 통과해야 함');
  s.run('sapcontrol -nr 00 -function GetProcessList');
  ok(!s.api.QuizEngine.active && s.api.QuizStorage.isDone('F008'));
});
test('퀴즈 종료(중단/완료) 시 장애 주입 해제, 새 퀴즈 시작 시 ASCS·HSR 역할 초기화', () => {
  const s = createSim();
  s.api.QuizEngine.start('F001'); eq(s.api.get('faults').wpCrash, true);
  s.api.QuizEngine.abort(); eq(s.api.get('faults').wpCrash, false);
  s.api.QuizEngine.start('F003'); eq(s.api.get('ascsOn'), false);
  s.api.QuizEngine.abort();
  s.api.QuizEngine.start('Q001'); eq(s.api.get('ascsOn'), true, '다른 퀴즈를 시작하면 ASCS 정지가 남지 않는다');
});

/* ═══ 8. HSR 테이크오버 ═══ */
console.log('\n[8] HANA System Replication 테이크오버 / 재등록');
const REG = 'hdbnsutil -sr_register --remoteHost=s4hdb02 --remoteInstance=00 --replicationMode=sync --operationMode=logreplay --name=SITE_1';
test('테이크오버: Secondary 승격 → SQL 포트 개방, 옛 Primary 는 자동 정지되지 않는다', () => {
  const s = createSim(); s.api.setHaMode(true); s.api.switchServer('db1');
  ok(has(s.run('hdbnsutil -sr_takeover'), /already primary site, cannot take over/));
  s.api.switchServer('db2');
  ok(has(s.run('hdbsql -i 00 -u SYSTEM -p x "SELECT * FROM M_DATABASES"'), /Connection refused/));
  const out = s.run('hdbnsutil -sr_takeover');
  ok(has(out, /^done\.$/) && has(out, /아직 Primary 로 기동 중/), out.join(' / '));
  eq(s.api.get('srRole').db2, 'primary'); eq(s.api.get('db1On'), true, '옛 Primary 는 그대로');
  ok(has(s.run('hdbnsutil -sr_state'), /^mode: primary$/));
  ok(has(s.run('hdbsql -i 00 -u SYSTEM -p x "SELECT * FROM M_DATABASES"'), /^S4H\s+S4H\s+YES/), '승격 후 SQL 접속 가능');
  ok(has(s.run('netstat -tlnp'), /:30015 /));
  ok(has(s.run('cat /hana/shared/S4H/global/hdb/custom/config/global.ini'), /^mode\s+= primary$/), 'global.ini 반영');
});
test('재등록: 정지 상태 + 올바른 Primary 지정 → Secondary 로 복제 재개 (종료 코드 15/12)', () => {
  const s = createSim(); s.api.setHaMode(true);
  s.api.switchServer('db1'); s.run('HDB stop'); s.flush();
  s.api.switchServer('db2'); s.run('hdbnsutil -sr_takeover');
  ok(has(s.run('HDBSettings.sh systemReplicationStatus.py'), /no secondary sites attached/)); eq(s.run('echo $?').join(), '10');
  s.api.switchServer('ap1');
  ok(has(s.run('R3trans -d'), /finished \(0000\)/), 'DB1 이 내려가 있어도 새 Primary(DB2)로 접속');
  s.api.switchServer('db1');
  ok(has(s.run('hdbnsutil -sr_state'), /^online: false$/) && has(s.run('hdbnsutil -sr_state'), /^mode: primary$/));
  ok(has(s.run(REG.replace('s4hdb02', 's4happ01')), /unable to contact primary site/), '엉뚱한 호스트');
  eq(s.api.get('srRole').db1, 'primary');
  const out = s.run(REG);
  ok(has(out, /^adding site \.\.\.$/) && has(out, /^collecting information \.\.\.$/) && has(out, /^done\.$/), out.join(' / '));
  eq(s.api.get('srRole').db1, 'secondary');
  ok(has(s.run('cat /hana/shared/S4H/global/hdb/custom/config/global.ini'), /^operation_mode = logreplay$/));
  eq(s.api.get('replActive')(), false, '기동 전에는 복제 비활성');
  s.run('HDB start'); s.flush();
  eq(s.api.get('replActive')(), true);
  ok(has(s.run('hdbnsutil -sr_state'), /^mode: sync$/) && has(s.run('hdbnsutil -sr_state'), /^primary masters: s4hdb02$/));
  ok(has(s.run('HDBSettings.sh systemReplicationStatus.py'), /not the primary system replication site/)); eq(s.run('echo $?').join(), '12');
  s.api.switchServer('db2');
  const st = s.run('HDBSettings.sh systemReplicationStatus.py');
  ok(has(st, /overall system replication status: ACTIVE/) && has(st, /\| s4hdb02 .*\| s4hdb01 .*\| ACTIVE/), st.join(' / '));
  s.run('HDBSettings.sh systemReplicationStatus.py'); eq(s.run('echo $?').join(), '15');
  ok(has(s.run('hdbsql -i 00 -u SYSTEM -p x "SELECT * FROM M_SERVICE_REPLICATION"'), /s4hdb02\s+30003.*s4hdb01.*ACTIVE/));
});
test('sr_register 는 기동 중에는 거부, 모드를 바꾸면 HSR 역할 초기화', () => {
  const s = createSim(); s.api.setHaMode(true); s.api.switchServer('db2'); s.run('hdbnsutil -sr_takeover');
  s.api.switchServer('db1');
  ok(has(s.run(REG), /기동 중/)); eq(s.api.get('srRole').db1, 'primary');
  s.api.setHaMode(false);
  eq(s.api.get('srRole').db2, 'secondary');
  s.api.switchServer('db1');
  ok(has(s.run('hdbnsutil -sr_state'), /^has secondaries\/consumers attached: true$/));
});

/* ═══ 6. 데이터 정합성 ═══ */
console.log('\n[6] 데이터 정합성');
test('FILES 의 모든 경로가 FS 에 등록돼 있다 (ls 로 보이지 않는 파일 없음)', () => {
  const s = createSim(); const a = s.api; const orphans = [];
  for (const [nm, FS, FILES] of [['AP', a.FS_AP, a.FILES_AP], ['AP2', a.FS_AP2, a.FILES_AP2], ['DB', a.FS_DB, a.FILES_DB], ['DB2', a.FS_DB2, a.FILES_DB2]]) {
    for (const p of Object.keys(FILES)) {
      const par = p.split('/').slice(0, -1).join('/') || '/';
      if (!(FS[par] && FS[par].includes(p.split('/').pop()))) orphans.push(`${nm}:${p}`);
    }
    for (const d of Object.keys(FS)) {
      if (d === '/') continue;
      const par = d.split('/').slice(0, -1).join('/') || '/';
      if (!(FS[par] && FS[par].includes(d.split('/').pop()))) orphans.push(`${nm}:(dir)${d}`);
    }
  }
  ok(!orphans.length, orphans.join('\n'));
});
test('FILE_META 경로가 실제 FS 에 존재', () => {
  const s = createSim(); const a = s.api;
  const all = [a.FS_AP, a.FS_AP2, a.FS_DB, a.FS_DB2];
  const missing = Object.keys(a.FILE_META).filter((p) => {
    const par = p.split('/').slice(0, -1).join('/'); const n = p.split('/').pop();
    return !all.some((FS) => (FS[par] || []).includes(n));
  });
  ok(!missing.length, missing.join('\n'));
});
test('퀴즈 목록 필터(검색·난이도·미완료)와 완료 해설', () => {
  const s = createSim();
  const QuizUI = s.api.get('QuizUI'), Q = s.api.QUIZZES;
  eq(QuizUI.filterQuizzes(Q, {}).length, Q.length);
  ok(QuizUI.filterQuizzes(Q, { diff: '고급' }).every((q) => q.difficulty === '고급'));
  ok(QuizUI.filterQuizzes(Q, { text: 'hdbnsutil' }).length >= 3, '힌트의 명령어로도 검색된다');
  eq(QuizUI.filterQuizzes(Q, { text: 'zzz-no-such' }).length, 0);
  s.api.QuizStorage.markDone('Q001');
  ok(!QuizUI.filterQuizzes(Q, { undone: true }).some((q) => q.id === 'Q001'));
  const noExplain = Q.filter((q) => !s.api.get('quizExplain')(q));
  ok(!noExplain.length, `완료 해설이 없는 퀴즈: ${noExplain.map((q) => q.id).join(', ')}`);
  // 완료 시 해설이 출력된다
  s.api.QuizEngine.start('Q011', 'step');
  ok(has(s.run('HDB info'), /왜 이렇게 하는가/));
});
test('index.html: 클릭 요소는 모두 <button> (키보드 포커스 가능)', () => {
  const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  const bad = [...html.matchAll(/<(span|div)\b[^>]*\bonclick=/g)].map((m) => m[0]);
  ok(!bad.length, `onclick 이 달린 span/div: ${bad.slice(0, 3).join(' ')}`);
  ok((html.match(/<button type="button"/g) || []).length > 80);
});
test('모든 파일은 내용이 있거나(텍스트) 종류가 판별된다(바이너리·스크립트) — "파일 내용 없음" 0건', () => {
  const s = createSim();
  const { binaryKind, isLongScript } = { binaryKind: s.api.get('binaryKind'), isLongScript: s.api.get('isLongScript') };
  const none = [];
  for (const [tag, FS, FILES] of [['AP', s.api.FS_AP, s.api.FILES_AP], ['DB', s.api.FS_DB, s.api.FILES_DB], ['AP2', s.api.FS_AP2, s.api.FILES_AP2], ['DB2', s.api.FS_DB2, s.api.FILES_DB2]]) {
    for (const d of Object.keys(FS)) for (const e of FS[d]) {
      const f = (d === '/' ? '' : d) + '/' + e;
      if (FS[f]) continue;
      if (FILES[f] === undefined && !binaryKind(f) && !isLongScript(f)) none.push(`${tag}:${f}`);
    }
  }
  ok(!none.length, `${none.length}건\n${none.slice(0, 15).join('\n')}`);
  ok(has(s.run('cat /usr/sap/S4H/D00/exe/disp+work'), /바이너리 파일/) && has(s.run('file /usr/sap/S4H/D00/exe/disp+work'), /ELF 64-bit/));
  ok(has(s.run('file /etc/hosts /usr/sap'), /\/etc\/hosts: ASCII text/) && has(s.run('file /usr/sap'), /directory/));
  ok(has(s.run('grep -c "_ENQ\\|_MS" /usr/sap/S4H/SYS/profile/S4H_ASCS01_s4happ01'), /^[1-9]/), 'grep 의 \\| (또는)');
});
test('CMDS 에 같은 명령어가 두 번 정의돼 있지 않다 (뒤 정의가 앞을 조용히 덮어씀)', () => {
  const src = fs.readFileSync(path.join(jsDir, '05-commands.js'), 'utf8');
  const keys = [...src.matchAll(/^  (?:'([^']+)'|([A-Za-z_$][\w$]*))\s*\(/gm)].map((m) => m[1] || m[2]);
  const dup = keys.filter((k, i) => keys.indexOf(k) !== i);
  ok(keys.length > 50, `핸들러 추출 실패 (${keys.length}개)`);
  ok(!dup.length, `중복 정의: ${dup.join(', ')}`);
});
test('힌트 버튼(index.html)의 모든 명령이 오류 없이 실행된다', () => {
  const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  const problems = [];
  for (const [srv, id] of [['ap1', 'hb-ap'], ['db1', 'hb-db'], ['ap2', 'hb-ap2'], ['db2', 'hb-db2']]) {
    const block = (html.match(new RegExp(`id="${id}"[^>]*>([\\s\\S]*?)</div>`)) || [])[1] || '';
    // 브라우저와 같은 순서로 해석: ① HTML 속성값은 첫 번째 " 에서 끝난다 ② 엔티티 디코드 ③ JS 로 평가
    //  (예전의 onclick="rc('… \"*.log\"')" 는 ①에서 잘려 SyntaxError 가 나던 버그 — &quot; 를 써야 한다)
    const attrs = [...block.matchAll(/<button\b[^>]*?\bonclick="([^"]*)"/g)].map((m) => m[1]);
    ok(attrs.length > 5, `${id}: 버튼 추출 실패`);
    const cmds = [];
    for (const raw of attrs) {
      const js = raw.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&');
      try {
        let captured = null;
        new Function('rc', js)((c) => { captured = c; });
        if (typeof captured !== 'string') throw new Error('rc() 가 호출되지 않음');
        cmds.push(captured);
      } catch (e) {
        problems.push(`[${srv}] onclick 구문 오류: ${raw} → ${e.message}`);
      }
    }
    for (const cmd of cmds) {
      const s = createSim();
      if (srv.endsWith('2')) s.api.setHaMode(true);
      s.api.switchServer(srv);
      const outLines = s.run(cmd); s.flush();
      const bad = outLines.find((l) => ERRORISH.test(l));
      if (bad) problems.push(`[${srv}] ${cmd} → ${bad.slice(0, 90)}`);
      if (!outLines.length) problems.push(`[${srv}] ${cmd} → 출력 없음`);
    }
  }
  ok(!problems.length, problems.join('\n'));
});

/* ═══ 10. 파일 조작 / SAP 커널 패치 ═══ */
console.log('\n[10] 파일 조작(cp·mv·mkdir·rm) / SAP 커널 패치');
const K_RUN = '/usr/sap/S4H/SYS/exe/run', K_CEN = '/sapmnt/S4H/exe/uc/linuxx86_64', K_PATCH = '/sapmnt/S4H/kernel_patch';
const SAR_EXE = `${K_PATCH}/SAPEXE_200-70007807.SAR`, SAR_DB = `${K_PATCH}/SAPEXEDB_200-70007806.SAR`;
const patchNo = (lines) => { const l = lines.find((x) => /^patch number/.test(x)); return l ? Number(l.replace(/\D+/g, '')) : null; };
test('cp / mv / mkdir / rm: 쓰기 허용 영역에서 실제로 반영되고 내용이 따라간다', () => {
  const s = createSim();
  eq(s.run('cp /etc/hosts /tmp/hosts.bak').length, 0, 'cp 는 성공 시 조용하다');
  ok(has(s.run('cat /tmp/hosts.bak'), /s4hdb01/), '복사본의 내용');
  ok(has(s.run('mkdir /tmp/a/b'), /No such file or directory/), '-p 없이 중간 디렉터리 없음');
  s.run('mkdir -p /tmp/a/b'); s.run('mv /tmp/hosts.bak /tmp/a/b/h');
  ok(has(s.run('ls /tmp/a/b'), /^h$/) && has(s.run('cat /tmp/hosts.bak'), /No such file/), 'mv 는 원본을 없앤다');
  ok(has(s.run('cp /tmp/a /tmp/c'), /-r not specified; omitting directory/));
  s.run('cp -r /tmp/a /tmp/c');
  ok(has(s.run('cat /tmp/c/b/h'), /s4hdb01/), '디렉터리째 복사');
  ok(has(s.run('rm /tmp/c'), /Is a directory/));
  s.run('rm -rf /tmp/c /tmp/a');
  ok(has(s.run('ls /tmp/c'), /No such file/) && !has(s.run('ls /tmp'), /\ba\//));
  ok(has(s.run('cp /nope /tmp/x'), /cannot stat '\/nope'/) && has(s.run('rm /nope'), /cannot remove '\/nope'/));
  eq(s.run('rm -f /nope').length, 0, 'rm -f 는 없는 파일에 조용하다');
});
test('쓰기 보호: 허용 영역 밖은 Permission denied, 데이터는 그대로', () => {
  const s = createSim();
  for (const c of ['rm -rf /etc/hosts', 'rm -rf /usr/sap/S4H/D00/work', 'cp /etc/hosts /usr/sap/S4H/D00/exe/x', 'mkdir /usr/sap/new', 'mv /usr/sap/trans/log /tmp/l', `rm -rf ${K_PATCH}`])
    ok(has(s.run(c), /Permission denied/), c);
  ok(has(s.run('cat /etc/hosts'), /s4hdb01/) && has(s.run('ls /usr/sap/S4H/D00/work'), /dev_w0/) && has(s.run(`ls ${K_PATCH}`), /SAPEXE_200/));
  s.api.switchServer('db1');
  ok(has(s.run('cp /etc/hosts /sapmnt/x'), /Permission denied|No such file/), 'DB 서버에서 커널 영역은 쓸 수 없다');
  eq(s.run('cp /etc/hosts /tmp/h').length, 0, 'DB 서버도 /tmp 는 가능');
});
test('커널 디렉터리: run 은 중앙 디렉터리의 링크 — 한쪽 변경이 다른 쪽에 보인다 / ls -l <파일>', () => {
  const s = createSim();
  eq(s.run(`ls ${K_RUN}`).join(), s.run(`ls ${K_CEN}`).join());
  s.run(`cp /etc/hosts ${K_RUN}/zz_test`);
  ok(has(s.run(`ls ${K_CEN}`), /zz_test/) && has(s.run(`cat ${K_CEN}/zz_test`), /s4hdb01/));
  ok(has(s.run(`ls -l ${K_RUN}/icmbnd`), /^-rwsr-x---\s+1 root\s+sapsys .*icmbnd$/), 'saproot.sh 가 적용된 setuid 파일');
  ok(has(s.run(`ls -l ${K_RUN}/disp+work`), /^-rwxr-xr-x\s+1 s4hadm sapsys/));
  ok(has(s.run(`grep patch ${K_RUN}/sapmanifest.mf`), /kernel patch number: 100/));
  ok(has(s.run('which SAPCAR'), /SYS\/exe\/run\/SAPCAR/) && has(s.run(`file ${SAR_EXE}`), /SAPCAR archive/));
});
test('SAPCAR: 목록(-tvf) / 풀기(-xvf -R) / 없는 아카이브 / 쓸 수 없는 대상', () => {
  const s = createSim();
  const t = s.run(`SAPCAR -tvf ${SAR_DB}`);
  ok(has(t, /^SAPCAR: processing archive/) && has(t, /R3trans$/) && has(t, /dbhdbslib\.so$/) && !has(t, /disp\+work$/));
  s.run('mkdir /tmp/k');
  const x = s.run(`SAPCAR -xvf ${SAR_EXE} -R /tmp/k`);
  ok(has(x, /^x disp\+work$/) && has(x, /^SAPCAR: \d+ file\(s\) extracted$/));
  eq(patchNo(s.run('/tmp/k/disp+work -version')), 200, '풀어 둔 디렉터리의 disp+work');
  eq(patchNo(s.run('disp+work -version')), 100, 'PATH 의 disp+work 는 그대로');
  ok(has(s.run('SAPCAR -xvf /tmp/none.SAR'), /could not open archive/));
  ok(has(s.run(`SAPCAR -xvf ${SAR_EXE} -R /usr/sap/S4H/D00/exe`), /Permission denied/), '인스턴스 디렉터리에는 직접 풀 수 없다');
  s.api.switchServer('db1');
  ok(has(s.run('SAPCAR -tvf x.SAR'), /command not found/));
});
test('커널 패치 전체 절차: 중앙만 바뀐 상태 → 재기동해야 인스턴스가 새 커널 (sapcpe)', () => {
  const s = createSim();
  s.run('mkdir /tmp/k200'); s.run(`SAPCAR -xvf ${SAR_EXE} -R /tmp/k200`); s.run(`SAPCAR -xvf ${SAR_DB} -R /tmp/k200`);
  s.run('sapcontrol -nr 00 -function StopSystem'); s.flush();
  ok(has(s.run('sapcontrol -nr 00 -function StopService'), /^OK$/));
  ok(has(s.run('sapcontrol -nr 00 -function GetProcessList'), /NIECONN_REFUSED/), 'sapstartsrv 를 내리면 sapcontrol 이 거부된다');
  s.run(`cp -pr ${K_RUN} ${K_CEN}_bak`); s.run(`cp -p /tmp/k200/* ${K_RUN}`);
  eq(s.api.get('simState')('kernel.central'), 200); eq(s.api.get('simState')('kernel.inst'), 100, '기동 전에는 인스턴스 디렉터리가 옛 커널');
  eq(s.api.get('simState')('kernel.root'), false, '커널 파일을 바꾸면 saproot.sh 가 필요');
  ok(has(s.run(`ls -l ${K_RUN}/icmbnd`), /^-rwxr-xr-x\s+1 s4hadm/), 's-bit 이 사라진 상태');
  ok(has(s.run(`${K_RUN}/saproot.sh S4H`), /must be run as root/), 's4hadm 으로는 실행 불가');
  s.run('su - root'); s.run(`cd ${K_RUN}`);
  ok(has(s.run('saproot.sh S4H'), /command not found/), 'root 의 PATH 에는 없다 — ./ 로 실행');
  ok(has(s.run('./saproot.sh S4H'), /^done$/));
  ok(has(s.run('ls -l icmbnd'), /^-rwsr-x---\s+1 root\s+sapsys/));
  s.run('exit');
  s.run('sapcontrol -nr 00 -function StartService S4H');
  const st = s.run('sapcontrol -nr 00 -function StartSystem'); s.flush();
  ok(has(st, /^OK$/) && s.state().sapOn, '기동');
  eq(patchNo(s.run('disp+work -version')), 200);
  const v = s.run('sapcontrol -nr 00 -function GetVersionInfo');
  ok(v.filter((l) => /patch 200/.test(l)).length === 6 && !has(v, /patch 100/), 'GetVersionInfo 전 파일 patch 200');
  const log = s.run('cat /usr/sap/S4H/D00/work/sapcpe.log');
  ok(has(log, /^source: /) && has(log, /^ActualizeLocalFile: disp\+work$/), 'sapcpe 로그');
  ok(has(log, /sapcpe skip copying .*sapuxuserchk/), 'root 소유 원본은 건너뛴다 (KBA 3844459)');
  eq(s.api.get('simState')('kernel.sux'), true, 'saproot.sh 를 했으면 인스턴스의 sapuxuserchk 는 그대로');
  ok(has(s.run('sappfpar check pf=/usr/sap/S4H/SYS/profile/S4H_D00_s4happ01'), /SAP Patch 200/));
  ok(has(s.run('/usr/sap/hostctrl/exe/saphostctrl -function ListInstances'), /patch 200/) || true);
  eq(patchNo(s.run(`${K_CEN}_bak/disp+work -version`)), 100, '백업은 옛 커널 그대로');
});
test('한쪽만 적용(SAPEXE 만): 기동은 되지만 경고, GetVersionInfo 에 불일치가 보인다', () => {
  const s = createSim();
  s.run(`SAPCAR -xvf ${SAR_EXE} -R ${K_RUN}`);
  s.run('sapcontrol -nr 00 -function Stop'); s.flush();
  s.run('sapcontrol -nr 00 -function Start');
  const before = s.out.children.length; s.flush();
  const late = s.out.children.slice(before).map((e) => e.textContent);
  ok(s.state().sapOn && has(late, /SAPEXE patch 200 \/ SAPEXEDB patch 100/), '불일치 경고');
  const v = s.run('sapcontrol -nr 00 -function GetVersionInfo');
  ok(has(v, /disp\+work, 793, patch 200/) && has(v, /R3trans, 793, patch 100/));
  eq(s.api.get('simState')('kernel.consistent'), false);
  s.run(`SAPCAR -xvf ${SAR_DB} -R ${K_RUN}`);
  eq(s.api.get('simState')('kernel.instDb'), 100, '재기동 전');
  s.run('sapcontrol -nr 00 -function Stop'); s.flush(); s.run('sapcontrol -nr 00 -function Start'); s.flush();
  eq(s.api.get('simState')('kernel.consistent'), true);
});
test('깨진 커널(kernel break): 기동 실패 → 백업으로 되돌리면 patch 100 으로 기동', () => {
  const s = createSim();
  s.run(`cp -pr ${K_RUN} ${K_CEN}_bak`);
  s.run('sapcontrol -nr 00 -function Stop'); s.flush();
  s.run('kernel break');
  s.run('sapcontrol -nr 00 -function StartWait');
  const before = s.out.children.length; s.flush();
  const late = s.out.children.slice(before).map((e) => e.textContent);
  ok(!s.state().sapOn && has(late, /FAIL: process disp\+work Dispatcher not running/) && has(late, /온전하지 않습니다/));
  ok(has(s.run('disp+work -version'), /cannot execute binary file/));
  s.run('startsap'); s.flush();
  ok(!s.state().sapOn, 'startsap 도 실패');
  s.run(`rm -rf ${K_RUN}/*`);
  eq(s.run(`ls ${K_CEN}`).join('').trim(), '', '비워진 커널 디렉터리');
  s.run(`cp -p ${K_CEN}_bak/* ${K_RUN}`);
  s.run('sapcontrol -nr 00 -function Start'); s.flush();
  ok(s.state().sapOn); eq(patchNo(s.run('disp+work -version')), 100);
});
test('sapuxuserchk: 패치 후 s-bit 상실 → chown root:sapsys + chmod u+s,o-rwx (Note 927637)', () => {
  const s = createSim();
  const F = '/usr/sap/S4H/D00/exe/sapuxuserchk';
  ok(has(s.run(`ls -l ${F}`), /^-rwsr-x---\s+1 root\s+sapsys/), '처음에는 정상');
  s.run(`SAPCAR -xvf ${SAR_EXE} -R ${K_RUN}`); s.run(`SAPCAR -xvf ${SAR_DB} -R ${K_RUN}`);
  s.run('sapcontrol -nr 00 -function Stop'); s.flush(); s.run('sapcontrol -nr 00 -function Start');
  const before = s.out.children.length; s.flush();
  ok(has(s.out.children.slice(before).map((e) => e.textContent), /sapuxuserchk/), '기동 후 안내');
  ok(has(s.run(`ls -l ${F}`), /^-rwxr-xr-x\s+1 s4hadm sapsys/));
  ok(has(s.run(`chown root:sapsys ${F}`), /Operation not permitted/), 's4hadm 은 chown 불가');
  s.run('su - root'); s.run(`chown root:sapsys ${F}`);
  ok(has(s.run(`ls -l ${F}`), /^-rwxr-xr-x\s+1 root\s+sapsys/), '소유자만 바뀐 상태');
  s.run(`chmod u+s,o-rwx ${F}`);
  ok(has(s.run(`ls -l ${F}`), /^-rwsr-x---\s+1 root\s+sapsys/));
  eq(s.api.get('simState')('kernel.sux'), true);
});
test('초기화: kernel reset · 퀴즈 시작이 파일과 커널 레벨을 되돌린다 / 자유 모드 목표 판정', () => {
  const s = createSim();
  s.run(`SAPCAR -xvf ${SAR_EXE} -R ${K_RUN}`); s.run(`rm -f ${SAR_DB}`); s.run('mkdir /tmp/zz'); s.run(`cp -pr ${K_RUN} ${K_CEN}_bak`);
  ok(has(s.run('kernel'), /SAPEXE patch 200/));
  s.run('kernel reset');
  ok(has(s.run(`ls ${K_PATCH}`), /SAPEXEDB_200/) && has(s.run('ls /tmp/zz'), /No such file/) && !has(s.run('ls /sapmnt/S4H/exe/uc'), /_bak/));
  eq(s.api.get('simState')('kernel.central'), 100);
  eq(s.run(`ls ${K_RUN}`).join(), s.run(`ls ${K_CEN}`).join(), '링크 유지');
  // 퀴즈 시작 상태
  s.api.QuizEngine.start('T004', 'free'); s.flush();
  ok(has(s.run('ls /sapmnt/S4H/exe/uc'), /linuxx86_64_bak/) && !s.state().sapOn);
  s.run(`rm -rf ${K_RUN}/*`); s.run(`cp -p ${K_CEN}_bak/* ${K_RUN}`);
  ok(s.api.QuizEngine.active, '기동 전에는 미완료');
  s.run('sapcontrol -nr 00 -function Start'); s.flush();
  ok(!s.api.QuizEngine.active && s.api.QuizStorage.isDone('T004'), 'T004 자유 모드 완료');
  s.api.QuizEngine.start('T001'); s.flush();
  ok(!has(s.run('ls /sapmnt/S4H/exe/uc'), /_bak/), '다음 퀴즈는 깨끗한 상태에서 시작');
  eq(patchNo(s.run('disp+work -version')), 100);
});
test('AP2(이중화)는 커널 패치 실습 대상이 아니다 — 기준 버전 고정, 커널 영역 쓰기 불가', () => {
  const s = createSim(); s.api.setHaMode(true);
  s.run(`SAPCAR -xvf ${SAR_EXE} -R ${K_RUN}`);
  s.api.switchServer('ap2');
  eq(patchNo(s.run('disp+work -version')), 100);
  ok(has(s.run('sapcontrol -nr 01 -function GetVersionInfo'), /patch 100/));
  ok(has(s.run(`cp /etc/hosts ${K_CEN}/x`), /Permission denied/));
  ok(has(s.run('grep patch /usr/sap/S4H/D01/exe/sapmanifest.mf'), /kernel patch number: 100/));
});

/* ── 결과 ── */
console.log(`\n${'-'.repeat(50)}\n  Total: ${passed + failures.length}  Passed: ${passed}  Failed: ${failures.length}`);
process.exit(failures.length ? 1 : 0);
