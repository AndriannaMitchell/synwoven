// © 2026 Andrianna Mitchell. All rights reserved. Part of Synwoven; see LICENSE.
// Play tab: topic picker, settings, daily challenge, tabs, the game loop, scoring and results.
// ---------- start screen ----------
const cfg={sel:new Set(Object.keys(CATS)),types:new Set(['c','v','b','p']),diff:0,len:10,exam:0,smart:0,timed:0};
function seg(id,vals,get,set){const el=$(id);
  const draw=()=>{el.innerHTML=vals.map(([v,l])=>`<button type="button" aria-pressed="${get(v)}" data-v="${v}">${l}</button>`).join('')};
  el.onclick=e=>{const b=e.target.closest('button');if(!b)return;const v=isNaN(b.dataset.v)?b.dataset.v:+b.dataset.v;set(v);draw();note()};draw()}
const TYPES=[['c','Concepts'],['v','Vocabulary'],['b','Spot the bug'],['p','Puzzles']];
function typeCounts(){const inT=q=>cfg.sel.has(q.c),inD=q=>!cfg.diff||q.d===cfg.diff,vl=vocabLists();
  return {c:BASE.concat(customQ()).filter(q=>inT(q)&&inD(q)).length,v:[...cfg.sel].reduce((a,k)=>a+(vl[k].length>=4?vl[k].length:0),0),
    b:BUGQ.filter(q=>inT(q)&&inD(q)).length,p:PUZQ.filter(q=>inT(q)&&inD(q)).length}}
function effTypes(a=typeCounts()){let s=[...cfg.types].filter(t=>a[t]>0);if(!s.length)s=TYPES.map(x=>x[0]).filter(t=>a[t]>0);return new Set(s)}
function drawTypes(){const a=typeCounts(),eff=effTypes(a);
  $('sTypes').innerHTML=TYPES.map(([v,l])=>`<button type="button" data-v="${v}" aria-pressed="${eff.has(v)}"${a[v]?'':' disabled title="None for the topics you picked"'}>${l} <span class="cnt">${a[v]}</span></button>`).join('');
  const off=TYPES.filter(([v])=>!a[v]).map(x=>x[1]);
  $('typeNote').textContent=off.length&&cfg.sel.size?`${off.join(' and ')} ${off.length>1?'aren\'t':'isn\'t'} available for ${cfg.sel.size>1?'these topics':'this topic'}${cfg.diff?' at this difficulty':''}.`:''}
$('sTypes').onclick=e=>{const b=e.target.closest('button');if(!b||b.disabled)return;const v=b.dataset.v,eff=effTypes();
  if(eff.has(v)){if(eff.size>1){cfg.types=eff;cfg.types.delete(v)}}else{cfg.types=eff;cfg.types.add(v)}note()};
seg('sDiff',[[0,'All'],[1,'Easy'],[2,'Medium'],[3,'Hard']],v=>cfg.diff===v,v=>cfg.diff=v);
seg('sLen',[[10,'10'],[20,'20'],[40,'40'],[999,'All']],v=>cfg.len===v,v=>cfg.len=v);
seg('sMode',[[0,'Practice'],[1,'Exam']],v=>cfg.exam===v,v=>cfg.exam=v);
seg('sOrder',[[0,'Random'],[1,'Smart review']],v=>cfg.smart===v,v=>cfg.smart=v);
seg('sTime',[[0,'Off'],[20,'20 sec'],[10,'10 sec']],v=>cfg.timed===v,v=>cfg.timed=v);

function filtered(){
  const inT=q=>cfg.sel.has(q.c),inD=q=>!cfg.diff||q.d===cfg.diff;let out=[];
  const T=effTypes();
  if(T.has('c'))out=out.concat(BASE.concat(customQ()).filter(q=>inT(q)&&inD(q)));
  if(T.has('b'))out=out.concat(BUGQ.filter(q=>inT(q)&&inD(q)));
  if(T.has('p'))out=out.concat(PUZQ.filter(q=>inT(q)&&inD(q)));
  if(T.has('v'))out=out.concat(vocabQs().filter(inT));
  return out}
