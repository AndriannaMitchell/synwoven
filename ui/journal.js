// © 2026 Andrianna Mitchell. All rights reserved. Part of Synwoven; see LICENSE.
// Mistake journal: every miss, fixes, filters and practice.
// ---------- mistake journal ----------
let journal=load('bq-j',{});
function jot(id,ok){const e=journal[id];const now=Date.now();
  if(!ok)journal[id]={n:(e&&!e.hidden?e.n:0)+1,last:now,fixed:false,u:now};
  else if(e&&!e.fixed&&!e.hidden)journal[id]={...e,fixed:true,fixedAt:now,u:now};else return;
  put('bq-j',journal)}
function findQ(id){const s=String(id);
  if(s.startsWith('iv-')){const x=INTERVIEW.find(y=>y.id===s);return x&&{id:s,c:x.c,d:3,kind:'iv',q:x.q,pts:x.pts,model:x.model,e:'Defending your decisions clearly is part of every design review and interview.'}}
  if(s.includes('-term-')||s.startsWith('cv-'))return vocabQs().find(q=>q.id===s);
  return allQ().find(q=>String(q.id)===s)}
const ago=t=>{const d=Math.floor((Date.now()-t)/DAY);return d<=0?'today':d===1?'yesterday':d+' days ago'};
$('jc').innerHTML=topicOpts(1);
var jst='open';
seg('sJst',[['open','To review'],['fixed','Fixed'],['all','All']],v=>jst===v,v=>{jst=v;renderJournal()});
function jList(){const c=$('jc').value;return Object.entries(journal).filter(([id,e])=>!e.hidden).map(([id,e])=>({id,e,q:findQ(id)})).filter(x=>x.q&&(!c||x.q.c===c))}
function renderJournal(){
  const all=jList(),open=all.filter(x=>!x.e.fixed),fixed=all.filter(x=>x.e.fixed);
  $('jSum').innerHTML=`<span><em>To review</em>${open.length}</span><span><em>Fixed</em>${fixed.length}</span><span><em>Most missed</em>${all.length?esc(CATS[(()=>{const t={};for(const x of open.length?open:all)t[x.q.c]=(t[x.q.c]||0)+x.e.n;return Object.entries(t).sort((a,b)=>b[1]-a[1])[0][0]})()][0]):'None yet'}</span>`;
  const list=(jst==='open'?open:jst==='fixed'?fixed:all).sort((a,b)=>b.e.n-a.e.n||b.e.last-a.e.last);
  $('bJPlay').disabled=!open.length;$('bJPlay').textContent=open.length?`Practice my mistakes (${Math.min(open.length,20)})`:'Nothing to practice';
  $('bJClear').hidden=!fixed.length;
  $('jList').innerHTML=list.length?list.map(({q,e})=>card(q,null,`<span class="jmeta"><span class="${e.fixed?'right':'wrong'}">${e.fixed?'Fixed '+ago(e.fixedAt):'Missed '+e.n+' time'+(e.n>1?'s':'')}</span> · last missed ${ago(e.last)}</span>`)).join('')
    :`<p class="note">${Object.keys(journal).length?'Nothing here with these filters.':'No mistakes recorded yet. Every question you miss in any game mode is saved here with its explanation, so you can review it before a test.'}</p>`}
$('jc').onchange=renderJournal;
$('bJPlay').onclick=()=>{const l=jList().filter(x=>!x.e.fixed).sort((a,b)=>b.e.n-a.e.n).slice(0,20).map(x=>x.q);if(!l.length)return;
  for(const x of document.querySelectorAll('[data-tab]'))x.setAttribute('aria-selected',x.dataset.tab==='play');begin(shuffle(l))};
$('bJClear').onclick=()=>{const now=Date.now();for(const [id,e] of Object.entries(journal))if(e.fixed&&!e.hidden)journal[id]={...e,hidden:true,u:now};put('bq-j',journal);renderJournal()};
