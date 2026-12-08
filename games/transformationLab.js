// © 2026 Andrianna Mitchell. All rights reserved. Part of Synwoven; see LICENSE.
// Lab: Transformation Lab (rotate, scale, translate onto a target; live matrix).
// ---------- transformation lab ----------
const HOUSE=[[-15,-15],[15,-15],[15,8],[0,22],[-15,8]],DOOR=[[-10,-15],[-3,-15],[-3,-2],[-10,-2]];
const LAB={r:0,s:1,tx:0,ty:0,ord:'trs',tgt:null,hit:false,count:+load('bq-lab',0)||0};
const mul=(A,B)=>A.map((row,i)=>B[0].map((_,j)=>row.reduce((a,_,k)=>a+A[i][k]*B[k][j],0)));
function labM(r,s,tx,ty,ord){const a=r*Math.PI/180,c=Math.cos(a),n=Math.sin(a);
  const S=[[s,0,0],[0,s,0],[0,0,1]],R=[[c,-n,0],[n,c,0],[0,0,1]],T=[[1,0,tx],[0,1,ty],[0,0,1]];
  return ord==='trs'?mul(mul(T,R),S):mul(mul(S,R),T)}
const apply=(M,pts)=>pts.map(([x,y])=>[M[0][0]*x+M[0][1]*y+M[0][2],M[1][0]*x+M[1][1]*y+M[1][2]]);
const ptsStr=p=>p.map(([x,y])=>x.toFixed(2)+','+y.toFixed(2)).join(' ');
function labTarget(){const pick=(a,b,st)=>a+st*Math.floor(Math.random()*((b-a)/st+1));
  let t;do{t={r:pick(-165,180,15),s:+pick(.5,1.6,.1).toFixed(1),tx:pick(-50,50,10),ty:pick(-50,50,10)}}while(Math.abs(t.r)<15&&Math.abs(t.s-1)<.15);
  LAB.tgt=t;LAB.hit=false;$('labReveal').textContent='Reveal target values';labDraw()}
function labDraw(){
  const M=labM(LAB.r,LAB.s,LAB.tx,LAB.ty,LAB.ord),t=LAB.tgt,TM=labM(t.r,t.s,t.tx,t.ty,'trs');
  let grid='';for(let v=-90;v<=90;v+=10)grid+=`<line x1="${v}" y1="-100" x2="${v}" y2="100" class="${v?'gl':'ax'}"/><line x1="-100" y1="${v}" x2="100" y2="${v}" class="${v?'gl':'ax'}"/>`;
  const hp=apply(M,HOUSE),tp=apply(TM,HOUSE),o=apply(M,[[0,0]])[0];
  $('labSvg').innerHTML=`<g transform="scale(1,-1)">${grid}${$('labShow').checked?`<polygon points="${ptsStr(tp)}" class="tg"/><polygon points="${ptsStr(apply(TM,DOOR))}" class="tg"/>`:''}
    <polygon points="${ptsStr(hp)}" class="hs"/><polygon points="${ptsStr(apply(M,DOOR))}" class="dr"/><circle cx="${o[0]}" cy="${o[1]}" r="2.2" class="pv"/></g>`;
  $('vR').textContent=LAB.r+'°';$('vS').textContent=LAB.s.toFixed(2)+'×';$('vX').textContent=LAB.tx;$('vY').textContent=LAB.ty;
  const f=x=>(Math.abs(x)<.005?0:x).toFixed(2);
  $('labMat').innerHTML=M.map(r=>`<tr>${r.map(x=>`<td>${f(x)}</td>`).join('')}</tr>`).join('');
  $('labForm').textContent=LAB.ord==='trs'?'M = T · R · S   (scale first, then rotate, then translate)':'M = S · R · T   (translate first, then rotate, then scale)';
  const L=[`model = glm::translate(model, glm::vec3(${LAB.tx}.0f, ${LAB.ty}.0f, 0.0f));`,`model = glm::rotate(model, glm::radians(${LAB.r}.0f), glm::vec3(0, 0, 1));`,`model = glm::scale(model, glm::vec3(${LAB.s.toFixed(2)}f, ${LAB.s.toFixed(2)}f, 1.0f));`];
  $('labCode').textContent='glm::mat4 model(1.0f);\n'+(LAB.ord==='trs'?L:L.slice().reverse()).join('\n');
  const d=hp.reduce((a,p,i)=>a+Math.hypot(p[0]-tp[i][0],p[1]-tp[i][1]),0)/hp.length;
  if(d<3&&!LAB.hit){LAB.hit=true;LAB.count++;put('bq-lab',LAB.count)}
  const on=d<3;
  $('labStatus').innerHTML=on?`<b class="right">Matched!</b> Targets matched: ${LAB.count}. Press New target for another.`:`Average distance from target: ${d.toFixed(1)} units. Get it under 3 to match. Targets matched: ${LAB.count}.`;
  $('labStatus').className=on?'hit':''}
function labSync(){$('rR').value=LAB.r;$('rS').value=LAB.s;$('rX').value=LAB.tx;$('rY').value=LAB.ty;labDraw()}
for(const [id,k] of [['rR','r'],['rS','s'],['rX','tx'],['rY','ty']])$(id).oninput=e=>{LAB[k]=+e.target.value;labDraw()};
$('labShow').onchange=labDraw;
seg('sOrd2',[['trs','Scale, rotate, translate'],['srt','Translate, rotate, scale']],v=>LAB.ord===v,v=>{LAB.ord=v;if(LAB.tgt)labDraw()});
$('labReset').onclick=()=>{Object.assign(LAB,{r:0,s:1,tx:0,ty:0});labSync()};
$('labNew').onclick=()=>{labTarget()};
$('labReveal').onclick=()=>{const t=LAB.tgt;$('labReveal').textContent=`Target: rotate ${t.r}°, scale ${t.s.toFixed(1)}×, X ${t.tx}, Y ${t.ty}`};
labTarget();
