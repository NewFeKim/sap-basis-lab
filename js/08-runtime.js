/* ───────────────────────────────────────────
   명령행 파싱 — 토크나이저 / 파이프 / 리다이렉션
─────────────────────────────────────────── */

// 공백으로 토큰 분리. '…' "…" 안의 공백·특수문자는 한 토큰으로 묶고 따옴표는 제거한다.
//   find . -name "*.log"   → ['find','.','-name','*.log']
//   hdbsql … "SELECT * FROM M_SERVICES" → […,'SELECT * FROM M_SERVICES']
function tokenize(str){
  const toks=[];
  let cur='',quote='',started=false;
  for(const ch of str){
    if(quote){
      if(ch===quote)quote='';else cur+=ch;
    }else if(ch==='"'||ch==="'"){
      quote=ch;started=true;          // 빈 문자열 "" 도 토큰으로 인정
    }else if(/\s/.test(ch)){
      if(cur||started){toks.push(cur);cur='';started=false;}
    }else cur+=ch;
  }
  if(cur||started)toks.push(cur);
  return toks;
}

// 따옴표 밖에 있는 구분 문자로만 분할 (따옴표 안의 | 는 정규식 OR 로 보존)
function splitUnquoted(str,sep){
  const parts=[];
  let cur='',quote='';
  for(const ch of str){
    if(quote){cur+=ch;if(ch===quote)quote='';}
    else if(ch==='"'||ch==="'"){quote=ch;cur+=ch;}
    else if(ch===sep){parts.push(cur);cur='';}
    else cur+=ch;
  }
  parts.push(cur);
  return parts;
}

function parsePipe(input){
  return splitUnquoted(input,'|').map(s=>{const t=tokenize(s);return{cmd:t[0]||'',args:t.slice(1)};});
}

// 출력 리다이렉션 탐지: 따옴표 밖 + 앞이 공백인 > / >> 뒤에 대상 토큰이 정확히 1개일 때만 인정.
//   SQL 의 "… WHERE PORT > 30000" 이나 -p <password> 는 리다이렉션이 아니다.
function parseRedirect(input){
  let quote='',pos=-1;
  for(let i=0;i<input.length;i++){
    const ch=input[i];
    if(quote){if(ch===quote)quote='';continue;}
    if(ch==='"'||ch==="'"){quote=ch;continue;}
    if(ch==='>'&&i>0&&/\s/.test(input[i-1]))pos=i;   // 마지막 후보를 사용
  }
  if(pos<0)return null;
  const append=input[pos+1]==='>';
  const target=tokenize(input.slice(pos+(append?2:1)));
  if(target.length!==1||!target[0])return null;
  return{cmd:input.slice(0,pos).trim(),op:append?'>>':'>',file:target[0]};
}

// 리다이렉션 대상 파일에 기록 (세션 내 가상 파일시스템). 성공 시 true.
function writeRedirect(red,texts){
  const target=rp(red.file);
  if(target==='/dev/null')return true;
  const par=target.split('/').slice(0,-1).join('/')||'/';
  const name=target.split('/').pop();
  if(FS[target]){ap(`bash: ${red.file}: Is a directory`,'er');return false;}
  if(!FS[par]){ap(`bash: ${red.file}: No such file or directory`,'er');return false;}
  // 시뮬레이터 데이터 보호: /tmp 와 홈 디렉터리에만 쓰기 허용
  const home=homeOf(user);
  if(!(par==='/tmp'||par.startsWith('/tmp/')||par===home||par.startsWith(home+'/'))){
    ap(`bash: ${red.file}: Permission denied`,'er');
    ap('(시뮬레이터: 리다이렉션은 /tmp 와 홈 디렉터리(~)에만 저장할 수 있습니다)','mu');
    return false;
  }
  const body=texts.join('\n');
  FILES[target]=red.op==='>>'&&FILES[target]?FILES[target]+'\n'+body:body;
  if(!FS[par].includes(name))FS[par].push(name);
  ap(`(${texts.length}행을 ${target} 에 ${red.op==='>>'?'추가':'저장'} — cat ${red.file} 로 확인)`,'mu');
  return true;
}

// 파이프 필터 1단계 적용. 반환: {lines} | {pager:true,lines} | {error,cls}
const PIPE_FILTERS=['grep','egrep','sort','uniq','wc','head','tail','cat','cut','sed','awk','less','more'];
function applyFilter(f,lines){
  const a=f.args;
  const isOpt=x=>/^-[a-zA-Z]+$/.test(x);
  const opt=ch=>a.some(x=>isOpt(x)&&x.includes(ch));
  const count=def=>{   // -n N | -nN | -N
    for(let i=0;i<a.length;i++){
      if(a[i]==='-n'&&/^\d+$/.test(a[i+1]||''))return parseInt(a[i+1],10);
      const m=a[i].match(/^-n?(\d+)$/);
      if(m)return parseInt(m[1],10);
    }
    return def;
  };
  const plain=t=>({text:t,cls:''});
  switch(f.cmd){
    case 'grep':case 'egrep':{
      const pat=a.find(x=>!isOpt(x));
      if(pat===undefined)return{error:'사용법: … | grep [-i|-v|-c|-n] <pattern>',cls:'wa'};
      let re;
      try{re=new RegExp(grepRe(pat),opt('i')?'i':'');}
      catch(e){return{error:`grep: invalid regex '${pat}': ${e.message}`,cls:'er'};}
      const invert=opt('v'),out=[];
      lines.forEach((l,i)=>{
        if(re.test(l.text)===invert)return;
        out.push({text:opt('n')?`${i+1}:${l.text}`:l.text,
          cls:/(ERROR|FAIL)/i.test(l.text)?'er':/WARN/i.test(l.text)?'wa':l.cls});
      });
      return{lines:opt('c')?[plain(String(out.length))]:out};
    }
    case 'sort':{
      let out=[...lines].sort(opt('n')
        ?(x,y)=>(parseFloat(x.text)||0)-(parseFloat(y.text)||0)
        :(x,y)=>x.text.localeCompare(y.text));
      if(opt('r'))out.reverse();
      if(opt('u'))out=out.filter((l,i)=>i===0||l.text!==out[i-1].text);
      return{lines:out};
    }
    case 'uniq':{   // 실제 uniq 처럼 "인접한" 중복만 제거 (-c: 횟수 표시)
      const groups=[];
      lines.forEach(l=>{
        const last=groups[groups.length-1];
        if(last&&last.line.text===l.text)last.n++;else groups.push({line:l,n:1});
      });
      return{lines:groups.map(g=>opt('c')?plain(`${String(g.n).padStart(7)} ${g.line.text}`):g.line)};
    }
    case 'wc':{
      const nl=lines.length;
      const nw=lines.reduce((s,l)=>s+l.text.split(/\s+/).filter(Boolean).length,0);
      const nc=lines.reduce((s,l)=>s+l.text.length+1,0);
      if(opt('l'))return{lines:[plain(String(nl))]};
      if(opt('w'))return{lines:[plain(String(nw))]};
      if(opt('c'))return{lines:[plain(String(nc))]};
      return{lines:[plain(`${String(nl).padStart(7)} ${String(nw).padStart(7)} ${String(nc).padStart(7)}`)]};
    }
    case 'head':return{lines:lines.slice(0,count(10))};
    case 'tail':{const n=count(10);return{lines:n>0?lines.slice(-n):[]};}
    case 'cat':return{lines};
    case 'cut':return cutRun(a,lines);
    case 'sed':return sedRun(a,lines);
    case 'awk':return awkRun(a,lines);
    case 'less':case 'more':return{pager:true,lines};
    default:
      return hasCmd(f.cmd)
        ?{error:`(시뮬레이터: 파이프 뒤 '${f.cmd}' 는 지원하지 않습니다 — 지원 필터: ${PIPE_FILTERS.join(', ')})`,cls:'wa'}
        :{error:`bash: ${f.cmd}: command not found`,cls:'er'};
  }
}