const isDue=id=>BQ_SRS.isDue(srs[id],Date.now());
function order(list){return cfg.smart?BQ_SRS.smartOrder(list,srs,Date.now(),shuffle):shuffle(list)}
function note(){drawTypes();const l=filtered(),n=l.length,d=l.filter(q=>isDue(q.id)).length,s=cfg.sel.size,T=Object.keys(CATS).length;
  $('selNote').textContent=s===T?'All topics are selected. Tap one topic to play only that topic, then tap more to add them.':s?`${s} topic${s>1?'s':''} selected: ${[...cfg.sel].map(k=>CATS[k][0]).join(', ')}. Tap a card to add or remove it.`:'No topics selected. Tap a card to choose one.';
  $('poolNote').textContent=n?`${n} questions match · ${d} due for review${effTypes().has('v')&&cfg.diff?' · difficulty skips vocabulary':''}`:'No questions match. Pick a topic or change the settings.';
  $('bStart').disabled=!n}
function renderCats(){
  const vl=vocabLists();
  $('cats').innerHTML=Object.entries(CATS).map(([k,[n,d]])=>{
    const s=topicStat(k,vl),m=s.m,p=Math.round(s.f*100),ids={length:s.n};
    return `<button type="button" class="cat" aria-pressed="${cfg.sel.has(k)}" data-k="${k}"><b>${esc(n)}</b><small>${esc(d)}</small><span class="m"><span>${s.seen} of ${s.n} attempted · ${m} mastered</span><span>${p}%</span></span><span class="meter"><i style="width:${p}%"></i></span></button>`}).join('');
  $('bAll').textContent=cfg.sel.size===Object.keys(CATS).length?'Clear topics':'Select all topics';
  note();renderDaily()}
$('cats').onclick=e=>{const b=e.target.closest('.cat');if(!b)return;const k=b.dataset.k,all=cfg.sel.size===Object.keys(CATS).length;
  if(all)cfg.sel=new Set([k]);else cfg.sel.has(k)?cfg.sel.delete(k):cfg.sel.add(k);renderCats()};
$('bAll').onclick=()=>{cfg.sel=new Set(cfg.sel.size===Object.keys(CATS).length?[]:Object.keys(CATS));renderCats()};

// ---------- daily challenge ----------
const dailySet=()=>shuffle(BASE.concat(BUGQ,PUZQ),seeded('bq'+today())).slice(0,5);
function curStreak(){return daily.last===today()||daily.last===yesterday()?daily.streak||0:0}
function renderDaily(){const s=curStreak();
  $('dailyTxt').textContent=daily.last===today()?`Done today: ${daily.right} of 5 correct. Streak: ${s} day${s===1?'':'s'}. New set tomorrow.`
    :`Five mixed questions, a new set each day. Current streak: ${s} day${s===1?'':'s'}${daily.bestStreak?` · best ${daily.bestStreak}`:''}.`;
  $('bDaily').textContent=daily.last===today()?'Replay today\'s 5':'Play today\'s 5'}
$('bDaily').onclick=()=>begin(dailySet(),{daily:1});

// ---------- tabs ----------
const VIEWS=['vStart','vGame','vEnd','vStudy','vVocab','vInterview','vMine','vSprint','vLab','vTree','vLabs','vCode','vMem','vLogic','vJournal','vViz','vCirc','vNet','vMap'];
const view=v=>{if(v!=='vCode'&&!$('vCode').hidden&&typeof cbCancel==='function')cbCancel();for(const s of VIEWS)$(s).hidden=s!==v;window.scrollTo({top:0})};
function tab(t){for(const b of document.querySelectorAll('[data-tab]'))b.setAttribute('aria-selected',b.dataset.tab===t);stopT();
  ({play:()=>{view('vStart');renderCats()},study:()=>{view('vStudy');renderDeck()},vocab:()=>{view('vVocab');renderVocab()},interview:()=>{view('vInterview');if(!iv.cur)ivNext();ivStat()},mine:()=>{view('vMine');renderMine()},sprint:()=>{view('vSprint');renderSprint()},labs:()=>{view('vLabs');renderHub()},journal:()=>{view('vJournal');renderJournal()},lab:()=>{view('vLab');labDraw()},tree:()=>{view('vTree');renderTree()},map:()=>{view('vMap');renderMap()}})[t]()}
document.querySelector('.tabs').onclick=e=>{const b=e.target.closest('[data-tab]');if(b)tab(b.dataset.tab)};

