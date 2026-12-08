// © 2026 Andrianna Mitchell. All rights reserved. Part of Synwoven; see LICENSE.
// Lab: Code Builder. Player code runs in workers started inside an isolated, sandboxed frame (runner.html, opaque
// origin, no network except the pinned Python runtime). The workers are also locked down, receive only the test inputs
// (never the expected answers), and pass or fail is decided outside the sandbox by engine/grader.js.
// ---------- code builder ----------
let cbI=0,cbCode=load('bq-code',{}),cbLang=load('bq-cbl','js')==='py'?'py':'js',cbWorker=null,cbRunId=0,cbKill=null;
const PY_BASE=new URL((typeof window!=='undefined'&&window.BQ_PYODIDE)||'https://cdn.jsdelivr.net/pyodide/v0.27.7/full/',location.href).href;
const cbList=()=>CODE.map((c,i)=>i).filter(i=>cbLang==='js'||CODE_PY[CODE[i].fn]);
const cbV=()=>{const c=CODE[cbI],p=CODE_PY[c.fn];return cbLang==='py'&&p?{fn:p.fn,prompt:p.prompt,starter:p.starter,hint:p.hint,key:'py:'+p.fn,mid:c.id+'-py'}:{fn:c.fn,prompt:c.prompt,starter:c.starter,hint:c.hint,key:c.fn,mid:c.id}};
seg('sCbL',[['js','JavaScript'],['py','Python']],v=>cbLang===v,v=>{cbLang=v;put('bq-cbl',v);if(!cbList().includes(cbI))cbI=cbList()[0];cbShow()});
function cbOpts(){$('cbSel').innerHTML=cbList().map(i=>{const c=CODE[i],s=cbLang==='py'?mastered[c.id+'-py']:mastered[c.id];return `<option value="${i}">${s?'Solved · ':''}${esc(c.title)} · ${esc(CATS[c.c][0])}</option>`}).join('');$('cbSel').value=cbI;
  const L=cbList(),n=L.filter(i=>mastered[cbLang==='py'?CODE[i].id+'-py':CODE[i].id]).length;$('cbProg').textContent=`${n} of ${L.length} solved in ${cbLang==='py'?'Python':'JavaScript'}`}
function cbCancel(){cbRunId++;clearTimeout(cbKill);if(cbWorker){cbWorker.terminate();cbWorker=null}
  if(PYW.busy){const w=PYW.w;PYW={w:null,ready:false,loading:null,busy:0};if(w)w.terminate()}}

// ---------- isolated runner frame ----------
// Falls back to locked workers in this page only if the frame cannot start (for example, a host that blocks frames).
const CBR={frame:null,ready:null,ok:false,n:0,map:new Map(),onReady:null};
function cbRunner(){if(CBR.ready)return CBR.ready;
  CBR.ready=new Promise(res=>{let f;try{f=document.createElement('iframe');f.setAttribute('sandbox','allow-scripts');f.src='runner.html';f.hidden=true;f.tabIndex=-1;f.title='Code runner';f.setAttribute('aria-hidden','true');document.body.appendChild(f);CBR.frame=f}catch(e){res(false);return}
    const to=setTimeout(()=>{CBR.ok=false;res(false)},5000);CBR.onReady=()=>{clearTimeout(to);CBR.ok=true;res(true)}});
  return CBR.ready}
window.addEventListener('message',e=>{if(!CBR.frame||e.source!==CBR.frame.contentWindow)return;const d=e.data;if(!d||typeof d!=='object')return;
  if(d.ready===true){if(CBR.onReady)CBR.onReady();return}
  const p=CBR.map.get(d.wid);if(!p)return;
  if(d.error&&typeof d.error==='object'){if(p.onerror)p.onerror({message:String(d.error.message||''),lineno:+d.error.lineno||0,preventDefault(){}})}
  else if(p.onmessage)p.onmessage({data:d.data})});
async function cbMakeWorker(src){
  if(await cbRunner()){const wid=++CBR.n,post=m=>CBR.frame.contentWindow.postMessage(m,'*');
    const p={onmessage:null,onerror:null,isolated:true,postMessage:data=>post({op:'post',wid,data}),terminate:()=>{if(CBR.map.delete(wid))post({op:'kill',wid})}};
    CBR.map.set(wid,p);post({op:'spawn',wid,src});return p}
  const url=URL.createObjectURL(new Blob([src],{type:'text/javascript'}));const w=new Worker(url);setTimeout(()=>URL.revokeObjectURL(url),10000);return w}
