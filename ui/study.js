// © 2026 Andrianna Mitchell. All rights reserved. Part of Synwoven; see LICENSE.
// Study tools: study deck, vocabulary (glossary, flashcards, matching), interview prep, My questions.
// ---------- study deck ----------
const topicOpts=all=>(all?'<option value="">All topics</option>':'')+Object.entries(CATS).map(([k,[n]])=>`<option value="${k}">${esc(n)}</option>`).join('');
$('dc').innerHTML=topicOpts(1);
function renderDeck(){const s=$('dq').value.trim().toLowerCase(),c=$('dc').value,Q=allQ();
  const list=Q.filter(q=>(!c||q.c===c)&&(!s||[q.q,q.code,q.e,...(q.o||[]),...(q.lines||[]),...(q.items||[]),...(q.pairs||[]).flat()].join(' ').toLowerCase().includes(s)));
  $('dn').textContent=`${list.length} of ${Q.length} questions`;
  $('deck').innerHTML=list.length?list.map(q=>card(q)).join(''):'<p class="note">No questions match that search.</p>'}
$('dq').oninput=renderDeck;$('dc').onchange=renderDeck;

// ---------- vocabulary ----------
let vv=0,fc={list:[],i:0,back:false},M=null;
$('vc').innerHTML=topicOpts(1);
seg('sVview',[[0,'Glossary'],[1,'Flashcards'],[2,'Match game']],v=>vv===v,v=>{vv=v;renderVocab()});
function vList(){const s=$('vq').value.trim().toLowerCase(),c=$('vc').value,out=[];
  for(const [k,l] of Object.entries(vocabLists()))if(!c||k===c)for(const x of l)if(!s||(x.t+' '+x.d).toLowerCase().includes(s))out.push({...x,k});return out}
function renderVocab(){
  const list=vList(),total=Object.values(vocabLists()).reduce((a,l)=>a+l.length,0);
  $('vn').textContent=`${list.length} of ${total} terms`;
  if(!list.length){$('vBody').innerHTML='<p class="note">No terms match that search.</p>';return}
  if(vv===0){const by={};for(const x of list)(by[x.k]??=[]).push(x);
    $('vBody').innerHTML='<div class="gl">'+Object.entries(by).map(([k,l])=>`<h3>${esc(CATS[k][0])}</h3><dl>${l.map(x=>`<dt>${esc(x.t)}</dt><dd>${esc(x.d)}</dd>`).join('')}</dl>`).join('')+'</div>'}
  else if(vv===1){fc={list:shuffle(list),i:0,back:false};
    $('vBody').innerHTML='<button type="button" class="fc" id="fcCard" aria-live="polite"></button><div class="row" style="margin-top:0"><span class="note" id="fcN"></span><div class="go"><button type="button" class="ghost" id="fcP">Previous</button><button type="button" class="btn" id="fcF">Flip</button><button type="button" class="ghost" id="fcX">Next</button></div></div><p class="note">Tap the card or press Space to flip. Arrow keys move between cards.</p>';
    $('fcCard').onclick=fcFlip;$('fcF').onclick=fcFlip;$('fcP').onclick=()=>fcMove(-1);$('fcX').onclick=()=>fcMove(1);drawFc()}
  else matchNew(list)}
function drawFc(){const x=fc.list[fc.i],c=$('fcCard');if(!c)return;c.classList.toggle('flipped',fc.back);
  c.innerHTML=fc.back?`<span><span class="side">Definition · ${esc(x.t)}</span><span class="def">${esc(x.d)}</span></span>`:`<span><span class="side">${esc(CATS[x.k][0])}</span><span class="term">${esc(x.t)}</span></span>`;
  $('fcN').textContent=`Card ${fc.i+1} of ${fc.list.length}`}
function fcFlip(){fc.back=!fc.back;drawFc()}
function fcMove(d){if(!fc.list.length)return;fc.i=(fc.i+d+fc.list.length)%fc.list.length;fc.back=false;drawFc()}
$('vq').oninput=renderVocab;$('vc').onchange=renderVocab;