/* ───────────────────────────────────────────
   파이프 필터 — cut / sed / awk (자주 쓰는 구문만 지원하는 부분 구현)
─────────────────────────────────────────── */

// cut -d<구분자> -f<목록> | cut -c<목록>   (목록: 1,3 / 2-4 / 3- / -2)
function cutRun(a,lines){
  let delim='\t',fields=null,chars=null;
  for(let i=0;i<a.length;i++){
    const x=a[i];
    if(x==='-d')delim=a[++i]??'';
    else if(x.startsWith('-d')&&x.length>2)delim=x.slice(2);
    else if(x==='-f')fields=a[++i];
    else if(x.startsWith('-f')&&x.length>2)fields=x.slice(2);
    else if(x==='-c')chars=a[++i];
    else if(x.startsWith('-c')&&x.length>2)chars=x.slice(2);
  }
  const spec=fields||chars;
  if(!spec||!/^[\d,\-]+$/.test(spec))return{error:"사용법: … | cut -d',' -f1,3   또는   cut -c1-10",cls:'wa'};
  const ranges=spec.split(',').map(r=>{
    const m=r.match(/^(\d*)(-?)(\d*)$/);
    const lo=m[1]?parseInt(m[1],10):1;
    const hi=m[2]?(m[3]?parseInt(m[3],10):Infinity):lo;
    return[lo,hi];
  });
  const pick=n=>ranges.some(([lo,hi])=>n>=lo&&n<=hi);
  return{lines:lines.map(l=>{
    if(chars)return{text:[...l.text].filter((_,i)=>pick(i+1)).join(''),cls:l.cls};
    if(!l.text.includes(delim))return l;          // 구분자가 없는 행은 그대로 출력 (실제 cut 동작)
    return{text:l.text.split(delim).filter((_,i)=>pick(i+1)).join(delim),cls:l.cls};
  })};
}

// sed [-n] 's/a/b/[gi]' | 'Np' | 'N,Mp' | 'Nd' | '/re/d' | '/re/p' | '$p'   (; 로 여러 명령)
function sedRun(a,lines){
  let quiet=false;const scripts=[];
  for(let i=0;i<a.length;i++){
    if(a[i]==='-n')quiet=true;
    else if(a[i]==='-e')scripts.push(a[++i]||'');
    else if(a[i]==='-E'||a[i]==='-r'){/* 확장 정규식 — JS 정규식이 이미 확장 문법 */}
    else scripts.push(a[i]);
  }
  if(!scripts.length)return{error:"사용법: … | sed 's/old/new/g'   또는   sed -n '1,5p'",cls:'wa'};
  const cmds=[];
  try{
    for(const sc of scripts){
      let i=0;
      const skip=()=>{while(i<sc.length&&/[\s;]/.test(sc[i]))i++;};
      const addr=()=>{
        if(sc[i]==='$'){i++;return{last:true};}
        if(/\d/.test(sc[i])){let n='';while(/\d/.test(sc[i]||''))n+=sc[i++];return{n:parseInt(n,10)};}
        if(sc[i]==='/'){let p='';i++;while(i<sc.length&&sc[i]!=='/'){if(sc[i]==='\\'&&sc[i+1]==='/'){p+='/';i+=2;}else p+=sc[i++];}i++;return{re:new RegExp(p)};}
        return null;
      };
      for(skip();i<sc.length;skip()){
        const c={a1:addr(),a2:null};
        if(c.a1&&sc[i]===','){i++;c.a2=addr();}
        const op=sc[i++];
        if(op==='p'||op==='d'||op==='q')c.op=op;
        else if(op==='s'){
          const d=sc[i++];const part=()=>{let p='';while(i<sc.length&&sc[i]!==d){if(sc[i]==='\\'&&sc[i+1]===d){p+=d;i+=2;}else p+=sc[i++];}i++;return p;};
          const pat=part(),rep=part();let flags='';
          while(i<sc.length&&/[gipI]/.test(sc[i]))flags+=sc[i++];
          c.op='s';c.re=new RegExp(pat,(flags.includes('g')?'g':'')+(/[iI]/.test(flags)?'i':''));
          c.rep=rep.replace(/\\(\d)/g,'$$$1').replace(/&/g,'$$&');c.print=flags.includes('p');
        }else throw new Error(`'${op??''}'`);
        cmds.push(c);
      }
    }
  }catch(e){return{error:`(시뮬레이터: 지원하지 않는 sed 구문 ${e.message} — s/a/b/g, Np, N,Mp, Nd, /re/d, /re/p 만 지원)`,cls:'wa'};}
  const out=[];
  const hit=(ad,text,n,last)=>ad.last?last:ad.n!==undefined?n===ad.n:ad.re.test(text);
  cmds.forEach(c=>c.inRange=false);
  for(let n=1;n<=lines.length;n++){
    let text=lines[n-1].text,del=false,stop=false;const cls=lines[n-1].cls,last=n===lines.length;
    for(const c of cmds){
      let sel=true;
      if(c.a1&&c.a2){
        if(!c.inRange&&hit(c.a1,text,n,last))c.inRange=true;
        sel=c.inRange;
        if(c.inRange&&(c.a2.n!==undefined?n>=c.a2.n:hit(c.a2,text,n,last)))c.inRange=false;
      }else if(c.a1)sel=hit(c.a1,text,n,last);
      if(!sel)continue;
      if(c.op==='d'){del=true;break;}
      if(c.op==='p')out.push({text,cls});
      if(c.op==='q'){stop=true;break;}
      if(c.op==='s'){const t2=text.replace(c.re,c.rep);if(t2!==text&&c.print)out.push({text:t2,cls});text=t2;}
    }
    if(!del&&!quiet)out.push({text,cls});
    if(stop)break;
  }
  return{lines:out};
}