// ---------- game ----------
let G={},timer=null,tLeft=0;
function begin(list,opt={}){
  G={pool:list,cur:0,score:0,streak:0,bestStreak:0,results:[],exam:!opt.daily&&!opt.boss&&!opt.mission&&!!cfg.exam,daily:!!opt.daily,mission:opt.mission||null,boss:opt.boss||opt.fight?{hp:list.length-2,max:list.length-2,lives:3,name:opt.fight||'Legacy System'}:null,timed:opt.daily||opt.boss||opt.mission?0:cfg.timed,locked:false,order:[]};
  $('hBoss').hidden=!G.boss;bossHud();
  $('hTimeW').hidden=!G.timed;$('hS1').hidden=$('hS2').hidden=G.exam;
  $('hExam').textContent=G.mission?'Mission: '+G.mission.label:G.exam?'Exam mode: answers revealed at the end':G.daily?'Daily challenge':G.boss?'Final boss':'';
  view('vGame');mood('',G.boss?'Boss fight!':G.daily?'Daily five!':G.exam?'Good luck!':'Let\'s go!');show()}
function bossHud(){if(!G.boss)return;const b=G.boss;$('hBoss').innerHTML=`<em>${esc(b.name)}</em><span class="bhp"><i style="width:${b.hp/b.max*100}%"></i></span>${b.hp}/${b.max} · <em>Lives</em>${'♥'.repeat(Math.min(3,Math.max(0,b.lives)))}${'♡'.repeat(Math.max(0,3-b.lives))}`}
$('bStart').onclick=()=>begin(order(filtered()).slice(0,cfg.len));
$('bAgain').onclick=()=>G.mission?startMission(G.mission.id):G.boss?startBoss():G.daily?begin(dailySet(),{daily:1}):begin(order(filtered()).slice(0,cfg.len));
$('bMissed').onclick=()=>{const m=G.results.filter(r=>!r.ok).map(r=>r.q);if(m.length)begin(shuffle(m))};
$('bMenu').onclick=()=>{view('vStart');renderCats()};
$('bQuit').onclick=()=>{stopT();G.results.length?finish():(view('vStart'),renderCats())};
function mood(m,t){$('mouth').setAttribute('d',m==='bad'?'M38 60 Q50 52 62 60':m==='ok'?'M36 54 Q50 66 64 54':'M38 56 Q50 60 62 56');
  $('eyes').setAttribute('fill',m==='bad'?'#ff8a7e':'#7dfcc8');$('mouth').setAttribute('stroke',m==='bad'?'#ff8a7e':'#7dfcc8');$('say').textContent=t}