function matchNew(list){
  if(M&&M.timer)clearInterval(M.timer);
  const uniq=[],seen=new Set();for(const x of shuffle(list))if(!seen.has(x.t.toLowerCase())){seen.add(x.t.toLowerCase());uniq.push(x)}
  const pairs=uniq.slice(0,6);
  if(pairs.length<2){$('vBody').innerHTML='<p class="note">Pick a broader search to play. Matching needs at least 2 terms.</p>';return}
  M={pairs,left:shuffle(pairs.map((p,i)=>i)),right:shuffle(pairs.map((p,i)=>i)),sel:null,done:new Set(),miss:0,start:0,timer:null};
  $('vBody').innerHTML=`<div class="mhud"><span>Match each term to its definition</span><span><span id="mT">0.0</span>s · <span id="mM">0</span> mistakes</span><button type="button" class="ghost" id="mNew">New round</button></div>
  <div class="mt"><div id="mL">${M.left.map(i=>`<button type="button" class="t" data-i="${i}">${esc(pairs[i].t)}</button>`).join('')}</div><div id="mR">${M.right.map(i=>`<button type="button" data-i="${i}">${esc(pairs[i].d)}</button>`).join('')}</div></div>
  <p class="note" id="mOut">Tap a term, then tap its definition.${mbest?` Best time: ${mbest.toFixed(1)}s.`:''}</p>`;
  $('mNew').onclick=()=>matchNew(vList());
  $('mL').onclick=e=>{const b=e.target.closest('button');if(!b||b.disabled)return;
    if(!M.start){M.start=Date.now();M.timer=setInterval(()=>{const t=$('mT');if(t)t.textContent=((Date.now()-M.start)/1000).toFixed(1);else clearInterval(M.timer)},100)}
    for(const x of $('mL').children)x.classList.remove('sel');b.classList.add('sel');M.sel=+b.dataset.i};
  $('mR').onclick=e=>{const b=e.target.closest('button');if(!b||b.disabled)return;
    if(M.sel===null){$('mOut').textContent='Tap a term first, then its definition.';return}
    const L=$('mL').querySelector(`[data-i="${M.sel}"]`);
    if(+b.dataset.i===M.sel){M.done.add(M.sel);for(const x of [L,b]){x.classList.remove('sel');x.classList.add('ok','done');x.disabled=true}M.sel=null;
      if(M.done.size===M.pairs.length){clearInterval(M.timer);const t=(Date.now()-M.start)/1000,nb=M.miss===0&&(!mbest||t<mbest);if(nb){mbest=t;put('bq-mt',t)}
        $('mOut').innerHTML=`<b>All matched in ${t.toFixed(1)}s with ${M.miss} mistake${M.miss===1?'':'s'}.</b> ${nb?'New best time!':mbest?`Best: ${mbest.toFixed(1)}s (no mistakes).`:'Get a round with no mistakes to set a best time.'}`}}
    else{M.miss++;$('mM').textContent=M.miss;b.classList.add('bad');setTimeout(()=>b.classList.remove('bad'),450)}};
}

// ---------- interview prep ----------
const iv={cur:null,deck:[]};
$('ic').innerHTML='<option value="">All topics</option>'+Object.entries(CATS).filter(([k])=>INTERVIEW.some(x=>x.c===k)).map(([k,[n]])=>`<option value="${k}">${esc(n)}</option>`).join('');
function ivNext(){const c=$('ic').value,pool=INTERVIEW.map((x,i)=>i).filter(i=>!c||INTERVIEW[i].c===c);
  if(!iv.deck.length||iv.c!==c){iv.deck=shuffle(pool);iv.c=c}
  if(iv.deck[0]===iv.cur&&iv.deck.length>1)iv.deck.push(iv.deck.shift());
  iv.cur=iv.deck.shift();const {c:k,q:p}=INTERVIEW[iv.cur];
  $('iTag').textContent=CATS[k][0];$('iQ').textContent=p;$('iA').value='';$('iOut').hidden=true;$('iReveal').hidden=false}
function ivStat(){const n=Object.keys(ivDone).length;$('iStat').textContent=`${n} of ${INTERVIEW.length} prompts practiced`}
function ivScore(){const {pts,id:ivId}=INTERVIEW[iv.cur],n=[...$('iKp').querySelectorAll('input:checked')].length;
  $('iScore').textContent=`You covered ${n} of ${pts.length} key points`;ivDone[ivId]=Math.max(ivDone[ivId]||0,n);put('bq-i',ivDone);ivStat()}