// awk [-F sep] 'pattern {action}' — print/printf, $N·NF·NR, 비교/정규식 패턴, 변수 누적, BEGIN/END, length/substr/toupper/tolower/int
function awkRun(a,lines){
  let fs=null,prog=null;
  for(let i=0;i<a.length;i++){
    if(a[i]==='-F')fs=a[++i]??'';
    else if(a[i].startsWith('-F')&&a[i].length>2)fs=a[i].slice(2);
    else if(prog===null)prog=a[i];
  }
  if(prog===null)return{error:"사용법: … | awk '{print $1}'   또는   awk -F: '$3>=1000 {print $1}'",cls:'wa'};

  /* 토큰화 */
  const T=[];
  const operand=()=>{const p=T[T.length-1];return p&&(p.t==='num'||p.t==='str'||p.t==='id'||p.v===')'||p.v==='$'&&false);};
  try{
    for(let i=0;i<prog.length;){
      const ch=prog[i];
      if(ch==='\n'){T.push({t:'op',v:';'});i++;continue;}
      if(/\s/.test(ch)){i++;continue;}
      if(/\d/.test(ch)||(ch==='.'&&/\d/.test(prog[i+1]||''))){let n='';while(/[\d.]/.test(prog[i]||''))n+=prog[i++];T.push({t:'num',v:parseFloat(n)});continue;}
      if(ch==='"'){let s='';i++;while(i<prog.length&&prog[i]!=='"'){if(prog[i]==='\\'){const e=prog[++i];s+=e==='n'?'\n':e==='t'?'\t':e;i++;}else s+=prog[i++];}i++;T.push({t:'str',v:s});continue;}
      if(ch==='/'&&!operand()){let r='';i++;while(i<prog.length&&prog[i]!=='/'){if(prog[i]==='\\'&&prog[i+1]==='/'){r+='/';i+=2;}else r+=prog[i++];}i++;T.push({t:'re',v:new RegExp(r)});continue;}
      if(/[A-Za-z_]/.test(ch)){let s='';while(/\w/.test(prog[i]||''))s+=prog[i++];T.push({t:'id',v:s});continue;}
      const three=prog.substr(i,2);
      if(['==','!=','>=','<=','&&','||','!~','+=','-=','*=','/=','++','--'].includes(three)){T.push({t:'op',v:three});i+=2;continue;}
      if('{}(),;$<>~!+-*/%='.includes(ch)){T.push({t:'op',v:ch});i++;continue;}
      throw new Error(`'${ch}'`);
    }
  }catch(e){return{error:`(시뮬레이터: 지원하지 않는 awk 구문 ${e.message})`,cls:'wa'};}

  /* 파서 → 클로저 */
  let p=0;
  const peek=()=>T[p],isOp=v=>T[p]&&T[p].t==='op'&&T[p].v===v,isId=v=>T[p]&&T[p].t==='id'&&T[p].v===v;
  const eat=v=>{if(!isOp(v))throw new Error(`'${v}' 필요`);p++;};
  const num=v=>{const n=parseFloat(v);return isNaN(n)?0:n;};
  const looksNum=v=>typeof v==='number'||(typeof v==='string'&&v.trim()!==''&&!isNaN(Number(v)));
  const str=v=>typeof v==='number'?(Number.isInteger(v)?String(v):String(parseFloat(v.toPrecision(6)))):String(v??'');
  const KW=['print','printf','next','BEGIN','END','if','else'];
  const startsPrimary=()=>{const t=T[p];return t&&(t.t==='num'||t.t==='str'||(t.t==='id'&&!KW.includes(t.v))||(t.t==='op'&&(t.v==='$'||t.v==='(')));};
  const FUN={
    length:(e,x)=>str(x===undefined?e.f[0]:x).length,
    substr:(e,s,i,n)=>{s=str(s);i=Math.max(1,num(i));return n===undefined?s.slice(i-1):s.substr(i-1,num(n));},
    toupper:(e,s)=>str(s).toUpperCase(),tolower:(e,s)=>str(s).toLowerCase(),
    int:(e,x)=>Math.trunc(num(x)),index:(e,s,t)=>str(s).indexOf(str(t))+1,
  };
  function primary(){
    const t=T[p];
    if(!t)throw new Error('식이 끝남');
    if(t.t==='num'||t.t==='str'){p++;return()=>t.v;}
    if(t.t==='re'){p++;return e=>t.v.test(e.f[0])?1:0;}
    if(t.t==='op'&&t.v==='$'){p++;const idx=primary();return Object.assign(e=>{const i=num(idx(e));return i===0?e.f[0]:(e.f[i]??'');},{lv:'field',idx});}
    if(t.t==='op'&&t.v==='('){p++;const x=expr();eat(')');return x;}
    if(t.t==='op'&&t.v==='-'){p++;const x=primary();return e=>-num(x(e));}
    if(t.t==='op'&&t.v==='!'){p++;const x=primary();return e=>truthy(x(e))?0:1;}
    if(t.t==='id'&&!KW.includes(t.v)){
      p++;
      if(isOp('(')&&FUN[t.v]){p++;const args=[];while(!isOp(')')){args.push(expr());if(isOp(','))p++;}eat(')');return e=>FUN[t.v](e,...args.map(x=>x(e)));}
      const name=t.v;
      return Object.assign(e=>name==='NR'?e.NR:name==='NF'?e.f.length-1:name==='FS'?(fs??' '):(e.v[name]??''),{lv:'var',vn:name});
    }
    throw new Error(`'${t.v}'`);
  }
  function postfix(){
    const x=primary();
    if((isOp('++')||isOp('--'))&&x.lv==='var'){const d=isOp('++')?1:-1;p++;return e=>{const old=num(e.v[x.vn]);e.v[x.vn]=old+d;return old;};}
    return x;
  }
  const bin=(next,ops)=>function(){let l=next();while(T[p]&&T[p].t==='op'&&ops[T[p].v]){const f=ops[T[p++].v],r=next(),ll=l;l=e=>f(ll(e),r(e));}return l;};
  const mul=bin(postfix,{'*':(x,y)=>num(x)*num(y),'/':(x,y)=>num(x)/num(y),'%':(x,y)=>num(x)%num(y)});
  const add=bin(mul,{'+':(x,y)=>num(x)+num(y),'-':(x,y)=>num(x)-num(y)});
  function concat(){let l=add();while(startsPrimary()){const r=add(),ll=l;l=e=>str(ll(e))+str(r(e));}return l;}
  const cmpv=(x,y)=>looksNum(x)&&looksNum(y)?num(x)-num(y):(str(x)<str(y)?-1:str(x)>str(y)?1:0);
  function compare(){
    let l=concat();
    const ops={'==':c=>c===0,'!=':c=>c!==0,'>':c=>c>0,'<':c=>c<0,'>=':c=>c>=0,'<=':c=>c<=0};
    if(T[p]&&T[p].t==='op'&&ops[T[p].v]){const f=ops[T[p++].v],r=concat(),ll=l;l=e=>f(cmpv(ll(e),r(e)))?1:0;}
    else if(isOp('~')||isOp('!~')){
      const neg=T[p++].v==='!~',t=T[p++];
      if(!t||(t.t!=='re'&&t.t!=='str'))throw new Error('~ 뒤에는 /정규식/ 이 와야 함');
      const re=t.t==='re'?t.v:new RegExp(t.v),ll=l;l=e=>(re.test(str(ll(e)))!==neg)?1:0;
    }
    return l;
  }
  const truthy=v=>typeof v==='number'?v!==0:(looksNum(v)?Number(v)!==0:str(v)!=='');
  function andE(){let l=compare();while(isOp('&&')){p++;const r=compare(),ll=l;l=e=>truthy(ll(e))&&truthy(r(e))?1:0;}return l;}
  function orE(){let l=andE();while(isOp('||')){p++;const r=andE(),ll=l;l=e=>truthy(ll(e))||truthy(r(e))?1:0;}return l;}
  function expr(){
    const l=orE();
    const asg={'=':(o,n)=>n,'+=':(o,n)=>num(o)+num(n),'-=':(o,n)=>num(o)-num(n),'*=':(o,n)=>num(o)*num(n),'/=':(o,n)=>num(o)/num(n)};
    if(T[p]&&T[p].t==='op'&&asg[T[p].v]&&l.lv){
      const f=asg[T[p++].v],r=expr();
      if(l.lv==='var')return e=>(e.v[l.vn]=f(e.v[l.vn]??'',r(e)));
      return e=>{const i=num(l.idx(e)),nv=f(e.f[i]??'',r(e));e.f[i]=str(nv);if(i>0)e.f[0]=e.f.slice(1).join(' ');return nv;};
    }
    return l;
  }
  const fmt=(f,args)=>{let k=0;return f.replace(/%(-?)(\d*)(?:\.(\d+))?([sdif%])/g,(m,left,w,prec,c)=>{
    if(c==='%')return'%';
    let v=args[k++];
    v=c==='s'?str(v):c==='f'?num(v).toFixed(prec===undefined?6:parseInt(prec,10)):String(Math.trunc(num(v)));
    return w?(left?v.padEnd(parseInt(w,10)):v.padStart(parseInt(w,10))):v;});};
  function stmt(){
    if(isId('print')||isId('printf')){
      const isF=T[p++].v==='printf',args=[];
      while(T[p]&&!isOp(';')&&!isOp('}')){args.push(expr());if(isOp(','))p++;else break;}
      if(isF)return e=>{const v=args.map(x=>x(e));const s=fmt(str(v[0]),v.slice(1));e.pend+=s;const parts=e.pend.split('\n');e.pend=parts.pop();parts.forEach(l=>e.out(l));};
      return e=>e.out(args.length?args.map(x=>str(x(e))).join(' '):e.f[0]);
    }
    if(isId('next')){p++;return e=>{e.next=true;};}
    if(isId('if')){
      p++;eat('(');const c=expr();eat(')');const th=block1();let el=null;
      if(isOp(';')&&T[p+1]&&T[p+1].t==='id'&&T[p+1].v==='else')p++;
      if(isId('else')){p++;el=block1();}
      return e=>{if(truthy(c(e)))th(e);else if(el)el(e);};
    }
    const x=expr();return e=>{x(e);};
  }
  function block1(){if(isOp('{'))return block();return stmt();}
  function block(){
    eat('{');const ss=[];
    while(!isOp('}')){if(isOp(';')){p++;continue;}if(!T[p])throw new Error("'}' 필요");ss.push(stmt());}
    eat('}');
    return e=>{for(const s of ss){if(e.next)break;s(e);}};
  }
  const rules=[];
  try{
    while(p<T.length){
      if(isOp(';')){p++;continue;}
      const r={kind:'main',pat:null,act:null};
      if(isId('BEGIN')){p++;r.kind='begin';}
      else if(isId('END')){p++;r.kind='end';}
      else if(!isOp('{'))r.pat=expr();
      if(isOp('{'))r.act=block();
      rules.push(r);
    }
  }catch(e){return{error:`(시뮬레이터: 지원하지 않는 awk 구문 — ${e.message})`,cls:'wa'};}

  /* 실행 */
  const out=[];
  const env={v:{},NR:0,f:[''],next:false,pend:'',cls:'',out:t=>out.push({text:t,cls:env.cls})};
  const split=t=>fs===null||fs===' '?t.trim().split(/\s+/).filter(x=>x!==''):fs===''?[...t]:t.split(fs.length===1?fs:new RegExp(fs));
  try{
    rules.filter(r=>r.kind==='begin').forEach(r=>r.act&&r.act(env));
    for(const l of lines){
      env.NR++;env.f=[l.text,...split(l.text)];env.next=false;env.cls=l.cls;
      for(const r of rules){
        if(r.kind!=='main'||env.next)continue;
        if(r.pat&&!truthy(r.pat(env)))continue;
        if(r.act)r.act(env);else env.out(env.f[0]);
      }
    }
    env.cls='';env.next=false;
    rules.filter(r=>r.kind==='end').forEach(r=>r.act&&r.act(env));
    if(env.pend)env.out(env.pend);
  }catch(e){return{error:`awk: ${e.message}`,cls:'er'};}
  return{lines:out};
}