function show(){
  const q=G.pool[G.cur];G.locked=false;drawRoad();
  $('hProg').textContent=`Question ${G.cur+1} of ${G.pool.length}`;$('hScore').textContent=G.score;$('hStreak').textContent=G.streak;
  $('qTag').textContent=G.mission?`${G.mission.label} · question ${G.cur+1} of ${G.pool.length} · ${CATS[q.c][0]}`:G.boss?`Boss step ${G.cur+1} of ${G.pool.length}: ${q.stepName} · ${CATS[q.c][0]}`:`${CATS[q.c][0]} · ${kindLbl(q)}`;
  $('exp').hidden=$('nextRow').hidden=true;$('qCode').hidden=true;
  if(q.kind==='iv'){
    $('qText').textContent=q.q;
    $('ans').innerHTML=`<textarea id="bvA" rows="5" placeholder="Explain your answer here, or out loud" aria-label="Your explanation"></textarea><div class="go" style="margin-top:10px"><button type="button" class="btn" id="bvRev">Reveal key points</button></div><div id="bvOut" hidden><p class="lbl" style="margin-top:14px">Check off the points you covered</p><ul class="kp">${q.pts.map(p=>`<li><label><input type="checkbox"><span>${esc(p)}</span></label></li>`).join('')}</ul><div class="model">${esc(q.model)}</div><div class="go" style="margin-top:12px"><button type="button" class="btn" id="bvDone">Submit self-check</button></div></div>`;
  }else if(q.kind==='bug'){
    $('qText').textContent=(q.lab==='Design refactor'?'Tap the line causing the design problem. ':q.lab==='Edge-case hunt'?'Tap the line with the problem. ':'Tap the line with the bug. ')+q.q;
    $('ans').innerHTML='<div class="lines">'+q.lines.map((l,i)=>`<button type="button" data-i="${i}"><span class="n">${i+1}</span><span>${esc(l)||' '}</span></button>`).join('')+'</div>';
  }else if(q.kind==='order'){
    $('qText').textContent=q.q;G.seq=[];let bag=shuffle(q.items.map((t,i)=>i));
    if(bag.every((v,n)=>v===n))bag.reverse();G.bag=bag;renderOrder();
  }else if(q.kind==='match'){
    $('qText').textContent=q.q;const ix=q.pairs.map((p,i)=>i);G.mm={sel:null,done:new Set(),miss:0};
    $('ans').innerHTML=`<p class="note" style="margin:0">Tap an item on the left, then its match on the right.</p><div class="mt"><div>${shuffle(ix).map(i=>`<button type="button" class="t" data-l="${i}">${esc(q.pairs[i][0])}</button>`).join('')}</div><div>${shuffle(ix).map(i=>`<button type="button" data-r="${i}">${esc(q.pairs[i][1])}</button>`).join('')}</div></div><p class="note" id="gM" style="margin:0"></p>`;
  }else{
    G.order=shuffle(q.o.filter(Boolean).map((t,i)=>({t,i})));
    $('qText').textContent=q.q;$('qCode').hidden=!q.code;$('qCode').textContent=q.code||'';
    $('ans').innerHTML=G.order.map((o,i)=>`<button type="button" data-i="${i}"><span class="k">${i+1}</span><span>${esc(o.t)}</span></button>`).join('');
  }
  const pb=$('pBar');pb.classList.remove('t');pb.firstElementChild.style.width=(G.cur/G.pool.length*100)+'%';
  if(G.timed)startT()}
function renderOrder(){const q=G.pool[G.cur],n=q.items.length;
  $('ans').innerHTML=`<p class="lbl" style="margin:0">Your order${G.seq.length?' (tap a step to take it back)':''}</p><ol class="seq">${G.seq.map((v,k)=>`<li><button type="button" data-rm="${k}"><span class="k">${k+1}</span><span>${esc(q.items[v])}</span></button></li>`).join('')||'<li class="ph">Tap the steps below in the order they happen.</li>'}</ol>
  <p class="lbl" style="margin:6px 0 0">Steps</p><div class="chips">${G.bag.map(i=>`<button type="button" data-add="${i}"${G.seq.includes(i)?' disabled class="used"':''}>${esc(q.items[i])}</button>`).join('')}</div>
  <div class="go"><button type="button" class="btn" id="oCheck"${G.seq.length<n?' disabled':''}>Check order</button><button type="button" class="ghost" id="oClear">Start over</button></div>`}
function startT(){stopT();tLeft=G.timed*10;const pb=$('pBar');pb.classList.add('t');
  const tick=()=>{$('hTime').textContent=Math.ceil(tLeft/10);pb.firstElementChild.style.width=(tLeft/(G.timed*10)*100)+'%';if(tLeft--<=0){stopT();answer(-1)}};
  tick();timer=setInterval(tick,100)}
function stopT(){if(timer){clearInterval(timer);timer=null}}
$('ans').onclick=e=>{const b=e.target.closest('button');if(!b||G.locked||b.disabled)return;const q=G.pool[G.cur],d=b.dataset;
  if(q.kind==='order'){if(d.add!==undefined){G.seq.push(+d.add);renderOrder()}else if(d.rm!==undefined){G.seq.splice(+d.rm,1);renderOrder()}else if(b.id==='oClear'){G.seq=[];renderOrder()}else if(b.id==='oCheck')checkOrder();return}
  if(q.kind==='match'){matchTap(b,q);return}
  if(q.kind==='iv'){if(b.id==='bvRev'){$('bvOut').hidden=false;b.hidden=true}else if(b.id==='bvDone'){const n=$('ans').querySelectorAll('.kp input:checked').length,need=Math.ceil(q.pts.length/2);settle(q,n>=need,`Covered ${n} of ${q.pts.length} key points`,()=>{$('ans').querySelectorAll('button,input,textarea').forEach(x=>x.disabled=true)},`You covered ${n} of ${q.pts.length} key points. Aim for at least ${need}.`)}return}
  if(d.i!==undefined)answer(+d.i)};
