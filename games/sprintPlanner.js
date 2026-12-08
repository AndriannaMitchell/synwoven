// © 2026 Andrianna Mitchell. All rights reserved. Part of Synwoven; see LICENSE.
// Lab: Sprint planner (estimates, simulated sprint, timesheet and calibration).
// ---------- sprint planner ----------
let SP={i:0,res:null},spHist=load('bq-sp',[]);
$('spSel').innerHTML=SPRINTS.map((s,i)=>`<option value="${i}">${esc(s.name)}</option>`).join('');
$('spSel').onchange=()=>{SP.i=+$('spSel').value;SP.res=null;renderSprint()};
const avgF=()=>{const l=spHist.slice(-5);return l.length?l.reduce((a,x)=>a+x.f,0)/l.length:0};
const r5=x=>Math.max(.5,Math.round(x*2)/2);
function renderSprint(){const s=SPRINTS[SP.i];
  $('spIntro').textContent=s.intro;
  $('spRows').innerHTML=s.tasks.map(([t,,,n],i)=>`<tr><td><b>${esc(t)}</b><br><span class="note">${esc(n)}</span></td><td><label class="inc"><input type="checkbox" checked data-i="${i}" aria-label="Include ${esc(t)}"><span class="lt">In sprint</span></label></td><td><input type="number" min="0.5" max="200" step="0.5" inputmode="decimal" data-e="${i}" aria-label="Estimate for ${esc(t)} in hours" placeholder="hours"></td></tr>`).join('');
  const f=avgF();$('spApply').hidden=!f;$('spApply').textContent=`Apply my calibration (× ${f.toFixed(2)})`;
  $('spOut').hidden=true;spTotals();spHistory()}
function spRead(){const s=SPRINTS[SP.i];return s.tasks.map((t,i)=>({i,inc:$('spRows').querySelector(`[data-i="${i}"]`).checked,est:parseFloat($('spRows').querySelector(`[data-e="${i}"]`).value)}))}
function spTotals(){const s=SPRINTS[SP.i],rows=spRead(),tot=rows.filter(r=>r.inc).reduce((a,r)=>a+(r.est>0?r.est:0),0),p=Math.min(100,tot/s.cap*100);
  $('spTot').textContent=`Planned ${tot} of ${s.cap} hours`;$('spBar').style.width=p+'%';$('spBar').style.background=tot>s.cap?'var(--bad)':'var(--cob)';
  $('spMsg').textContent=tot>s.cap?`Over capacity by ${tot-s.cap} hours. Take a task out of the sprint or rethink an estimate.`:''}
$('spRows').oninput=spTotals;$('spRows').onchange=spTotals;
$('spApply').onclick=()=>{const f=avgF();$('spRows').querySelectorAll('[data-e]').forEach(x=>{const v=parseFloat(x.value);if(v>0)x.value=r5(v*f)});spTotals()};
$('spRun').onclick=()=>{const s=SPRINTS[SP.i],rows=spRead(),inc=rows.filter(r=>r.inc);
  if(!inc.length){$('spMsg').textContent='Put at least one task in the sprint.';return}
  if(inc.some(r=>!(r.est>0))){$('spMsg').textContent='Give every task in the sprint an estimate in hours.';return}
  const tot=inc.reduce((a,r)=>a+r.est,0);if(tot>s.cap){spTotals();return}
  let cum=0;const out=inc.map(r=>{const [t,base,risk]=s.tasks[r.i];let a=base*(.85+Math.random()*.35);if(Math.random()<risk)a+=base*(.3+Math.random()*.5);a=r5(a);cum+=a;return {t,e:r.est,a,done:cum<=s.cap}});
  const se=out.reduce((x,r)=>x+r.e,0),sa=out.reduce((x,r)=>x+r.a,0),err=out.reduce((x,r)=>x+Math.abs(r.a-r.e),0);
  const acc=Math.max(0,Math.round(100-100*err/sa)),f=sa/se,late=out.filter(r=>!r.done),deferred=rows.filter(r=>!r.inc).map(r=>s.tasks[r.i][0]);
  spHist.push({s:s.name,acc,f:+f.toFixed(2),d:today()});spHist=spHist.slice(-20);put('bq-sp',spHist);
  const advice=f>1.15?`You underestimated by about ${Math.round((f-1)*100)}%. Multiply similar estimates by ${f.toFixed(2)}, or add a buffer for risky tasks.`:f<.87?`You overestimated by about ${Math.round((1-f)*100)}%. You can plan a little tighter next time.`:'Your estimates were well calibrated. Keep tracking to confirm it is a pattern.';
  $('spRes').innerHTML=`<table class="ts"><thead><tr><th>Task</th><th>Estimate</th><th>Actual</th><th>Difference</th></tr></thead><tbody>${out.map(r=>{const d=r.a-r.e;return `<tr class="${r.done?'':'late'}"><td>${esc(r.t)}${r.done?'':' <span class="wrong">(not finished)</span>'}</td><td class="nm">${r.e} h</td><td class="nm">${r.a} h</td><td class="nm ${d>0?'wrong':d<0?'right':''}">${d>0?'+':''}${d} h</td></tr>`}).join('')}</tbody><tfoot><tr><td>Total</td><td class="nm">${se} h</td><td class="nm">${sa} h</td><td class="nm">${sa-se>0?'+':''}${sa-se} h</td></tr></tfoot></table>`;
  $('spSum').innerHTML=`<div class="kv"><span><em>Estimate accuracy</em>${acc}%</span><span><em>Actual ÷ estimate</em>${f.toFixed(2)}</span><span><em>Milestone</em>${late.length?'Missed':'Met'}</span></div>
  <p>${late.length?`<b>${late.length} task${late.length>1?'s':''} did not fit in the ${s.cap} hours</b>: ${late.map(r=>esc(r.t)).join(', ')}. `:`<b>Everything finished within ${s.cap} hours</b> (${sa} h used). `}${esc(advice)}</p>${deferred.length?`<p class="note">Left out of this sprint: ${deferred.map(esc).join(', ')}.</p>`:''}`;
  $('spOut').hidden=false;const f2=avgF();$('spApply').hidden=false;$('spApply').textContent=`Apply my calibration (× ${f2.toFixed(2)})`;spHistory();$('spOut').scrollIntoView({behavior:'smooth',block:'start'})};
function spHistory(){const l=spHist.slice(-6);
  $('spHist').innerHTML=l.length?`<p class="lbl">Your recent rounds</p>${l.map(x=>`<div class="cr"><span>${esc(x.s.split(':')[0])}</span><span class="meter"><i style="width:${+x.acc||0}%;background:${x.acc>=80?'var(--ok)':x.acc>=60?'var(--cob)':'var(--bad)'}"></i></span><span>${+x.acc||0}%</span></div>`).join('')}<p class="note">Average actual ÷ estimate over your last ${Math.min(5,spHist.length)} rounds: ${avgF().toFixed(2)}. Use "Apply my calibration" to adjust new estimates by it.</p>`:'<p class="note">Finish a round to start tracking how accurate your estimates are.</p>'}
