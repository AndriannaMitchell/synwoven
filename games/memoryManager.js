// © 2026 Andrianna Mitchell. All rights reserved. Part of Synwoven; see LICENSE.
// Lab: Memory Manager (heap allocation, leaks, fragmentation).
// ---------- memory manager ----------
const MCOL=['#4f7cff','#ff9f1c','#2ec4b6','#c77dff','#ff5a4e','#8ac926'];
let MM={lv:0},mmBest=load('bq-mm',{});
function mmStart(lv){const L=MEMLV[lv];MM={lv,step:0,cells:Array(L.size).fill(null),blocks:{},miss:0,leak:0,msg:'',qa:null};
  $('mmLv').innerHTML=MEMLV.map((l,i)=>`<button type="button" data-v="${i}" aria-pressed="${i===lv}">Level ${i+1}${mmBest[l.id]?' · '+'★'.repeat(mmBest[l.id]):''}</button>`).join('');
  $('mmIntro').textContent=`${L.name}. ${L.intro}`;mmAuto();mmDraw()}
$('mmLv').onclick=e=>{const b=e.target.closest('button');if(b)mmStart(+b.dataset.v)};
$('mmRestart').onclick=()=>mmStart(MM.lv);
const mmOp=()=>MEMLV[MM.lv].ops[MM.step];
function mmFits(s,n){if(s+n>MM.cells.length)return false;for(let i=s;i<s+n;i++)if(MM.cells[i])return false;return true}
function mmPlace(v,s,n,renew){if(renew&&MM.blocks[v]){const [a,l]=MM.blocks[v];for(let i=a;i<a+l;i++)MM.cells[i]='leak';MM.leak+=l}for(let i=s;i<s+n;i++)MM.cells[i]=v;MM.blocks[v]=[s,n]}
function mmAuto(){let op;while((op=mmOp())&&op[0]==='new'&&op[3]){let s=0;while(!mmFits(s,op[2]))s++;mmPlace(op[1],s,op[2]);MM.step++}}
function mmAdvance(m){MM.step++;MM.msg=m||'';mmAuto();mmDraw()}
function mmLine(op){return op[0]==='new'?`int* ${op[1]} = new int[${op[2]}];`:op[0]==='renew'?`${op[1]} = new int[${op[2]}];  // no delete[] first!`:`delete[] ${op[1]};`}
function mmDraw(){const L=MEMLV[MM.lv],op=mmOp(),vars=Object.keys(MM.blocks);
  $('mmCode').innerHTML=L.ops.map((o,i)=>o[0]==='q'?'':`<li class="${i<MM.step?'dn':i===MM.step?'cur':''}">${esc(mmLine(o))}</li>`).join('')+`<li class="${!op?'cur':''}">return 0;</li>`;
  $('mmGrid').innerHTML=MM.cells.map((c,i)=>{const col=c&&c!=='leak'?MCOL['abcdef'.indexOf(c)]:'';return `<button type="button" data-i="${i}" class="${c==='leak'?'leak':c?'used':''}" style="${col?`background:${col}`:''}" aria-label="Cell ${i}: ${c==='leak'?'leaked':c?'owned by '+c:'free'}"><span>${c==='leak'?'!':c||''}</span><small>${i}</small></button>`}).join('');
  $('mmVars').innerHTML=vars.length?vars.map(v=>{const [s,n]=MM.blocks[v];return `<span><i style="background:${MCOL['abcdef'.indexOf(v)]}"></i>${v} → cells ${s}–${s+n-1}</span>`}).join('')+(MM.leak?`<span><i class="lk"></i>leaked: ${MM.leak} cells</span>`:''):'<span class="note">No variables own memory yet.</span>';
  let task='';
  if(!op){const stars=MM.miss===0?3:MM.miss<=2?2:1,first=award(L.id,150);if(!mmBest[L.id]||stars>mmBest[L.id]){mmBest[L.id]=stars;put('bq-mm',mmBest)}
    task=`<b class="right">Program finished.</b> ${MM.miss} mistake${MM.miss===1?'':'s'} · ${'★'.repeat(stars)}${'☆'.repeat(3-stars)}${first?' · +150 XP':''}${MM.leak?`<br>${MM.leak} cells were leaked and never returned to the system. In a long-running program, leaks add up until memory runs out.`:'<br>Every block was freed: no leaks.'}${MM.lv<MEMLV.length-1?' <button type="button" class="ghost" id="mmNext">Next level</button>':''}`}
  else if(op[0]==='q'){if(!MM.qa)MM.qa=shuffle(op[2].map((t,i)=>({t,i})));task=`<b>${esc(op[1])}</b><div class="ans" style="margin-top:10px">${MM.qa.map((o,i)=>`<button type="button" data-q="${i}"><span class="k">${i+1}</span><span>${esc(o.t)}</span></button>`).join('')}</div>`}
  else if(op[0]==='del')task=`Run <code>delete[] ${op[1]};</code> Tap any cell in ${op[1]}'s block to free it.`;
  else task=`Run <code>${esc(mmLine(op))}</code> Tap the first of ${op[2]} free cells in a row.`;
  $('mmTask').innerHTML=task;$('mmMsg').innerHTML=MM.msg;
  const nx=$('mmNext');if(nx)nx.onclick=()=>mmStart(MM.lv+1)}
$('mmGrid').onclick=e=>{const b=e.target.closest('button');const op=mmOp();if(!b||!op||op[0]==='q')return;const i=+b.dataset.i,c=MM.cells[i];
  if(op[0]==='del'){if(c===op[1]){const [s,n]=MM.blocks[op[1]];for(let k=s;k<s+n;k++)MM.cells[k]=null;delete MM.blocks[op[1]];mmAdvance(`<span class="right">Freed ${op[1]}'s ${n} cells.</span> In real code, also set ${op[1]} = nullptr so it does not dangle.`)}
    else{MM.miss++;MM.msg=`<span class="wrong">${c==='leak'?'That memory leaked: no variable points to it anymore, so it cannot be freed.':c?`That block belongs to ${c}. Freeing it would leave ${c} as a dangling pointer.`:'That cell is already free.'}</span>`;mmDraw()}return}
  if(mmFits(i,op[2])){mmPlace(op[1],i,op[2],op[0]==='renew');mmAdvance(op[0]==='renew'?`<span class="wrong">${op[1]} now points to its new block. Its old block is leaked (shown with !).</span>`:`<span class="right">Allocated cells ${i}–${i+op[2]-1} to ${op[1]}.</span>`)}
  else{MM.miss++;MM.msg=`<span class="wrong">${c?'That cell is already in use.':`There are not ${op[2]} free cells in a row starting at cell ${i}.`}</span>`;mmDraw()}};
$('mmTask').onclick=e=>{const b=e.target.closest('[data-q]');if(!b)return;const op=mmOp(),pick=MM.qa[+b.dataset.q],ok=pick.i===0;if(!ok)MM.miss++;MM.qa=null;
  mmAdvance(`<span class="${ok?'right':'wrong'}"><b>${ok?'Correct.':'Not quite. Answer: '+esc(op[2][0])}</b></span> ${esc(op[3])}`)};