/* ───────────────────────────────────────────
   명령어 사용법 요약 — `<명령> --help` · `man <명령>` 공용
   [사용법, 설명] — 시뮬레이터가 실제로 지원하는 범위만 적는다
─────────────────────────────────────────── */
const CMD_DOC={
  ls:['ls [-l] [-a] [경로]','디렉터리 내용 표시 (-l 상세, -a 숨김 파일 포함)'],
  cd:['cd [경로]','디렉터리 이동 (인자 없으면 홈, ~ 지원)'],
  pwd:['pwd','현재 디렉터리 출력'],
  cat:['cat <파일>','파일 내용 출력'],
  head:['head [-n N] <파일>','파일 앞부분 N행 (기본 10)'],
  tail:['tail [-n N] [-f] <파일>','파일 끝부분 N행, -f 는 실시간 추적 (Ctrl+C 종료)'],
  less:['less <파일>','페이지 단위로 보기 (Space 다음, q 종료)'],
  more:['more <파일>','less 와 동일'],
  vi:['vi <파일>','파일 보기 (시뮬레이터는 읽기 전용)'],
  vim:['vim <파일>','vi 와 동일'],
  grep:['grep [-i] [-v] [-n] [-c] <패턴> <파일>','패턴이 일치하는 행 출력 (-i 대소문자 무시, -v 반대, -n 행 번호, -c 개수). 파이프 뒤에서도 사용'],
  find:['find <경로> [-name "패턴"] [-type f|d] [-size +N[kMG]] [-mtime +N]','파일 검색'],
  wc:['wc [-l|-w|-c] <파일>','행/단어/바이트 수'],
  sort:['sort [-r] [-n] [-u] [<파일>]','정렬 (-r 역순, -n 숫자, -u 중복 제거)'],
  uniq:['uniq [-c] [<파일>]','인접한 중복 행 제거 (-c 횟수 표시) — 보통 sort 뒤에 사용'],
  cut:["cut -d<구분자> -f<목록> | cut -c<목록>","열 잘라내기. 예: cut -d: -f1,3 /etc/passwd"],
  sed:["sed [-n] 's/old/new/g' | 'Np' | 'N,Mp' | '/re/d'","행 단위 치환·선택·삭제 (자주 쓰는 구문만 지원)"],
  awk:["awk [-F 구분자] '패턴 {동작}'","필드 처리. 예: ps -ef | awk '$1==\"s4hadm\" {print $2}' / awk '{s+=$3} END{print s}'"],
  cp:['cp [-p] [-r] <원본…> <대상>','복사 (-r 디렉터리째, -p 권한·시각 유지). 쓸 수 있는 곳: /tmp, 홈, 커널 디렉터리(/sapmnt/S4H/exe), /sapmnt/S4H/kernel_patch'],
  mv:['mv <원본…> <대상>','이동 / 이름 바꾸기 (쓸 수 있는 곳은 cp 와 같음)'],
  mkdir:['mkdir [-p] <디렉터리…>','디렉터리 생성 (-p 상위 디렉터리까지)'],
  rm:['rm [-r] [-f] <경로…>','삭제 (-r 디렉터리째, -f 없는 파일 무시). 쓸 수 있는 곳 안에서만 동작'],
  chmod:['chmod <모드> <파일>','권한 변경 (시뮬레이터는 변경 내용을 표시만 함)'],
  chown:['chown <소유자[:그룹]> <파일>','소유자 변경 (시뮬레이터는 변경 내용을 표시만 함)'],
  du:['du -sh <경로> | du -h --max-depth=1 <경로>','디렉터리 사용량'],
  df:['df -h [경로]','파일시스템별 사용량 (경로를 주면 그 경로가 속한 파일시스템만)'],
  free:['free -m','메모리/스왑 사용량 (MB)'],
  top:['top','CPU/메모리 상위 프로세스 (스냅샷 1회)'],
  vmstat:['vmstat','CPU·메모리·스왑·I/O 요약'],
  iostat:['iostat [-x]','디스크 I/O 통계 (-x 확장)'],
  ps:['ps aux | ps -ef','프로세스 목록 — SAP 프로세스는 dw.sap<SID>_<INST> 형태로 보인다'],
  netstat:['netstat -tlnp','LISTEN 중인 TCP 포트와 프로세스'],
  ss:['ss -tlnp','netstat 과 동일한 정보'],
  lsof:['lsof -i :<포트>','해당 포트를 사용 중인 프로세스'],
  ping:['ping [-c N] <호스트>','호스트 연결성 확인'],
  telnet:['telnet <호스트> <포트>','TCP 포트 개방 여부 확인'],
  nslookup:['nslookup <호스트>','DNS 조회'],
  uname:['uname [-a]','커널/OS 정보'],
  hostname:['hostname','호스트명'],
  uptime:['uptime','가동 시간과 load average'],
  date:['date','현재 시각'],
  whoami:['whoami','현재 사용자'],
  id:['id [사용자]','UID/GID/소속 그룹'],
  groups:['groups [사용자]','소속 그룹'],
  su:['su - <사용자>','사용자 전환 (s4hadm / root)'],
  exit:['exit','su 로 전환한 사용자에서 빠져나오기'],
  env:['env','환경변수 목록'],
  echo:['echo <문자열|$변수>','문자열 출력 ($VAR 치환, $? 는 직전 명령 종료 상태)'],
  history:['history','최근 명령 30개'],
  clear:['clear','화면 지우기 (Ctrl+L)'],
  dmesg:['dmesg','커널 메시지'],
  journalctl:['journalctl [-u <유닛>] [-n N] [-p err] [-e]','systemd 저널 — SAP 는 sapstartsrv 유닛(SAPS4H_<NR>) 기록만 남는다. 인스턴스 내부는 dev_* 트레이스'],
  systemctl:['systemctl status|start|stop|restart|is-active <유닛> | systemctl list-units','systemd 유닛 관리 — SAP 인스턴스의 sapstartsrv 는 SAP<SID>_<NR>.service (start/stop 은 root)'],
  startsap:['startsap [r3|ascs]','SAP 시스템 기동 (deprecated — sapcontrol 권장, SAP Note 809477)'],
  stopsap:['stopsap [r3|ascs]','SAP 시스템 정지 (deprecated — sapcontrol 권장)'],
  sapcontrol:['sapcontrol -nr <NR> -function <함수> [인자]','sapstartsrv 웹서비스 호출. 함수: GetProcessList, GetSystemInstanceList, Start, Stop, StartSystem, StopSystem, StartService <SID>, RestartService, ABAPGetWPTable, GetQueueStatistic, ABAPReadSyslog, GetAlertTree, GetVersionInfo, GetAccessPointList, GetEnvironment, ParameterValue <이름>. 종료 코드: GetProcessList 3=전부 기동 / 4=전부 정지'],
  dpmon:['dpmon [pf=<프로파일>]','디스패처 모니터 (OS 레벨 SM50)'],
  sm50:['sm50','Work Process 개요 (시뮬레이터 전용 단축 명령)'],
  R3trans:['R3trans -d','DB 접속 테스트 — 결과는 trans.log, 종료 코드 0000 이 정상'],
  lgtst:['lgtst -H <메시지서버 호스트> -S <서비스>','메시지 서버의 로그온 그룹/인스턴스 조회'],
  sappfpar:['sappfpar <파라미터> pf=<프로파일> | sappfpar check pf=<프로파일> | sappfpar all pf=<프로파일>','프로파일 파라미터 조회(값만 출력) / 검사·메모리 요구량 / 전체 목록'],
  saposcol:['saposcol -s|-v|-l|-k|-d|-m|-o','OS Collector (SAP Host Agent 소속) 상태·버전·시작·정지'],
  'disp+work':['disp+work -version | -V','SAP 커널 버전/패치 레벨'],
  tp:['tp showbuffer <SID> | addtobuffer <요청> <SID> | import <요청> <SID> client=<nnn> | importall <SID> | count <SID> | connect <SID>','전송 제어 프로그램'],
  HDB:['HDB start | stop | info | version','HANA 인스턴스 기동/정지/프로세스/버전'],
  hdbsql:['hdbsql -i <NR> [-d <DB>] -u <사용자> -p <암호> "<SQL>"','HANA SQL 클라이언트 (M_* 모니터링 뷰 조회)'],
  hdbnsutil:['hdbnsutil -sr_state | -sr_stateConfiguration | -sr_takeover | -sr_register --remoteHost=… --remoteInstance=… --replicationMode=… --operationMode=… --name=…','HANA 네임서버 유틸 — System Replication 상태/테이크오버/재등록'],
  hdbcons:['hdbcons "<명령>"','HANA 콘솔 (전문가용 — SAP 지원 지시 하에 사용)'],
  hdbuserstore:['hdbuserstore list | get <KEY> | set <KEY> <host:port> <사용자> <암호> | delete <KEY>','보안 사용자 저장소(접속 키) 관리'],
  hdbbackupdiag:['hdbbackupdiag --check','백업 카탈로그/파일 진단'],
  hdbbackupcheck:['hdbbackupcheck <백업 파일 접두>','백업 파일 무결성 검사'],
  'HDBSettings.sh':['HDBSettings.sh systemReplicationStatus.py | landscapeHostConfiguration.py','HANA 환경을 설정한 뒤 Python 지원 스크립트 실행 — 복제 상태(종료 코드 15=ACTIVE)·호스트 구성 확인'],
  python:['python <스크립트.py>','cdpy(python_support) 디렉터리에서 systemReplicationStatus.py / landscapeHostConfiguration.py 실행'],
  saphostexec:['/usr/sap/hostctrl/exe/saphostexec -status | -version | -restart','SAP Host Agent 상태/버전/재시작 (PATH 에 없으므로 전체 경로로 실행, -restart 는 root)'],
  saphostctrl:['/usr/sap/hostctrl/exe/saphostctrl -function ListInstances | ListDatabases | GetDatabaseStatus -dbname <DB> -dbtype hdb','Host Agent 를 통한 인스턴스·DB 조회'],
  ipcs:['ipcs [-m|-s|-q]','공유 메모리·세마포어·메시지 큐 목록 — SAP 인스턴스의 키는 10000+NR*100+번호'],
  cleanipc:['cleanipc <NR> [show|remove]','정지한 인스턴스가 남긴 IPC 자원 확인/제거 (실행 중인 인스턴스에는 절대 금지)'],
  mount:['mount','현재 마운트 목록 (NFS 여부 확인: mount | grep nfs)'],
  lsblk:['lsblk','블록 장치·파티션·마운트 지점'],
  ip:['ip a | ip r | ip link','네트워크 인터페이스 주소 / 라우팅 테이블 / 링크 상태'],
  ulimit:['ulimit -a | ulimit -n','셸의 자원 한도 (SAP 권장: open files 1048576)'],
  sysctl:['sysctl <변수> | sysctl -a','커널 파라미터 조회 (kernel.sem, vm.max_map_count …)'],
  crontab:['crontab -l','현재 사용자의 예약 작업 목록'],
  rpm:['rpm -qa [| grep <이름>] | rpm -q <패키지>','설치된 패키지 조회'],
  which:['which <명령>','명령의 실행 파일 경로 (PATH 에 없으면 오류)'],
  type:['type <명령>','명령의 종류 (별칭 / 셸 내장 / 실행 파일)'],
  alias:['alias','정의된 별칭 목록 (cdexe, cdpro …)'],
  cdexe:['cdexe','실행 파일 디렉터리로 이동 (AP: SYS/exe/run, DB: HDB00/exe)'],
  cdpro:['cdpro','프로파일 디렉터리로 이동 (/usr/sap/<SID>/SYS/profile)'],
  cdglo:['cdglo','global 디렉터리로 이동'],
  cdD:['cdD','ABAP 인스턴스 디렉터리로 이동 (/usr/sap/<SID>/D<NR>)'],
  cdhdb:['cdhdb','HANA 인스턴스 디렉터리로 이동 (/usr/sap/<SID>/HDB<NR>)'],
  cdtrace:['cdtrace','HANA 트레이스 디렉터리로 이동 (/usr/sap/<SID>/HDB<NR>/<host>/trace)'],
  cdcoc:['cdcoc','HANA 사용자 설정 디렉터리로 이동 (…/global/hdb/custom/config)'],
  cdpy:['cdpy','HANA Python 지원 스크립트 디렉터리로 이동 (…/exe/python_support)'],
  SAPCAR:['SAPCAR -xvf <아카이브>.SAR [-R <대상 디렉터리>] | SAPCAR -tvf <아카이브>.SAR','SAR 아카이브 풀기 / 목록 (커널 패치: SAPEXE + SAPEXEDB 둘 다 적용 — Note 19466)'],
  'saproot.sh':['./saproot.sh <SID>   (root, 커널 디렉터리에서)','커널 파일을 바꾼 뒤 setuid 가 필요한 파일의 소유자·권한을 다시 맞춘다'],
  sapcpe:['sapcpe pf=<인스턴스 프로파일>','중앙 커널 디렉터리 → 인스턴스 exe 디렉터리 복사 (평소에는 인스턴스 기동 때 자동 실행, 로그 work/sapcpe.log)'],
  kernel:['kernel [status|reset|break]','(시뮬레이터 전용) 커널 패치 실습 상태 보기 / 처음으로 되돌리기 / 불완전한 커널 주입'],
  fault:['fault list | fault on <이름> | fault off <이름|all>','(시뮬레이터 전용) 장애 주입 — diskfull, memlow, wpcrash, msdown, dbdown, hanasvc, startsrv'],
  file:['file <경로>','파일 종류 판별 (텍스트 / 실행 파일 / 디렉터리 …)'],
  man:['man <명령>','명령 사용법 요약 (시뮬레이터가 지원하는 범위)'],
  which:['which <명령>','명령의 실행 파일 경로'],
  help:['help','현재 서버에서 쓸 수 있는 명령 목록'],
};