function cbShow(){cbCancel();if(!cbList().includes(cbI))cbI=cbList()[0];const c=CODE[cbI],v=cbV();cbOpts();
  $('cbTag').textContent=`${c.kind==='Translate'?'Code Translator':'Code Builder'} · ${cbLang==='py'?'Python':'JavaScript'} · ${CATS[c.c][0]}`;
  $('cbTitle').textContent=c.title.replace(/ \(from Python\)$/,'');$('cbPrompt').textContent=v.prompt;
  $('cbSrcW').hidden=!c.source;$('cbSrcL').textContent=c.from?c.from+' version':'';$('cbSrc').textContent=c.source||'';
  const sv=cbCode[v.key];$('cbEd').value=sv==null?v.starter:typeof sv==='string'?sv:sv.c;$('cbEd').dataset.lang=cbLang;
  $('cbHint').hidden=true;$('cbHint').textContent=v.hint;$('cbRes').innerHTML='';$('cbLog').hidden=true}
$('cbSel').onchange=()=>{cbI=+$('cbSel').value;cbShow()};
$('cbEd').oninput=()=>{cbCode[cbV().key]={c:$('cbEd').value,u:Date.now()};put('bq-code',cbCode)};
$('cbEd').onkeydown=e=>{if(e.key==='Tab'&&!e.shiftKey){e.preventDefault();const t=e.target,s=t.selectionStart;t.setRangeText(cbLang==='py'?'    ':'  ',s,t.selectionEnd,'end');t.dispatchEvent(new Event('input'))}};
$('cbReset').onclick=()=>{cbCancel();const v=cbV();cbCode[v.key]={c:v.starter,u:Date.now()};put('bq-code',cbCode);$('cbEd').value=v.starter;$('cbRes').innerHTML='';$('cbLog').hidden=true};
$('cbHintB').onclick=()=>{$('cbHint').hidden=!$('cbHint').hidden};
$('cbNext').onclick=()=>{const L=cbList();cbI=L[(L.indexOf(cbI)+1)%L.length];cbShow()};

// Locks down a worker: no network, storage, nested workers or further script loading.
const CB_LOCK=`(()=>{const deny=['fetch','XMLHttpRequest','WebSocket','EventSource','importScripts','indexedDB','caches','BroadcastChannel','Worker','SharedWorker','WebTransport','Request','RTCPeerConnection','sendBeacon'];
let o=self;while(o&&o!==Object.prototype){for(const k of deny){if(Object.prototype.hasOwnProperty.call(o,k)){try{Object.defineProperty(o,k,{value:undefined,writable:false,configurable:false})}catch(e){}}}o=Object.getPrototypeOf(o)}})();`;
const capS=(s,n)=>{s=String(s??'');return s.length>n?s.slice(0,n)+'…':s};
function cbValid(d,n){if(!d||typeof d!=='object')return null;const logs=Array.isArray(d.logs)?d.logs.slice(0,50).map(x=>capS(x,300)):[];
  if(typeof d.err==='string')return {err:capS(d.err,500),logs};
  if(!Array.isArray(d.res)||d.res.length!==n)return null;
  return {res:d.res.map(r=>({g:typeof(r&&r.g)==='string'?r.g.slice(0,20000):''})),logs}}
function cbShowResult(d,c,v){
  if(!d){$('cbRes').innerHTML='<p class="wrong">The code runner sent back an unexpected result. Try running again.</p>';return}
  if(d.logs.length){$('cbLog').hidden=false;$('cbLog').textContent=d.logs.join('\n')}
  if(d.err){$('cbRes').innerHTML=`<p class="wrong"><b>Error:</b> ${esc(d.err)}</p>`;return}
  d.res.forEach((r,i)=>{r.ok=BQ_GRADER.matches(r.g,c.tests[i][1]);r.g=capS(r.g,400)});
  const pass=d.res.filter(r=>r.ok).length,all=pass===c.tests.length,first=all&&award(v.mid,200);
  const show=a=>cbLang==='py'?JSON.stringify(a).replace(/\btrue\b/g,'True').replace(/\bfalse\b/g,'False').replace(/\bnull\b/g,'None'):JSON.stringify(a);
  $('cbRes').innerHTML=`<p class="${all?'right':'wrong'}"><b>${pass} of ${c.tests.length} tests passed.</b> ${all?(first?'Challenge solved, +200 XP!':'Solved again. Nice.'):'Check the failing cases below.'}</p><ul class="tests">${d.res.map((r,i)=>`<li class="${r.ok?'ok':'bad'}"><code>${esc(v.fn)}(${esc(c.tests[i][0].map(show).join(', '))})</code><span>Expected <code>${esc(show(c.tests[i][1]))}</code>, got <code>${esc(cbLang==='py'?r.g.replace(/\btrue\b/g,'True').replace(/\bfalse\b/g,'False').replace(/\bnull\b/g,'None'):r.g)}</code></span></li>`).join('')}</ul>`;
  if(all)cbOpts()}
