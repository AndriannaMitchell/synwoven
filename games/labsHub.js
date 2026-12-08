// © 2026 Andrianna Mitchell. All rights reserved. Part of Synwoven; see LICENSE.
// Labs hub and shared lab helpers (one-time completion XP).
// ---------- shared: extra skill-tree credit ----------
function award(id,amt){if(mastered[id])return false;mastered[id]=1;xp+=amt;put('bq-m',mastered);put('bq-xp',xp);return true}

// ---------- labs hub ----------
const LABS=[['viz','Algorithm Visualizer','Step through sorting, linked lists, stacks and queues, hash tables and binary search trees, with complexity explained at every step.'],
['circ','Circuit Lab','Flip inputs and watch signals flow through logic gates. Build XOR, a half adder and a multiplexer.'],
['net','Packet Journey','Follow a web request hop by hop: DNS, the TCP handshake, NAT, TTL and what packet loss does to TCP and UDP.'],
['code','Code Builder','Write JavaScript or Python from scratch and run it against tests. Includes translating code between languages.'],
['mem','Memory Manager','Allocate and free heap memory cell by cell. See leaks, dangling pointers and fragmentation happen.'],
['logic','Logic Dungeon','Unlock doors by solving logic expressions, truth tables and equivalences.'],
['lab','Transformation Lab','Rotate, scale and translate a shape onto a target while watching the matrix.'],
['sprint','Sprint planner','Estimate tasks, run a sprint and calibrate your estimates from the timesheet.'],
['boss','Final boss','Build a complete software system in ten steps. Land 8 hits before you lose 3 lives to defeat the Legacy System.']];
function renderHub(){
  const solved=CODE.filter(x=>mastered[x.id]||mastered[x.id+'-py']).length,mm=MEMLV.filter(x=>mastered[x.id]).length,rooms=Math.min(LD.cleared,ROOMS.length);
  const vz=['viz-sort','viz-hash','viz-bst','viz-stack'].filter(x=>mastered[x]).length,cc=CIRCUITS.filter(x=>x.kind==='challenge'),nj=NET_SCENARIOS.filter(x=>mastered[x.id]).length;
  const st={viz:`${vz} of 4 challenges done`,circ:`${cc.filter(x=>mastered[x.id]).length} of ${cc.length} circuits built`,net:`${nj} of ${NET_SCENARIOS.length} journeys complete`,code:`${solved} of ${CODE.length} solved`,mem:`${mm} of ${MEMLV.length} levels done`,logic:`${rooms} of ${ROOMS.length} rooms cleared`,lab:`${LAB.count} targets matched`,sprint:`${spHist.length} sprints run`,boss:`${bossWins} win${bossWins===1?'':'s'}`};
  $('hub').innerHTML=LABS.map(([k,n,d])=>`<button type="button" class="hubc${k==='boss'?' boss':''}" data-lab="${k}"><b>${n}</b><span>${d}</span><small>${st[k]}</small></button>`).join('')}
$('hub').onclick=e=>{const b=e.target.closest('[data-lab]');if(b)openLab(b.dataset.lab)};
function openLab(k){for(const x of document.querySelectorAll('[data-tab]'))x.setAttribute('aria-selected',x.dataset.tab==='labs');
  if(k==='boss'){startBoss();return}
  ({viz:()=>{view('vViz');vzRender()},circ:()=>{view('vCirc');renderCircuit()},net:()=>{view('vNet');renderNet()},code:()=>{view('vCode');cbShow()},mem:()=>{view('vMem');mmStart(MM.lv)},logic:()=>{view('vLogic');ldRender()},lab:()=>{view('vLab');labDraw()},sprint:()=>{view('vSprint');renderSprint()}})[k]()}
document.addEventListener('click',e=>{if(e.target.closest('[data-back]')){for(const x of document.querySelectorAll('[data-tab]'))x.setAttribute('aria-selected',x.dataset.tab==='labs');view('vLabs');renderHub()}});
