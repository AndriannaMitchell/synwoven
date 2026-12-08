// © 2026 Andrianna Mitchell. All rights reserved. Part of Synwoven; see LICENSE.
// Skill tree: stages, world levels from mastery, XP and player level.
// ---------- skill tree ----------
const STAGES=[['The Foundation',['py','java','cpp','oop']],['The Architecture',['dsa','sql','os','net']],['The Mathematics',['math','la','calc','stats']],['The Creation',['gfx','web','fs']],['The Engineer',['sec','swe','test','sad','pm','eth']]];
const LV=[['Not started',''],['Recognition','Recognize concepts and terminology'],['Understanding','Explain what code does'],['Application','Complete or modify existing code'],['Independence','Solve problems without help'],['Mastery','Design, optimize and defend a solution']],LVT=[0,.05,.25,.5,.75,.95];
let xp=load('bq-xp',null);if(xp===null){xp=Object.keys(mastered).length*100;put('bq-xp',xp)}
function topicStat(k,vl=vocabLists()){const ids=topicIds(k,vl),cnt=[0,0,0,0,0,0];let pts=0;
  for(const id of ids){const s=itemStatus(id);cnt[s]++;pts+=BQ_MASTERY.POINTS[s]}
  const f=ids.length?pts/ids.length:0;let lv=0;for(let i=1;i<LVT.length;i++)if(f>=LVT[i])lv=i;
  return {m:cnt[5],p:cnt[4],seen:ids.length-cnt[0],n:ids.length,f,lv,cnt}}
function renderTree(){
  const vl=vocabLists(),pl=Math.floor(xp/1000)+1,into=xp%1000;
  $('xpTxt').innerHTML=`<b>Player level ${pl}</b> · ${xp.toLocaleString()} XP · ${(1000-into).toLocaleString()} XP to level ${pl+1}`;$('xpBar').style.width=into/10+'%';
  let prevDone=true;
  $('tree').innerHTML=STAGES.map(([name,ks],si)=>{
    const st=ks.map(k=>[k,topicStat(k,vl)]),open=si===0||prevDone,done=st.every(([,s])=>s.lv>=1),prevName=si?STAGES[si-1][0].replace('The ',''):'';prevDone=prevDone&&done;
    return `<div class="stg${open?'':' locked'}"><div class="stgh"><h3>Stage ${si+1}: ${name}</h3><span class="note">${open?(done?'All worlds at Recognition or higher':'Unlocked'):`Locked: reach Recognition in every ${prevName} world to unlock`}</span></div>
    <div class="nodes">${st.map(([k,s])=>`<div class="node lv${s.lv}"><b>${esc(CATS[k][0])}</b><span class="pips" aria-label="Level ${s.lv} of 5">${[1,2,3,4,5].map(i=>`<i class="${i<=s.lv?'on':''}"></i>`).join('')}</span><span class="lvn">Level ${s.lv}: ${LV[s.lv][0]}</span><span class="note">${Math.round(s.f*100)}% progress · ${s.m} mastered, ${s.p} proficient${s.lv<5?` · level ${s.lv+1} at ${Math.round(LVT[s.lv+1]*100)}%`:''}</span><button type="button" class="ghost" data-k="${k}">${open?'Practice':'Practice early'}</button></div>`).join('')}</div></div>`}).join('');
}
$('tree').onclick=e=>{const b=e.target.closest('button[data-k]');if(!b)return;cfg.sel=new Set([b.dataset.k]);
  for(const x of document.querySelectorAll('[data-tab]'))x.setAttribute('aria-selected',x.dataset.tab==='play');renderCats();begin(order(filtered()).slice(0,cfg.len))};