function cmdHelp(cmd){
  const d=CMD_DOC[cmd];
  if(!d){ap(`(시뮬레이터: '${cmd}' 의 사용법 요약이 없습니다 — help 로 예시를 확인하세요)`,'mu');return;}
  apl([`사용법: ${d[0]}`,`  ${d[1]}`]);
  ap('(시뮬레이터가 지원하는 범위만 표시합니다)','mu');
}

/* ───────────────────────────────────────────
   명령 실행 — 연결(; && ||) → 파이프 → 리다이렉션
─────────────────────────────────────────── */
let _lastRc=0;   // 직전 명령의 종료 상태 ($? · && · || 용): 오류(er) 출력이 있었으면 1, command not found 는 127

// 따옴표 밖의 ; && || 로 분할 → [{text, op}]  (op = 이 구간 앞의 연산자)
function splitChain(str){
  const segs=[];
  let cur='',quote='',op=null;
  for(let i=0;i<str.length;i++){
    const ch=str[i];
    if(quote){cur+=ch;if(ch===quote)quote='';continue;}
    if(ch==='"'||ch==="'"){quote=ch;cur+=ch;continue;}
    const two=str.substr(i,2);
    if(two==='&&'||two==='||'){segs.push({text:cur.trim(),op});cur='';op=two;i++;continue;}
    if(ch===';'){segs.push({text:cur.trim(),op});cur='';op=';';continue;}
    cur+=ch;
  }
  segs.push({text:cur.trim(),op});
  return segs;
}