$('iReveal').onclick=()=>{const {pts,model}=INTERVIEW[iv.cur];
  $('iKp').innerHTML=pts.map((p,i)=>`<li><label><input type="checkbox" data-i="${i}"><span>${esc(p)}</span></label></li>`).join('');
  $('iModel').textContent=model;$('iOut').hidden=false;$('iReveal').hidden=true;ivScore()};
$('iKp').onchange=ivScore;$('iNext').onclick=ivNext;$('ic').onchange=ivNext;

// ---------- my questions ----------
$('qC').innerHTML=topicOpts(0);$('vC2').innerHTML=topicOpts(0);
const saveMine=()=>put('bq-c',mine);
const flash=(id,t)=>{$(id).textContent=t;setTimeout(()=>{if($(id).textContent===t)$(id).textContent=''},3000)};
$('fQ').onsubmit=e=>{e.preventDefault();const v=id=>$(id).value.trim();
  const o=[v('qA'),v('qW1'),v('qW2'),v('qW3')].filter(Boolean);
  if(new Set(o.map(x=>x.toLowerCase())).size!==o.length){flash('qMsg','Each answer choice needs to be different.');return}
  mine.q.push({id:'c-'+Date.now(),c:$('qC').value,d:+$('qD').value,q:v('qQ'),code:$('qCode2').value.replace(/\s+$/,''),o,e:v('qE')});saveMine();
  for(const id of ['qQ','qCode2','qA','qW1','qW2','qW3','qE'])$(id).value='';flash('qMsg','Question added. It is now in the game and study deck.');renderMine()};
$('fV').onsubmit=e=>{e.preventDefault();mine.v.push({id:Date.now(),c:$('vC2').value,t:$('vT').value.trim(),d:$('vD').value.trim()});saveMine();
  $('vT').value=$('vD').value='';flash('vMsg','Term added to the glossary, flashcards and game.');renderMine()};
function renderMine(){
  const items=mine.q.map(x=>({k:'q',id:x.id,c:x.c,txt:x.q,lbl:'Question'})).concat(mine.v.map(x=>({k:'v',id:x.id,c:x.c,txt:x.t,lbl:'Term'})));
  $('mineList').innerHTML=items.length?items.map(x=>`<div class="item"><span><b>${x.lbl}</b> · ${esc(CATS[x.c]?.[0]||x.c)}<br>${esc(x.txt)}</span><button type="button" class="ghost" data-k="${x.k}" data-id="${esc(x.id)}">Delete</button></div>`).join(''):'<p class="note">Nothing added yet. Your questions and terms will be listed here.</p>'}
$('mineList').onclick=e=>{const b=e.target.closest('button[data-k]');if(!b)return;
  (mine.del??=[]).push(String(b.dataset.id));if(b.dataset.k==='q')mine.q=mine.q.filter(x=>String(x.id)!==b.dataset.id);else mine.v=mine.v.filter(x=>String(x.id)!==b.dataset.id);saveMine();renderMine()};
$('bkCopy').onclick=async()=>{const t=JSON.stringify(mine);$('bk').value=t;$('bk').select();
  try{await navigator.clipboard.writeText(t);flash('bkMsg','Backup copied to your clipboard.')}catch(e){flash('bkMsg','Backup text is selected above. Copy it with Ctrl+C or Cmd+C.')}};
$('bkImp').onclick=()=>{const t=$('bk').value;if(t.length>BQ_PROGRESS.LIMITS.importChars){flash('bkMsg','That backup is too large to import.');return}
  let d;try{d=JSON.parse(t)}catch(e){flash('bkMsg','That text is not a valid backup.');return}
  // Validated with the same schema as saved progress: unknown topics, wrong types and oversized text are dropped.
  const C=BQ_PROGRESS.sanitize({'bq-c':d},Object.keys(CATS))['bq-c']||{q:[],v:[]};let n=0;
  for(const x of C.q)if(!mine.q.some(y=>String(y.id)===String(x.id))){mine.q.push(x);n++}
  for(const x of C.v)if(!mine.v.some(y=>String(y.id)===String(x.id))){mine.v.push(x);n++}
  saveMine();renderMine();flash('bkMsg',`Imported ${n} item${n===1?'':'s'}.`)};