$('cbRun').onclick=()=>{cbLang==='py'?cbRunPy():cbRunJs()};

async function cbRunJs(){cbCancel();const id=cbRunId,c=CODE[cbI],v=cbV(),code=$('cbEd').value;
  const pre=CB_LOCK+'\nconst __bq=(()=>{const p=self.postMessage.bind(self);try{Object.defineProperty(self,"postMessage",{value:undefined,writable:false,configurable:false})}catch(e){}return Object.freeze({post:p})})();\nconst __logs=[];console.log=(...a)=>{if(__logs.length<50)__logs.push(a.map(x=>typeof x==="string"?x:JSON.stringify(x)).join(" "))};\n';
  const post=`\n;self.__f=(typeof ${v.fn}==="function")?${v.fn}:undefined;
const __canon=x=>JSON.stringify(x,(k,v)=>v&&typeof v==="object"&&!Array.isArray(v)?Object.keys(v).sort().reduce((o,k)=>(o[k]=v[k],o),{}):v);
self.onmessage=e=>{if(!self.__f){__bq.post({err:"Could not find a function named ${v.fn}. Keep the name from the starter code.",logs:__logs});return}
const res=e.data.map(a=>{try{const g=self.__f(...JSON.parse(JSON.stringify(a)));const gs=__canon(g);return {g:gs===undefined?"undefined":gs}}catch(err){return {g:"Error: "+(err&&err.message)}}});__bq.post({res,logs:__logs})};`;
  $('cbRes').innerHTML='<p class="note">Running tests…</p>';$('cbLog').hidden=true;
  let w;try{w=await cbMakeWorker(pre+code+post)}catch(err){if(id===cbRunId)$('cbRes').innerHTML='<p class="wrong">This browser blocked the code runner.</p>';return}
  if(id!==cbRunId){w.terminate();return}
  cbWorker=w;
  const done=()=>{clearTimeout(cbKill);w.terminate();if(cbWorker===w)cbWorker=null};
  cbKill=setTimeout(()=>{if(id!==cbRunId)return;done();$('cbRes').innerHTML='<p class="wrong"><b>Your code took too long.</b> Check for an infinite loop, like a loop whose counter never changes.</p>'},2500);
  w.onerror=ev=>{ev.preventDefault();if(id!==cbRunId)return;done();const pl=pre.split('\n').length-1;$('cbRes').innerHTML=`<p class="wrong"><b>Error${ev.lineno>pl?' on line '+(ev.lineno-pl):''}:</b> ${esc(capS((ev.message||'').replace(/^Uncaught /,''),400))}</p>`};
  w.onmessage=ev=>{if(id!==cbRunId)return;done();cbShowResult(cbValid(ev.data,c.tests.length),c,v)};
  w.postMessage(c.tests.map(t=>t[0]))}