const hasCmd=c=>Object.prototype.hasOwnProperty.call(CMDS,c);

// 명령 1개(파이프·리다이렉션 포함) 실행. 반환: 종료 상태
function runOne(text,input){
  const rc=runOneRaw(text,input);
  return _cmdRc!==null?_cmdRc:rc;   // 명령이 setRc() 로 종료 코드를 직접 지정한 경우 우선
}
let _invokedPath=null;
function runOneRaw(text,input){
  _errSeen=false;_cmdRc=null;
  // 명령 실행 후 퀴즈 검증 (cmd 즉시 / state 는 setSapState·setDbState 가 직접 통지 + 2초 뒤 보조 확인)
  const quizHook=()=>{
    if(typeof QuizEngine==='undefined')return;
    QuizEngine.onCmd(input);
    setTimeout(()=>QuizEngine.onState(),2000);
  };

  const red=parseRedirect(text);
  const segs=parsePipe(red?red.cmd:text);
  if(segs.some(s=>!s.cmd)){ap("bash: syntax error near unexpected token `|'",'er');return 2;}
  const main=segs[0],filters=segs.slice(1);

  // 경로로 실행: /usr/sap/hostctrl/exe/saphostexec -status · ./sapcontrol …  (파일이 실제로 있을 때만)
  let viaPath=false;
  _invokedPath=null;
  if(main.cmd.includes('/')){
    viaPath=true;
    _invokedPath=rp(main.cmd);   // 핸들러가 '어느 디렉터리의 실행 파일인가'를 알 수 있도록 (disp+work -version, saproot.sh)
    const base=main.cmd.split('/').pop();
    if(FS[rp(main.cmd)]){ap(`bash: ${main.cmd}: Is a directory`,'er');return 126;}
    if(!isFile(rp(main.cmd))){ap(`bash: ${main.cmd}: No such file or directory`,'er');return 127;}
    if(!hasCmd(base)){ap(`bash: ${main.cmd}: Permission denied`,'er');ap('(시뮬레이터: 이 파일은 실행을 지원하지 않습니다)','mu');return 126;}
    main.cmd=base;
  }

  // Host Agent 도구는 <sid>adm 의 PATH 에 없다 — 전체 경로(또는 ./)로 실행해야 한다
  if(!viaPath&&(main.cmd==='saphostexec'||main.cmd==='saphostctrl')){
    ap(`bash: ${main.cmd}: command not found`,'er');
    ap(`(SAP Host Agent 도구는 PATH 에 없습니다 — /usr/sap/hostctrl/exe/${main.cmd} 로 실행하세요)`,'mu');
    return 127;
  }
  if(!hasCmd(main.cmd)){
    ap(`bash: ${main.cmd}: command not found`,'er');
    ap("힌트: 'help' 를 입력하면 사용 가능한 명령어 목록을 볼 수 있습니다.",'mu');
    return 127;
  }

  // <명령> --help : 시뮬레이터가 지원하는 사용법 요약
  if(main.args.includes('--help')&&!filters.length&&!red){cmdHelp(main.cmd);quizHook();return 0;}

  // 단일 명령
  if(!filters.length&&!red){
    CMDS[main.cmd](main.args);
    quizHook();
    return _errSeen?1:0;
  }

  // 파이프/리다이렉션: 주 명령의 출력을 캡처 → 필터를 왼쪽부터 차례로 적용 → 화면(또는 파일)으로
  const mainCmd=(main.cmd==='less'||main.cmd==='more')&&filters.length?'cat':main.cmd; // 파이프 앞의 less 는 cat 처럼
  _capture=[];
  let lines;
  try{CMDS[mainCmd](main.args);}
  finally{lines=_capture;_capture=null;}

  let usePager=false;
  for(const f of filters){
    const res=applyFilter(f,lines);
    if(res.error){ap(res.error,res.cls);return 1;}
    lines=res.lines;
    if(res.pager){usePager=true;break;}
  }

  if(red)writeRedirect(red,lines.map(l=>l.text));
  else if(usePager)showPager(lines.map(l=>l.text));
  else lines.forEach(l=>ap(l.text,l.cls));
  quizHook();
  if(filters.length)_cmdRc=null;   // 파이프라인의 종료 상태는 마지막 명령(필터)의 것 — 앞 명령이 setRc() 로 정한 값은 버린다
  // grep 이 마지막 필터면 일치 행이 없을 때 1 (bash 와 동일) — 그 외에는 오류 출력 여부
  const lastF=filters[filters.length-1];
  if(lastF&&/^e?grep$/.test(lastF.cmd)&&!lastF.args.some(x=>/^-[a-zA-Z]*c/.test(x))&&!lines.length)return 1;
  return _errSeen?1:0;
}