// Records an answer: review schedule, mastery history, mistake journal and XP (see engine/srs.js and engine/mastery.js).
const LAB_ID=/^(code-|mem-|room-|viz-|circ-|net-)/;
const itemStatus=id=>LAB_ID.test(id)?(mastered[id]?4:0):BQ_MASTERY.status(hist[id]);
function review(id,ok){const now=Date.now(),day=today(),wasDue=BQ_SRS.isDue(srs[id],now),before=hist[id];
  srs[id]=BQ_SRS.schedule(srs[id],ok,now);const after=BQ_MASTERY.record(before,ok,now,day);hist[id]=after;jot(id,ok);
  const gain=BQ_MASTERY.xpFor(before,after,ok,day,wasDue);if(ok)mastered[id]=1;
  if(gain){xp+=gain;put('bq-xp',xp)}put('bq-s',srs);put('bq-m',mastered);put('bq-h',hist);
  return {gain,from:BQ_MASTERY.status(before),to:BQ_MASTERY.status(after)}}
const disableAns=()=>$('ans').querySelectorAll('button').forEach(b=>b.disabled=true);
function settle(q,ok,pick,mark,correct,timeout){
  G.locked=true;stopT();const rv=review(q.id,ok);G.results.push({q,ok,pick});mark(G.exam);
  if(G.exam){setTimeout(next,q.kind==='order'||q.kind==='match'?650:280);return}
  let gain=0;
  if(G.boss){ok?G.boss.hp=Math.max(0,G.boss.hp-1):G.boss.lives--;bossHud()}
  if(ok){G.streak++;G.bestStreak=Math.max(G.bestStreak,G.streak);gain=q.d*100+(G.streak-1)*20+(G.timed?Math.max(0,tLeft)*2:0);G.score+=gain;mood('ok',G.boss?'Direct hit!':G.streak>2?`Streak of ${G.streak}!`:'Nice work!')}
  else{G.streak=0;mood('bad',timeout?'Time\'s up':G.boss?'Ouch, you lost a life':'Not quite')}
  $('hScore').textContent=G.score;$('hStreak').textContent=G.streak;
  const xpNote=ok?(rv.gain?` <span class="xpchip">+${rv.gain} XP</span>`:' <span class="xpchip dim">No XP: already answered today</span>'):'';
  const stNote=rv.to!==rv.from?` <span class="stchip s${rv.to}">${rv.to>rv.from?'Now':'Back to'} ${BQ_MASTERY.STATUS[rv.to]}</span>`:'';
  $('exp').innerHTML=`<b>${ok?`Correct, +${gain} points.`:esc(correct)}</b>${xpNote}${stNote}<br>${esc(q.e)}`;
  $('exp').hidden=$('nextRow').hidden=false;drawRoad(ok?'ok':'bad');
  $('bNext').textContent=G.cur+1<G.pool.length&&!(G.boss&&G.boss.lives<=0)?'Next':'See results';$('bNext').focus({preventScroll:true})}
function answer(i){
  if(G.locked)return;const q=G.pool[G.cur];
  if(q.kind==='order'||q.kind==='match'||q.kind==='iv'){settle(q,false,'No answer (time ran out)',disableAns,q.kind==='order'?'One correct order: '+q.items.join(' → '):'Time ran out before every pair was matched.',1);return}
  const bug=q.kind==='bug',btns=bug?[...$('ans').querySelectorAll('.lines button')]:[...$('ans').children];
  const ok=i>=0&&(bug?q.bug.includes(i):G.order[i].i===0);
  const pick=i<0?'No answer (time ran out)':bug?`Line ${i+1}`:G.order[i].t;
  settle(q,ok,pick,exam=>{btns.forEach(b=>b.disabled=true);if(exam){if(i>=0)btns[i].classList.add('pick');return}
    btns.forEach((b,j)=>{const right=bug?q.bug.includes(j):G.order[j].i===0;if(right)b.classList.add('ok');else if(j===i)b.classList.add('bad')})},
    'Correct answer: '+(bug?'Line '+q.bug.map(x=>x+1).join(' or '):q.o[0]),i<0)}