// Python runs in one long-lived worker (Pyodide loads once), restarted after a timeout.
const PY_HARNESS=`import json, sys, io, math, traceback
def _canon(x):
    if isinstance(x, bool) or x is None:
        return x
    if isinstance(x, float):
        if math.isfinite(x) and x == int(x):
            return int(x)
        return round(x, 9)
    if isinstance(x, (list, tuple)):
        return [_canon(v) for v in x]
    if isinstance(x, dict):
        return {str(k): _canon(v) for k, v in x.items()}
    return x
def _dump(x):
    try:
        return json.dumps(_canon(x), sort_keys=True, separators=(',', ':'), ensure_ascii=False)
    except Exception:
        return repr(x)
def _run():
    out = io.StringIO()
    old = sys.stdout
    sys.stdout = out
    ns = {'__name__': '__bq__'}
    try:
        try:
            exec(compile(USER_CODE, '<your code>', 'exec'), ns)
        except SyntaxError as e:
            return {'err': f'Line {e.lineno}: {e.msg}', 'logs': out.getvalue().splitlines()}
        except Exception as e:
            tb = [f for f in traceback.extract_tb(e.__traceback__) if f.filename == '<your code>']
            ln = f'Line {tb[-1].lineno}: ' if tb else ''
            return {'err': f'{ln}{type(e).__name__}: {e}', 'logs': out.getvalue().splitlines()}
        f = ns.get(FN_NAME)
        if not callable(f):
            return {'err': f'Could not find a function named {FN_NAME}. Keep the name from the starter code.', 'logs': out.getvalue().splitlines()}
        res = []
        for args in json.loads(TESTS_JSON):
            try:
                got = f(*json.loads(json.dumps(args)))
                g = _dump(got)
                res.append({'g': 'None' if got is None else g})
            except RecursionError:
                res.append({'g': 'Error: RecursionError (missing base case?)'})
            except Exception as e:
                res.append({'g': f'Error: {type(e).__name__}: {e}'})
        return {'res': res, 'logs': out.getvalue().splitlines()[:50]}
    finally:
        sys.stdout = old
json.dumps(_run())`;
const PY_WORKER=`let py=null;const __post=self.postMessage.bind(self);const postMessage=__post;
self.onmessage=async e=>{const m=e.data;
  if(m.init){try{importScripts(m.base+'pyodide.js');py=await loadPyodide({indexURL:m.base});
      py.runPython('import sys; sys.setrecursionlimit(400)');
      ${CB_LOCK}
      try{Object.defineProperty(self,'postMessage',{value:undefined,writable:false,configurable:false})}catch(e){}
      postMessage({ready:true})}catch(err){postMessage({fatal:String(err&&err.message||err)})}return}
  if(!py)return;
  try{py.globals.set('USER_CODE',m.code);py.globals.set('FN_NAME',m.fn);py.globals.set('TESTS_JSON',m.tests);
    const out=py.runPython(m.harness);postMessage({id:m.id,data:JSON.parse(out)})}
  catch(err){postMessage({id:m.id,data:{err:String(err&&err.message||err).split('\\n').slice(-2).join(' '),logs:[]}})}};`;
let PYW={w:null,ready:false,loading:null,busy:0};
function pyEnsure(){if(PYW.ready)return Promise.resolve();if(PYW.loading)return PYW.loading;
  PYW.loading=new Promise(async(ok,fail)=>{let w;try{w=await cbMakeWorker(PY_WORKER)}catch(e){PYW.loading=null;fail('This browser blocked the Python runner.');return}
    PYW.w=w;const t=setTimeout(()=>{w.terminate();PYW={w:null,ready:false,loading:null,busy:0};fail('Python took too long to load. Check your internet connection and try again.')},60000);
    w.onmessage=ev=>{const d=ev.data||{};if(d.ready){clearTimeout(t);PYW.ready=true;PYW.loading=null;ok()}else if(d.fatal){clearTimeout(t);w.terminate();PYW={w:null,ready:false,loading:null,busy:0};fail('Python could not load here: '+capS(d.fatal,200))}};
    w.onerror=ev=>{ev.preventDefault();clearTimeout(t);w.terminate();PYW={w:null,ready:false,loading:null,busy:0};fail('Python could not load in this browser.')};
    w.postMessage({init:true,base:PY_BASE})});
  return PYW.loading}
async function cbRunPy(){cbCancel();const id=cbRunId,c=CODE[cbI],v=cbV(),code=$('cbEd').value;$('cbLog').hidden=true;
  if(!PYW.ready)$('cbRes').innerHTML='<p class="note">Loading Python. The first time takes a while (about 10 MB); after that it is instant.</p>';
  try{await pyEnsure()}catch(msg){if(id===cbRunId)$('cbRes').innerHTML=`<p class="wrong">${esc(String(msg))} JavaScript challenges still work.</p>`;return}
  if(id!==cbRunId)return;
  $('cbRes').innerHTML='<p class="note">Running tests…</p>';const w=PYW.w,rid=id;PYW.busy=rid;
  cbKill=setTimeout(()=>{if(rid!==cbRunId)return;w.terminate();PYW={w:null,ready:false,loading:null,busy:0};$('cbRes').innerHTML='<p class="wrong"><b>Your code took too long.</b> Check for an infinite loop. Python will restart on your next run.</p>'},5000);
  w.onmessage=ev=>{const d=ev.data||{};if(d.id!==rid||rid!==cbRunId)return;clearTimeout(cbKill);PYW.busy=0;cbShowResult(cbValid(d.data,c.tests.length),c,v)};
  w.postMessage({id:rid,code,fn:v.fn,tests:JSON.stringify(c.tests.map(t=>t[0])),harness:PY_HARNESS})}
