// © 2026 Andrianna Mitchell. All rights reserved. Part of Synwoven; see LICENSE.
// Progress sync (Claude-hosted copy only) and the progress code for moving between devices.
// ---------- progress sync ----------
const SKEYS=BQ_PROGRESS.KEYS;
const raw=k=>{try{const v=localStorage.getItem(k);return v?JSON.parse(v):undefined}catch(e){return undefined}};
const gather=()=>{const o={};for(const k of SKEYS){const v=raw(k);if(v!==undefined)o[k]=v}return o};
const TOPICS=Object.keys(CATS),mergeAll=(a,b)=>BQ_PROGRESS.mergeAll(a,b,LEGACY_IDS,TOPICS);
function applyAll(S){S=BQ_PROGRESS.sanitize(S,TOPICS);for(const [k,v] of Object.entries(S)){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}
  hist=load('bq-h',{});mastered=load('bq-m',{});srs=load('bq-s',{});best=+load('bq-b',0)||0;daily=load('bq-d',{});ivDone=load('bq-i',{});mbest=load('bq-mt',null);
  mine=load('bq-c',{q:[],v:[]});if(!mine.q)mine.q=[];if(!mine.v)mine.v=[];spHist=load('bq-sp',[]);xp=+load('bq-xp',0)||0;LAB.count=+load('bq-lab',0)||0;
  cbCode=load('bq-code',{});mmBest=load('bq-mm',{});LD.cleared=+load('bq-dg',0)||0;bossWins=+load('bq-bw',0)||0;journal=load('bq-j',{});world=load('bq-wm',{});
  const vis=VIEWS.find(v=>!$(v).hidden);
  ({vStart:renderCats,vTree:renderTree,vLabs:renderHub,vMine:renderMine,vJournal:renderJournal,vInterview:ivStat,vSprint:spHistory,vLogic:ldRender})[vis]?.()}
var SY={doc:null,timer:null,busy:false,again:false,last:''};
function syncState(t,cls){$('syncTxt').textContent=t;$('sync').className='sync '+(cls||'')}
function cloudDirty(){if(!SY||!SY.doc)return;clearTimeout(SY.timer);SY.timer=setTimeout(cloudSave,1500)}
async function cloudSave(){if(!SY.doc)return;if(SY.busy){SY.again=true;return}
  const S=gather(),s=JSON.stringify(S);if(s===SY.last)return;SY.busy=true;syncState('Saving…','');
  try{await SY.doc.set({state:s,t:Date.now()});SY.last=s;syncState('Synced to your Claude account','ok')}catch(e){syncState('Sync paused. Progress is saved on this device.','off')}
  SY.busy=false;if(SY.again){SY.again=false;cloudSave()}}
function absorb(data){if(!data||typeof data.state!=='string'||data.state.length>BQ_PROGRESS.LIMITS.importChars)return;let R;try{R=JSON.parse(data.state)}catch(e){return}
  const L=gather(),M=mergeAll(L,R),ms=JSON.stringify(M);
  if(ms!==JSON.stringify(L))applyAll(M);
  if(ms!==data.state)cloudDirty();else SY.last=ms}
(async()=>{
  syncState('Saved on this device','off');
  if(!window.claude||typeof window.claude.use!=='function')return;
  try{const [db,user]=await Promise.all([claude.use('db'),claude.use('user')]);if(!db||!user)return;
    const id=await user.id();if(!id)return;
    SY.doc=db.collection('data/users/'+id).doc('progress');syncState('Connecting…','');
    const snap=await SY.doc.get();const data=snap&&(typeof snap.data==='function'?snap.data():snap);
    if(data&&data.state)absorb(data);else cloudSave();
    syncState('Synced to your Claude account','ok');
    $('xfNote').textContent='Your progress syncs automatically while you are signed in to Claude. You can also copy this code to move progress to a browser where you are not signed in.';
    try{SY.doc.onSnapshot(s=>{const d=s&&(typeof s.data==='function'?s.data():s);if(d&&d.state&&d.state!==SY.last)absorb(d)})}catch(e){}
  }catch(e){SY.doc=null;syncState('Saved on this device','off')}})();

// transfer code for any browser
$('xfCopy').onclick=async()=>{const t=JSON.stringify({bq:1,state:gather()});$('xf').value=t;$('xf').select();
  try{await navigator.clipboard.writeText(t);flash('xfMsg','Progress copied. Paste it into this box on your other device and press Import.')}catch(e){flash('xfMsg','The progress text is selected above. Copy it with Ctrl+C or Cmd+C.')}};
$('xfImp').onclick=()=>{const t=$('xf').value;if(t.length>BQ_PROGRESS.LIMITS.importChars){flash('xfMsg','That progress code is too large to import.');return}
  const R=BQ_PROGRESS.parseCode(t,TOPICS,LEGACY_IDS);if(!R){flash('xfMsg','That text is not a valid progress code.');return}
  try{applyAll(mergeAll(gather(),R));cloudDirty();renderMine();flash('xfMsg','Progress merged with this device.')}catch(e){flash('xfMsg','That progress code could not be imported.')}};
