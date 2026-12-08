// © 2026 Andrianna Mitchell. All rights reserved. Part of Synwoven; see LICENSE.
// Final boss: ten-step system build drawn from several topics.
// ---------- final boss ----------
let bossWins=+load('bq-bw',0)||0;
const BOSS_STEPS=[['Design the architecture',['sad','oop']],['Create UML and pseudocode',['oop','swe']],['Develop application logic',['cpp','java','py'],'bug'],['Choose efficient data structures',['dsa']],['Create and connect a database',['sql','web']],['Build the user interface',['fs']],['Implement security controls',['sec']],['Test and debug',['test'],'bug'],['Document and plan the release',['swe','pm']],['Explain and defend your design',['sad','oop','swe','sec','test'],'iv']];
function startBoss(){
  const pool=allQ().filter(q=>!q.custom);
  const list=BOSS_STEPS.map(([name,ks,kind],i)=>{
    if(kind==='iv'){const x=shuffle(INTERVIEW.filter(y=>ks.includes(y.c)))[0];return {id:x.id,c:x.c,d:3,kind:'iv',q:x.q,pts:x.pts,model:x.model,e:'Defending your decisions clearly is part of every design review and interview.',stepName:name}}
    let cand=pool.filter(q=>ks.includes(q.c)&&(kind?q.kind===kind:true)&&q.d>=2);if(!cand.length)cand=pool.filter(q=>ks.includes(q.c));
    return {...shuffle(cand)[0],stepName:name}});
  begin(list,{boss:1})}
$('bBoss').onclick=startBoss;$('bBoss2').onclick=startBoss;
