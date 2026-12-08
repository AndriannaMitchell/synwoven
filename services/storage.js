// © 2026 Andrianna Mitchell. All rights reserved. Part of Synwoven; see LICENSE.
// Browser storage: load/save helpers, the one-time progress upgrade, and saved state.
const load=(k,d)=>{try{const v=localStorage.getItem(k);return v?JSON.parse(v):d}catch(e){return d}};
const put=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){};if(typeof cloudDirty==='function')cloudDirty()};
const today=()=>ymd(new Date()),yesterday=()=>{const d=new Date();d.setDate(d.getDate()-1);return ymd(d)};

// ---------- saved state ----------
// ---------- upgrade saved progress to the current format (see engine/progress.js) ----------
(()=>{try{
  // Saved data is untrusted too (it can be edited or corrupted): upgrade it if needed, then validate every key.
  const S={};for(const k of BQ_PROGRESS.KEYS){const v=load(k,undefined);if(v!==undefined)S[k]=v}
  const old=(+S['bq-idv']||0)<BQ_PROGRESS.STATE_VERSION;
  const C=BQ_PROGRESS.sanitize(old&&Object.keys(S).length?BQ_PROGRESS.migrate(BQ_PROGRESS.sanitizeLoose(S),LEGACY_IDS):S,Object.keys(CATS));
  if(!C['bq-idv'])C['bq-idv']=BQ_PROGRESS.STATE_VERSION;
  for(const k of BQ_PROGRESS.KEYS){const had=localStorage.getItem(k);if(k in C){const nv=JSON.stringify(C[k]);if(nv!==had)localStorage.setItem(k,nv)}else if(had!==null)localStorage.removeItem(k)}
}catch(e){}})();
let hist=load('bq-h',{}),mastered=load('bq-m',{}),srs=load('bq-s',{}),best=+load('bq-b',0)||0,daily=load('bq-d',{}),ivDone=load('bq-i',{}),mbest=load('bq-mt',null),mine=load('bq-c',{q:[],v:[]});
if(!mine.q)mine.q=[];if(!mine.v)mine.v=[];
