// © 2026 Andrianna Mitchell. All rights reserved. Part of Synwoven; see LICENSE.
// Lab: Logic Dungeon (switch, truth table and equivalence rooms).
// ---------- logic dungeon ----------
const LD={i:0,cleared:+load('bq-dg',0)||0,sw:[false,false,false],tt:[null,null,null,null],eq:null,won:false};
LD.i=Math.min(LD.cleared,ROOMS.length-1);
const TF=b=>b?'T':'F';
function ldRender(){
  $('ldDoors').innerHTML=ROOMS.map((r,i)=>`<button type="button" data-d="${i}" class="door${i<LD.cleared?' open':''}${i===LD.i?' cur':''}${r.boss?' bossd':''}"${i>LD.cleared?' disabled':''} aria-label="Room ${i+1}${i<LD.cleared?', cleared':i>LD.cleared?', locked':''}">${r.boss?'Boss':i+1}</button>`).join('');
  const r=ROOMS[LD.i];let body='';
  if(r.t==='switch')body=`<p class="note">Flip the switches so the expression is true, then try the door.</p><div class="sws">${r.v.map((v,k)=>`<button type="button" class="sw${LD.sw[k]?' on':''}" data-sw="${k}"><b>${v}</b><span>${LD.sw[k]?'TRUE':'FALSE'}</span></button>`).join('')}</div>`;
  else if(r.t==='truth')body=`<p class="note">Fill in the output column. Tap each cell to switch between T and F.</p><table class="tt"><thead><tr>${r.v.map(v=>`<th>${v}</th>`).join('')}<th>${esc(r.x)}</th></tr></thead><tbody>${[0,1,2,3].map(k=>{const a=!!(k&2),b=!!(k&1);return `<tr><td>${TF(a)}</td><td>${TF(b)}</td><td><button type="button" class="tv" data-tt="${k}">${LD.tt[k]===null?'?':TF(LD.tt[k])}</button></td></tr>`}).join('')}</tbody></table>`;
  else{if(!LD.eq)LD.eq=shuffle(r.o.map((t,k)=>({t,k})));body=`<p class="note">Which expression is equivalent? Choose the key that fits the lock.</p><div class="ans">${LD.eq.map((o,k)=>`<button type="button" data-eq="${k}"><span class="k">${k+1}</span><span class="lx">${esc(o.t)}</span></button>`).join('')}</div>`}
  $('ldRoom').innerHTML=`<div class="tag">${r.boss?'Boss door':'Room '+(LD.i+1)} of ${ROOMS.length}${LD.i<LD.cleared?' · cleared':''}</div><p class="lx big">${esc(r.x)}</p>${body}
    <div class="go" style="margin-top:14px">${r.t!=='equiv'?'<button type="button" class="btn" id="ldTry">Try the door</button>':''}<button type="button" class="ghost" id="ldTip">Hint</button></div>
    <p class="note" id="ldTipT" hidden>${esc(r.tip)}</p><p id="ldMsg" style="min-height:24px;margin:12px 0 0"></p>`}
function ldGo(i){LD.i=i;LD.sw=[false,false,false];LD.tt=[null,null,null,null];LD.eq=null;ldRender()}
function ldWin(){const i=LD.i,r=ROOMS[i],first=award(r.id,100);if(i+1>LD.cleared){LD.cleared=i+1;put('bq-dg',LD.cleared)}
  ldRender();$('ldMsg').innerHTML=`<b class="right">${r.boss?'The boss door swings open. The dungeon is cleared!':'The door unlocks!'}</b>${first?' +100 XP':''} ${i+1<ROOMS.length?'<button type="button" class="ghost" id="ldNext">Next room</button>':''}`;
  const n=$('ldNext');if(n)n.onclick=()=>ldGo(i+1)}
$('ldDoors').onclick=e=>{const b=e.target.closest('[data-d]');if(b&&!b.disabled)ldGo(+b.dataset.d)};
$('ldRoom').onclick=e=>{const b=e.target.closest('button');if(!b)return;const r=ROOMS[LD.i],d=b.dataset;
  if(d.sw!==undefined){LD.sw[+d.sw]=!LD.sw[+d.sw];ldRender()}
  else if(d.tt!==undefined){const k=+d.tt;LD.tt[k]=LD.tt[k]===null?true:LD.tt[k]?false:null;ldRender()}
  else if(b.id==='ldTip'){$('ldTipT').hidden=!$('ldTipT').hidden}
  else if(d.eq!==undefined){if(LD.eq[+d.eq].k===0)ldWin();else{b.classList.add('bad');$('ldMsg').innerHTML='<span class="wrong">That key does not fit. Those expressions are not equivalent for every input.</span>'}}
  else if(b.id==='ldTry'){
    if(r.t==='switch'){if(r.f(...LD.sw.slice(0,r.v.length)))ldWin();else $('ldMsg').innerHTML=`<span class="wrong">Still locked: with ${r.v.map((v,k)=>v+' = '+TF(LD.sw[k])).join(', ')} the expression is false.</span>`}
    else{if(LD.tt.includes(null)){$('ldMsg').innerHTML='<span class="wrong">Fill in every row first.</span>';return}
      const wrong=BQ_PUZZLES.checkTruth(r.f,LD.tt).wrongRows.length;
      if(!wrong)ldWin();else $('ldMsg').innerHTML=`<span class="wrong">Still locked: ${wrong} row${wrong>1?'s are':' is'} wrong.</span>`}}};