function rc(input){
  input=input.trim();
  if(!input)return;
  if(pagerActive){pagerNext();return;}
  hist.push(input);hidx=hist.length;
  apc(input);

  // 2>&1, 2>/dev/null 은 의미 없이 허용
  const cleaned=input.replace(/\s+2>(&1|\/dev\/null)(?=\s|$)/g,'');
  const chain=splitChain(cleaned);
  if(chain.length>1&&!chain[chain.length-1].text&&chain[chain.length-1].op===';')chain.pop(); // 끝의 ; 허용
  const bad=chain.find(s=>!s.text);
  if(bad){
    ap(`bash: syntax error near unexpected token \`${bad.op||chain[chain.indexOf(bad)+1]?.op||';'}'`,'er');
    _lastRc=2;return;
  }
  if(chain.length===1){_lastRc=runOne(chain[0].text,input);return;}
  // cmd1 ; cmd2  →  순서대로 / cmd1 && cmd2 → 앞이 성공(0)일 때만 / cmd1 || cmd2 → 앞이 실패일 때만
  for(const seg of chain){
    if(seg.op==='&&'&&_lastRc!==0)continue;
    if(seg.op==='||'&&_lastRc===0)continue;
    _lastRc=runOne(seg.text,seg.text);
  }
}

/* ───────────────────────────────────────────
   키보드 이벤트
─────────────────────────────────────────── */
document.getElementById('ci').addEventListener('keydown',e=>{
  if(e.key==='Enter'){
    if(pagerActive)pagerNext();
    else{rc(e.target.value);e.target.value='';}
  }else if(e.key==='ArrowUp'){
    e.preventDefault();
    if(hidx>0){hidx--;e.target.value=hist[hidx]||'';}
  }else if(e.key==='ArrowDown'){
    e.preventDefault();
    if(hidx<hist.length-1){hidx++;e.target.value=hist[hidx]||'';}
    else{hidx=hist.length;e.target.value='';}
  }else if(e.key==='Tab'){
    e.preventDefault();
    const val=e.target.value.trim(),parts=val.split(/\s+/);
    if(parts.length>=1){
      const partial=parts[parts.length-1];
      const baseDir=partial.includes('/')?partial.split('/').slice(0,-1).join('/')||'/':'';
      const base=rp(baseDir||''),frag=partial.split('/').pop();
      let matches=(FS[base]||[]).filter(x=>x.startsWith(frag));
      // 첫 단어(경로 아님)는 명령어 이름 완성
      if(parts.length===1&&!partial.includes('/')&&frag)matches=Object.keys(CMDS).filter(x=>x.startsWith(frag)&&!x.startsWith('_'));
      if(matches.length===1){
        parts[parts.length-1]=(baseDir?baseDir+'/':'')+matches[0];
        e.target.value=parts.join(' ');
      }else if(matches.length>1){apc(val);ap(matches.join('   '));}
    }
  }else if(e.ctrlKey&&e.key==='l'){e.preventDefault();CMDS.clear();}
  else if(e.ctrlKey&&e.key==='c'){
    ap('^C','mu');e.target.value='';
    if(pagerActive)pagerQuit();
    if(activeTailTid){clearInterval(activeTailTid);activeTailTid=null;ap('(tail -f 종료)','mu');}
  }
  else if(e.key===' '&&pagerActive){e.preventDefault();pagerNext();}
  else if(e.key==='q'&&pagerActive){e.preventDefault();pagerQuit();}
});