function checkOrder(){const q=G.pool[G.cur],{ok,wrong}=BQ_PUZZLES.checkOrder(G.seq,q.items.length,q.deps);
  settle(q,ok,G.seq.map(v=>q.items[v]).join(' → '),exam=>{disableAns();if(exam)return;
    $('ans').querySelectorAll('.seq button').forEach((b,k)=>b.classList.add(wrong.has(G.seq[k])?'bad':'ok'))},
    'One correct order: '+q.items.join(' → '))}
function matchTap(b,q){const M2=G.mm,d=b.dataset;
  if(d.l!==undefined){$('ans').querySelectorAll('[data-l]').forEach(x=>x.classList.remove('sel'));b.classList.add('sel');M2.sel=+d.l;return}
  if(M2.sel===null){$('gM').textContent='Tap an item on the left first.';return}
  const L=$('ans').querySelector(`[data-l="${M2.sel}"]`);
  if(+d.r===M2.sel){M2.done.add(M2.sel);for(const x of [L,b]){x.classList.remove('sel');x.classList.add('ok');x.disabled=true}M2.sel=null;
    if(M2.done.size===q.pairs.length)settle(q,M2.miss===0,`${M2.miss} wrong match${M2.miss===1?'':'es'}`,()=>{},`All matched, with ${M2.miss} wrong match${M2.miss===1?'':'es'} along the way.`)}
  else{M2.miss++;$('gM').textContent=`Wrong matches: ${M2.miss}`;b.classList.add('bad');setTimeout(()=>b.classList.remove('bad'),450)}}
function next(){if(G.boss&&G.boss.lives<=0)return finish();if(G.cur+1<G.pool.length){G.cur++;show();if(!G.exam)mood('','Thinking…')}else finish()}
$('bNext').onclick=next;
function finish(){
  stopT();const R=G.results,right=R.filter(r=>r.ok).length,acc=R.length?Math.round(right/R.length*100):0;
  if(G.exam){G.score=R.reduce((s,r)=>s+(r.ok?r.q.d*100:0),0)}
  const nb=!G.daily&&!G.boss&&!G.mission&&G.score>best;if(nb){best=G.score;put('bq-b',best)}
  let extra='';
  if(G.daily){const t=today();if(daily.last!==t){daily.streak=daily.last===yesterday()?(daily.streak||0)+1:1;daily.last=t;daily.right=right;daily.bestStreak=Math.max(daily.bestStreak||0,daily.streak);put('bq-d',daily)}
    extra=`<span><em>Daily streak</em>${curStreak()} day${curStreak()===1?'':'s'}</span>`}
  if(G.mission){const mr=missionResult();extra=mr.html}
  else if(G.boss){const won=G.boss.lives>0&&G.cur+1>=G.pool.length;if(won){bossWins++;put('bq-bw',bossWins);if(load('bq-bwd','')!==today()){xp+=500;put('bq-xp',xp);localStorage.setItem('bq-bwd',JSON.stringify(today()))}else G.bossRepeat=1}
    extra=`<span><em>Boss HP left</em>${G.boss.hp} of ${G.boss.max}</span><span><em>Lives left</em>${Math.max(0,G.boss.lives)}</span><span><em>Result</em>${won?(G.bossRepeat?'Victory! (boss XP is once per day)':'Victory! +500 XP'):'Defeated this time'}</span>`;G.bossWon=won}
  $('eTitle').textContent=G.mission?(G.missionWon?`Mission complete: ${G.mission.label}`:`Not cleared yet: ${G.mission.label}`):G.boss?(G.bossWon?'You defeated the Legacy System!':'The Legacy System survived. Review and try again.'):G.daily?'Daily challenge score':G.exam?'Exam score':'Final score';
  $('eScore').textContent=G.exam?acc+'%':G.score;
  $('eKv').innerHTML=`<span><em>Correct</em>${right} of ${R.length}</span><span><em>Accuracy</em>${acc}%</span>${G.exam?'':`<span><em>Best streak</em>${G.bestStreak}</span>`}${extra}${G.daily||G.exam||G.boss||G.mission?'':`<span><em>${nb?'New high score':'High score'}</em>${best}</span>`}`;
  const by={};for(const r of R){(by[r.q.c]??=[0,0]);by[r.q.c][1]++;if(r.ok)by[r.q.c][0]++}
  $('eCats').innerHTML=Object.entries(by).map(([k,[a,t]])=>{const p=Math.round(a/t*100);return `<div class="cr"><span>${esc(CATS[k][0])}</span><span class="meter"><i style="width:${p}%;background:${p>=70?'var(--ok)':p>=40?'var(--cob)':'var(--bad)'}"></i></span><span>${a}/${t}</span></div>`}).join('');
  const miss=R.filter(r=>!r.ok);$('bMissed').hidden=!miss.length;
  const show=G.exam?R:miss;
  $('eList').innerHTML=show.length?`<p class="lbl">${G.exam?'Review every answer':'Review what you missed'} (${show.length})${miss.length?' · misses are saved to your Mistakes tab':''}</p>`+show.map(r=>card(r.q,r)).join(''):'<p class="lbl">Perfect round. Nothing to review.</p>';
  $('bMap').hidden=!G.mission;
  view('vEnd')}
