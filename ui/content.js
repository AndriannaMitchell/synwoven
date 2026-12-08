// © 2026 Andrianna Mitchell. All rights reserved. Part of Synwoven; see LICENSE.
// Question bank: turns data files into playable items, vocabulary questions and topic ID lists.
// ---------- question bank ----------
const BASE=QUESTIONS.map(x=>({...x,code:x.code||'',kind:'mc'}));
const BUGQ=BUGS.map(x=>({...x,bug:[].concat(x.bug),kind:'bug'}));
const PUZQ=PUZZLES.map(x=>({...x,items:x.items||null,pairs:x.pairs||null,deps:x.deps||null}));
const customQ=()=>mine.q.map(x=>({...x,kind:'mc',custom:1}));
const allQ=()=>BASE.concat(BUGQ,PUZQ,customQ());
function vocabLists(){const out={};for(const k in CATS){out[k]=(VOCAB[k]||[]).map(x=>({t:x.t,d:x.d,id:x.id}));}
  for(const v of mine.v)if(out[v.c])out[v.c].push({t:v.t,d:v.d,id:'cv-'+v.id,custom:1});return out}
function vocabQs(){const out=[];
  for(const [c,list] of Object.entries(vocabLists())){if(list.length<4)continue;list.forEach((x,i)=>{
    const others=shuffle(list.filter((_,j)=>j!==i)).slice(0,3),rev=Math.random()<.5;
    out.push({id:x.id,c,d:1,kind:'mc',vocab:1,code:'',q:rev?`What does "${x.t}" mean?`:`Which term matches this definition: “${x.d}”`,
      o:rev?[x.d,...others.map(y=>y.d)]:[x.t,...others.map(y=>y.t)],e:`${x.t}: ${x.d}.`})})}
  return out}
const EXTRA={};CODE.forEach(x=>(EXTRA[x.c]??=[]).push(x.id,x.id+'-py'));MEMLV.forEach(x=>(EXTRA.cpp??=[]).push(x.id));ROOMS.forEach(x=>(EXTRA.math??=[]).push(x.id));SIM_CREDITS.forEach(x=>(EXTRA[x.c]??=[]).push(x.id));
const topicIds=(k,vl)=>allQ().filter(q=>q.c===k).map(q=>q.id).concat(vl[k].map(x=>x.id),EXTRA[k]||[]);
const kindLbl=q=>q.kind==='iv'?'Explain and defend':q.lab?q.lab:q.kind==='order'?(q.deps?'Dependency puzzle':'Put in order'):q.kind==='match'?'Match up':q.kind==='bug'?'Spot the bug':q.vocab?'Vocabulary':(q.custom?'Your question · ':'')+DN[q.d];