// Esc: 퀴즈 목록 닫기 / 마우스로 힌트 버튼을 누른 뒤에는 입력창으로 포커스 복귀 (키보드 조작 시에는 버튼에 포커스 유지)
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&typeof QuizUI!=='undefined'&&QuizUI.isListOpen())QuizUI.closeList();
});
document.addEventListener('click',e=>{
  if(e.detail>0&&e.target&&e.target.closest&&e.target.closest('.hb button'))_focus('ci');
});

/* ───────────────────────────────────────────
   초기 화면
─────────────────────────────────────────── */
apl([
  'SUSE Linux Enterprise Server 15 SP4',
  `Kernel 5.14.21-150400.24.81-default (${AP_HOST})`,
  'Last login: Mon May 05 18:31:02 2026 from 10.10.1.10',
],'mu');
apl([
  '',
  `SAP BASIS TRAINING TERMINAL ${APP_VERSION} — AP Server Simulator`,
  `SID: S4H  |  Instance: D00  |  Host: ${AP_HOST}  |  User: ${user}`,
  'SAP System Status: RUNNING  |  SLES 15 SP4  |  Kernel 793',
  '',
  `퀴즈: ${QUIZZES.length}개 시나리오 (우상단 📝 퀴즈 버튼)  |  'help' 로 명령어 목록`,
  '',
],'in');
up();