function card(q,r,meta=''){
  const mk=r?`<span class="mk ${r.ok?'right':'wrong'}">${r.ok?'Correct':'Missed'}</span>`:'';
  const sv=itemStatus(q.id),tag=`<small>${esc(CATS[q.c][0])} · ${esc(kindLbl(q))}</small> <span class="stchip s${sv}">${BQ_MASTERY.STATUS[sv]}</span>`+meta;
  if(q.kind==='iv')return `<details><summary>${mk}${esc(q.q)}${tag}</summary><ul class="sol">${q.pts.map(p=>`<li>${esc(p)}</li>`).join('')}</ul><p>${esc(q.model)}</p>${r&&!r.ok?`<p class="wrong">${esc(r.pick)}</p>`:''}</details>`;
  if(q.kind==='order')return `<details><summary>${mk}${esc(q.q)}${tag}</summary><ol class="sol">${q.items.map(t=>`<li>${esc(t)}</li>`).join('')}</ol>${q.deps?'<p class="note">Other orders also work if every dependency is respected.</p>':''}${r&&!r.ok?`<p class="wrong">Your order: ${esc(r.pick)}</p>`:''}<p>${esc(q.e)}</p></details>`;
  if(q.kind==='match')return `<details><summary>${mk}${esc(q.q)}${tag}</summary><ul class="sol">${q.pairs.map(([a,b])=>`<li><b>${esc(a)}</b>: ${esc(b)}</li>`).join('')}</ul>${r&&!r.ok?`<p class="wrong">${esc(r.pick)}</p>`:''}<p>${esc(q.e)}</p></details>`;
  if(q.kind==='bug')return `<details><summary>${mk}${esc(q.lab||'Spot the bug')}: ${esc(q.q)}${tag}</summary><div class="lines">${q.lines.map((l,i)=>`<div class="${q.bug.includes(i)?'hit':''}"><span class="n">${i+1}</span><span>${esc(l)||' '}</span></div>`).join('')}</div><p class="right">Bug on line ${q.bug.map(x=>x+1).join(' or ')}</p>${r&&!r.ok?`<p class="wrong">You picked: ${esc(r.pick)}</p>`:''}<p>${esc(q.e)}</p></details>`;
  return `<details><summary>${mk}${esc(q.q)}${tag}</summary>${q.code?`<pre class="code" style="margin-top:8px">${esc(q.code)}</pre>`:''}<p class="right">${esc(q.o[0])}</p>${r&&!r.ok?`<p class="wrong">You picked: ${esc(r.pick)}</p>`:''}${q.e?`<p>${esc(q.e)}</p>`:''}</details>`}
document.addEventListener('keydown',e=>{
  const tg=e.target.tagName;if(tg==='INPUT'||tg==='SELECT'||tg==='TEXTAREA')return;
  if(!$('vVocab').hidden&&vv===1){if(e.key==='ArrowRight')fcMove(1);else if(e.key==='ArrowLeft')fcMove(-1);else if(e.key===' '&&e.target.id!=='fcCard'){e.preventDefault();fcFlip()}return}
  if($('vGame').hidden)return;
  const q=G.pool[G.cur];
  if(!G.locked&&q.kind==='mc'&&/^[1-4]$/.test(e.key)&&+e.key<=G.order.length)answer(+e.key-1);
  else if(G.locked&&!G.exam&&e.key==='Enter'&&document.activeElement!==$('bNext')){e.preventDefault();next()}
});
