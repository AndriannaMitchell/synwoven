// © 2026 Andrianna Mitchell. All rights reserved. Part of Synwoven; see LICENSE.
// Lab: Algorithm Visualizer. Step through sorting, linked lists, stacks and queues, hash tables and binary search trees.
// The algorithms themselves live in engine/algorithms.js; this file draws them and handles the controls.
const AV = BQ_ALGO;

// A small step player shared by every view: back, play/pause, step, speed.
function vzPlayer(render) {
  if (typeof VZP !== 'undefined' && VZP) VZP.stop();
  const P = { F: [], i: 0, t: null, speed: 650 };
  P.load = F => { P.stop(); P.F = F; P.i = 0; P.draw(); };
  P.draw = () => { if (P.F.length) render(P.F[P.i], P.i, P.F.length); P.sync(); };
  P.go = i => { P.i = Math.max(0, Math.min(P.F.length - 1, i)); P.draw(); };
  P.stop = () => { clearInterval(P.t); P.t = null; P.sync(); };
  P.play = () => {
    if (P.t) return P.stop();
    if (P.i >= P.F.length - 1) P.i = 0;
    P.t = setInterval(() => { if (P.i >= P.F.length - 1 || !$('vzPlay') || $('vViz').hidden) return P.stop(); P.i++; P.draw(); }, P.speed);
    P.draw();
  };
  P.end = () => { P.stop(); P.go(P.F.length - 1); };
  P.sync = () => {
    const b = $('vzPlay'); if (b) b.textContent = P.t ? 'Pause' : 'Play';
    const s = $('vzStep'); if (s) s.textContent = P.F.length ? `Step ${P.i + 1} of ${P.F.length}` : '';
  };
  return P;
}
const vzCtl = () => `<div class="vzctl"><button type="button" class="ghost" data-pa="back">Back</button><button type="button" class="btn" id="vzPlay" data-pa="play">Play</button><button type="button" class="ghost" data-pa="step">Step</button><button type="button" class="ghost" data-pa="end">Skip to end</button><label class="vzspeed">Speed <input type="range" min="1" max="5" value="3" data-pa="speed" aria-label="Animation speed"></label><span class="note" id="vzStep"></span></div>`;
let VZP = null, vzView = 'sort';
$('vzBody').addEventListener('click', e => {
  const b = e.target.closest('[data-pa]'); if (!b || !VZP || b.dataset.pa === 'speed') return;
  ({ back: () => { VZP.stop(); VZP.go(VZP.i - 1); }, play: VZP.play, step: () => { VZP.stop(); VZP.go(VZP.i + 1); }, end: VZP.end })[b.dataset.pa]();
});
$('vzBody').addEventListener('input', e => { if (e.target.dataset.pa === 'speed' && VZP) VZP.speed = [1300, 900, 650, 380, 160][+e.target.value - 1]; });
seg('sVz', [['sort', 'Sorting'], ['list', 'Linked list'], ['sq', 'Stack and queue'], ['hash', 'Hash table'], ['bst', 'Binary search tree']], v => vzView === v, v => { vzView = v; vzRender(); });
function vzRender() { if (VZP) VZP.stop(); ({ sort: vzSort, list: vzList, sq: vzSQ, hash: vzHash, bst: vzBST })[vzView](); }
const vzNote = t => `<p class="vznote" aria-live="polite">${t}</p>`;
const vzCx = rows => `<table class="cx">${rows.map(([k, v]) => `<tr><th>${esc(k)}</th><td>${esc(v)}</td></tr>`).join('')}</table>`;

// ---------- sorting ----------
const VS = { alg: 'bubble', n: 10, arr: [], pred: null, predDone: false };
const vsRand = n => Array.from({ length: n }, () => 5 + Math.floor(Math.random() * 95));
function vsSet(kind) {
  const a = vsRand(VS.n);
  if (kind === 'nearly') { a.sort((x, y) => x - y); for (let k = 0; k < 2; k++) { const i = Math.floor(Math.random() * (a.length - 1)); [a[i], a[i + 1]] = [a[i + 1], a[i]]; } }
  if (kind === 'reversed') a.sort((x, y) => y - x);
  VS.arr = a; VS.kind = kind; VS.pred = null; VS.predDone = false;
}
function vzSort() {
  if (!VS.arr.length) vsSet('random');
  const S = AV.SORTS[VS.alg];
  $('vzBody').innerHTML = `<div class="bar2"><select id="vsAlg" aria-label="Algorithm">${Object.entries(AV.SORTS).map(([k, s]) => `<option value="${k}"${k === VS.alg ? ' selected' : ''}>${s.name}</option>`).join('')}</select>
    <div class="seg" id="vsData" role="group" aria-label="Data">${[['random', 'Random'], ['nearly', 'Nearly sorted'], ['reversed', 'Reversed']].map(([k, l]) => `<button type="button" data-k="${k}" aria-pressed="${VS.kind === k}">${l}</button>`).join('')}</div>
    <select id="vsN" aria-label="Size">${[8, 10, 14, 18].map(n => `<option${n === VS.n ? ' selected' : ''}>${n}</option>`).join('')}</select></div>
    <div class="vzgrid"><div><div class="bars" id="vsBars"></div>${vzNote('')}<div class="vzstats" id="vsStats"></div>${vzCtl()}</div>
    <div class="vzside"><h3>${S.name}</h3><p class="note">${esc(S.how)}</p>${vzCx([['Best', S.best], ['Average', S.avg], ['Worst', S.worst], ['Extra space', S.space], ['Stable', S.stable ? 'Yes' : 'No']])}</div></div>
    <div class="vzcmp"><h3>Compare all five on this exact array</h3><p class="note">Predict first: which algorithm will need the fewest comparisons?</p>
    <div class="seg" id="vsPred">${Object.entries(AV.SORTS).map(([k, s]) => `<button type="button" data-k="${k}" aria-pressed="${VS.pred === k}">${s.name}</button>`).join('')}</div>
    <div class="go" style="margin-top:10px"><button type="button" class="btn alt" id="vsCmp">Compare all five</button></div><div id="vsOut"></div></div>`;
  VZP = vzPlayer(f => {
    const mx = Math.max(...f.a), cmp = new Set(f.cmp || []), sw = new Set(f.sw || []), done = new Set(f.done);
    $('vsBars').innerHTML = f.a.map((v, i) => { const out = f.range && (i < f.range[0] || i > f.range[1]);
      const cls = sw.has(i) ? 'sw' : cmp.has(i) ? 'cmp' : f.piv === i ? 'piv' : done.has(i) ? 'done' : '';
      return `<div class="barc${out ? ' out' : ''}"><div class="bar ${cls}" style="height:${Math.max(6, v / mx * 100)}%"></div><span>${v}</span></div>`; }).join('');
    document.querySelector('#vzBody .vznote').textContent = f.note;
    $('vsStats').innerHTML = `<span><em>Comparisons</em>${f.c}</span><span><em>${VS.alg === 'merge' ? 'Writes' : 'Swaps'}</em>${f.s}</span><span class="legend"><i class="cmp"></i>comparing <i class="sw"></i>moving <i class="piv"></i>${VS.alg === 'quick' ? 'pivot' : VS.alg === 'insertion' ? 'inserting' : 'current minimum'} <i class="done"></i>final</span>`;
  });
  VZP.load(S.run(VS.arr));
  $('vsAlg').onchange = () => { VS.alg = $('vsAlg').value; vzSort(); };
  $('vsN').onchange = () => { VS.n = +$('vsN').value; vsSet(VS.kind || 'random'); vzSort(); };
  $('vsData').onclick = e => { const b = e.target.closest('button'); if (b) { vsSet(b.dataset.k); vzSort(); } };
  $('vsPred').onclick = e => { const b = e.target.closest('button'); if (!b || VS.predDone) return; VS.pred = b.dataset.k; $('vsPred').querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b)); };
  $('vsCmp').onclick = () => {
    const C = AV.sortCounts(VS.arr), min = Math.min(...Object.values(C).map(x => x.c)), mx = Math.max(...Object.values(C).map(x => x.c));
    let msg = '';
    if (VS.pred && !VS.predDone) {
      VS.predDone = true;
      if (C[VS.pred].c === min) { const first = award('viz-sort', 150); msg = `<p class="right"><b>Good prediction.</b> ${first ? '+150 XP, and Data structures and algorithms progress.' : ''}</p>`; }
      else msg = `<p class="wrong"><b>Not this time.</b> ${AV.SORTS[VS.pred].name} needed ${C[VS.pred].c} comparisons. Try a nearly sorted or reversed array next.</p>`;
    } else if (!VS.pred) msg = '<p class="note">Tip: pick a prediction before comparing to earn credit.</p>';
    $('vsOut').innerHTML = msg + `<table class="cmpt"><thead><tr><th>Algorithm</th><th>Comparisons</th><th></th><th>Swaps or writes</th></tr></thead><tbody>${Object.entries(C).map(([k, x]) => `<tr class="${x.c === min ? 'best' : ''}"><td>${AV.SORTS[k].name}</td><td class="nm">${x.c}</td><td class="bt"><span class="meter"><i style="width:${x.c / mx * 100}%"></i></span></td><td class="nm">${x.s}</td></tr>`).join('')}</tbody></table>
      <p class="note">${VS.kind === 'nearly' ? 'On nearly sorted data, insertion sort and bubble sort (with its early exit) shine, while quicksort with a last-element pivot struggles.' : VS.kind === 'reversed' ? 'Reversed data is the worst case for bubble and insertion sort, and for quicksort with a last-element pivot. Merge sort does not care about the order.' : 'On random data, merge sort and quicksort usually need far fewer comparisons than the O(n²) algorithms, and the gap grows quickly with size.'}</p>`;
  };
}

// ---------- linked list ----------
const VL = { vals: [12, 7, 33, 21] };
function vlFrames(op, x, idx) {
  const a = VL.vals.slice(), F = [];
  const fr = (vals, note, o = {}) => F.push({ vals: vals.slice(), note, cur: null, prev: null, hl: null, next: null, detached: null, del: null, ...o });
  const nextOf = (vals, i) => i + 1 < vals.length ? vals[i + 1] : 'null';
  if (op === 'head') {
    fr(a, `Create a new node holding ${x}.`, { detached: { v: x, next: '?' } });
    fr(a, `Point the new node's next at the current head${a.length ? ` (${a[0]})` : ' (null)'}.`, { detached: { v: x, next: a.length ? a[0] : 'null' } });
    a.unshift(x); fr(a, `Move head to the new node. Done in O(1): no other node was touched.`, { hl: 0 });
  } else if (op === 'tail' || op === 'at') {
    const pos = op === 'tail' ? a.length : Math.max(0, Math.min(idx, a.length));
    if (pos === 0) return vlFrames('head', x);
    fr(a, `To insert at position ${pos}, walk from head to the node before it.`, { cur: 0 });
    for (let i = 1; i < pos; i++) fr(a, `Follow next: cur moves to ${a[i]}.`, { cur: i });
    fr(a, `Create a node holding ${x} whose next is ${nextOf(a, pos - 1)}.`, { cur: pos - 1, detached: { v: x, next: nextOf(a, pos - 1) } });
    a.splice(pos, 0, x);
    fr(a, `Point ${a[pos - 1]}'s next at the new node. Walking took ${pos} step${pos > 1 ? 's' : ''}: O(n)${op === 'tail' ? '. Keeping a tail pointer would make this O(1).' : '.'}`, { hl: pos });
  } else if (op === 'delete') {
    const i = a.indexOf(x);
    fr(a, `Find ${x}, keeping track of the previous node.`, { cur: 0 });
    for (let k = 1; k <= (i < 0 ? a.length - 1 : i); k++) fr(a, `${a[k - 1]} is not ${x}; move on.`, { cur: k, prev: k - 1 });
    if (i < 0) { fr(a, `Reached null: ${x} is not in the list.`); return F; }
    fr(a, i === 0 ? `${x} is the head, so move head to its next node.` : `Set ${a[i - 1]}'s next to ${nextOf(a, i)}, skipping ${x}.`, { cur: i, prev: i - 1 >= 0 ? i - 1 : null, del: i, next: i > 0 ? { at: i - 1, to: nextOf(a, i) } : null });
    a.splice(i, 1); fr(a, `${x} is unlinked. Finding it took O(n); the unlinking itself is O(1).`);
  } else if (op === 'search') {
    for (let k = 0; k < a.length; k++) { fr(a, a[k] === x ? `Found ${x} at position ${k} after ${k + 1} step${k ? 's' : ''}.` : `${a[k]} is not ${x}; follow next.`, { cur: k, hl: a[k] === x ? k : null }); if (a[k] === x) return F; }
    fr(a, `Reached null: ${x} is not in the list. Linked lists have no index, so search is O(n).`);
  } else if (op === 'reverse') {
    const nexts = a.map((_, i) => nextOf(a, i));
    fr(a, 'Reverse in place with three pointers: prev starts at null, cur at head.', { cur: 0, nexts: nexts.slice() });
    for (let i = 0; i < a.length; i++) {
      nexts[i] = i === 0 ? 'null' : a[i - 1];
      fr(a, `Save next, point ${a[i]} back at ${nexts[i]}, then move prev and cur forward.`, { cur: i + 1 < a.length ? i + 1 : null, prev: i, nexts: nexts.slice() });
    }
    a.reverse(); fr(a, 'cur is null, so prev is the new head. Reversed in O(n) time and O(1) extra space.', { hl: 0 });
  }
  if (op !== 'search') VL.vals = a;
  return F;
}
function vzList() {
  $('vzBody').innerHTML = `<div class="bar2"><input type="number" id="vlV" value="5" aria-label="Value" style="max-width:110px"><input type="number" id="vlI" value="2" min="0" aria-label="Position" style="max-width:110px">
    <div class="go">${[['head', 'Insert at head'], ['tail', 'Insert at tail'], ['at', 'Insert at position'], ['delete', 'Delete value'], ['search', 'Search'], ['reverse', 'Reverse']].map(([k, l]) => `<button type="button" class="ghost" data-op="${k}">${l}</button>`).join('')}</div></div>
    <div class="vzgrid"><div><div class="ll" id="vlBox"></div>${vzNote('')}${vzCtl()}</div>
    <div class="vzside"><h3>Singly linked list</h3><p class="note">Each node stores a value and a reference to the next node. There is no index, so reaching position k means following k links.</p>${vzCx([['Access by position', 'O(n)'], ['Insert or delete at head', 'O(1)'], ['Insert at tail', 'O(n), or O(1) with a tail pointer'], ['Search', 'O(n)'], ['Extra space per item', 'One reference']])}</div></div>`;
  VZP = vzPlayer(f => {
    const box = f.vals.map((v, i) => {
      const nx = f.next && f.next.at === i ? f.next.to : f.nexts ? f.nexts[i] : (i + 1 < f.vals.length ? f.vals[i + 1] : 'null');
      const tags = [i === 0 && !f.nexts ? 'head' : '', f.cur === i ? 'cur' : '', f.prev === i ? 'prev' : ''].filter(Boolean);
      return `<div class="node${f.hl === i ? ' hl' : ''}${f.cur === i ? ' cur' : ''}${f.del === i ? ' del' : ''}"><b>${v}</b><small>next: ${nx}</small><span class="tags">${tags.join(' · ')}</span></div>`;
    }).join('<span class="arr" aria-hidden="true">→</span>');
    $('vlBox').innerHTML = (box || '<span class="note">The list is empty: head is null.</span>') + (f.vals.length ? '<span class="arr" aria-hidden="true">→</span><span class="nul">null</span>' : '') +
      (f.detached ? `<div class="detached"><div class="node new"><b>${f.detached.v}</b><small>next: ${f.detached.next}</small><span class="tags">new</span></div></div>` : '');
    document.querySelector('#vzBody .vznote').textContent = f.note;
  });
  VZP.load([{ vals: VL.vals.slice(), note: 'Choose an operation to watch it step by step.', cur: null }]);
  $('vzBody').querySelector('.bar2').onclick = e => {
    const b = e.target.closest('[data-op]'); if (!b) return;
    const v = parseInt($('vlV').value, 10), i = parseInt($('vlI').value, 10);
    if (['head', 'tail', 'at', 'delete', 'search'].includes(b.dataset.op) && Number.isNaN(v)) return;
    if (['head', 'tail', 'at'].includes(b.dataset.op) && VL.vals.length >= 8) { document.querySelector('#vzBody .vznote').textContent = 'The list holds up to 8 nodes here so everything fits on screen. Delete one first.'; return; }
    VZP.load(vlFrames(b.dataset.op, v, i)); VZP.play();
  };
}

// ---------- stack and queue ----------
const VQ = { mode: 'stack', stack: [4, 9], buf: Array(8).fill(null), head: 0, count: 0, msg: '', streak: 0, cur: '{[()()]}', guess: null };
function vqBracket() {
  const opens = '([{', closes = ')]}', n = 4 + Math.floor(Math.random() * 3) * 2;
  if (Math.random() < 0.5) { let s = '', st = []; while (s.length < n) { if (st.length && (Math.random() < 0.5 || s.length + st.length >= n)) s += closes[opens.indexOf(st.pop())]; else { const o = opens[Math.floor(Math.random() * 3)]; st.push(o); s += o; } } return s; }
  return Array.from({ length: n }, () => (opens + closes)[Math.floor(Math.random() * 6)]).join('');
}
function vzSQ() {
  const sub = `<div class="seg" id="vqMode">${[['stack', 'Stack'], ['queue', 'Queue'], ['brackets', 'Bracket checker']].map(([k, l]) => `<button type="button" data-k="${k}" aria-pressed="${VQ.mode === k}">${l}</button>`).join('')}</div>`;
  if (VQ.mode === 'stack') {
    $('vzBody').innerHTML = `<div class="bar2">${sub}<input type="number" id="vqV" value="7" aria-label="Value" style="max-width:110px"><div class="go"><button type="button" class="ghost" data-op="push">Push</button><button type="button" class="ghost" data-op="pop">Pop</button><button type="button" class="ghost" data-op="peek">Peek</button></div></div>
      <div class="vzgrid"><div><div class="stk">${VQ.stack.length ? VQ.stack.map((v, i) => `<div class="cell${i === VQ.stack.length - 1 ? ' top' : ''}">${v}${i === VQ.stack.length - 1 ? '<small>top</small>' : ''}</div>`).reverse().join('') : '<p class="note">Empty stack</p>'}</div>${vzNote(VQ.msg || 'Last in, first out: you can only add or remove at the top.')}</div>
      <div class="vzside"><h3>Stack (LIFO)</h3><p class="note">Used for undo, the browser back button, function calls (the call stack) and checking brackets.</p>${vzCx([['Push', 'O(1)'], ['Pop', 'O(1)'], ['Peek', 'O(1)'], ['Search', 'O(n)']])}</div></div>`;
  } else if (VQ.mode === 'queue') {
    const items = Array.from({ length: VQ.count }, (_, k) => VQ.buf[(VQ.head + k) % 8]), tail = (VQ.head + VQ.count) % 8;
    $('vzBody').innerHTML = `<div class="bar2">${sub}<input type="number" id="vqV" value="7" aria-label="Value" style="max-width:110px"><div class="go"><button type="button" class="ghost" data-op="enq">Enqueue</button><button type="button" class="ghost" data-op="deq">Dequeue</button><button type="button" class="ghost" data-op="qpeek">Peek front</button></div></div>
      <div class="vzgrid"><div><p class="lbl">Queue (front on the left)</p><div class="qrow">${items.length ? items.map((v, i) => `<div class="cell${i === 0 ? ' top' : ''}">${v}${i === 0 ? '<small>front</small>' : i === items.length - 1 ? '<small>back</small>' : ''}</div>`).join('') : '<p class="note">Empty queue</p>'}</div>
      <p class="lbl" style="margin-top:16px">Inside: a circular buffer with 8 slots</p><div class="qrow circ">${VQ.buf.map((v, i) => { const used = (i - VQ.head + 8) % 8 < VQ.count; return `<div class="cell${used ? ' used' : ''}">${used ? v : ''}<small>${i}${i === VQ.head ? ' head' : ''}${i === tail && VQ.count < 8 ? ' tail' : ''}</small></div>`; }).join('')}</div>
      ${vzNote(VQ.msg || 'First in, first out. Watch head and tail wrap around the end of the array instead of shifting items.')}</div>
      <div class="vzside"><h3>Queue (FIFO)</h3><p class="note">Used for print jobs, task schedulers, breadth-first search and message queues. A circular buffer gives O(1) operations without shifting.</p>${vzCx([['Enqueue', 'O(1)'], ['Dequeue', 'O(1)'], ['Peek', 'O(1)'], ['Capacity here', '8']])}</div></div>`;
  } else {
    $('vzBody').innerHTML = `<div class="bar2">${sub}</div><div class="vzgrid"><div>
      <p class="lbl">Is this string balanced?</p><p class="brs">${[...VQ.cur].map((ch, i) => `<span data-i="${i}">${esc(ch)}</span>`).join('')}</p>
      <div class="go"><button type="button" class="btn" data-g="1">Balanced</button><button type="button" class="btn alt" data-g="0">Not balanced</button><button type="button" class="ghost" id="vqNew">New string</button></div>
      <p class="note" style="margin-top:8px">Predict first, then watch the stack check it. Three correct in a row earns credit. Current streak: <b>${VQ.streak}</b></p>
      <div class="stk small" id="vqStk"></div>${vzNote('')}${vzCtl()}</div>
      <div class="vzside"><h3>Why a stack?</h3><p class="note">Every opening bracket is pushed. A closing bracket must match the most recent unmatched opener, which is exactly the top of the stack. Compilers and code editors use this to match brackets.</p>${vzCx([['Time', 'O(n)'], ['Extra space', 'O(n) in the worst case']])}</div></div>`;
    VZP = vzPlayer(f => {
      document.querySelectorAll('.brs span').forEach((s, i) => s.className = i === f.i ? (f.act === 'mismatch' ? 'bad' : 'on') : i < f.i ? 'seen' : '');
      $('vqStk').innerHTML = f.stack.length ? f.stack.map((c, i) => `<div class="cell${i === f.stack.length - 1 ? ' top' : ''}">${esc(c)}</div>`).reverse().join('') : '<p class="note">Stack empty</p>';
      document.querySelector('#vzBody .vznote').textContent = f.note;
    });
    const trace = AV.bracketTrace(VQ.cur);
    const notes = s => s.act === 'push' ? `${s.ch} opens a group: push it.` : s.act === 'pop' ? `${s.ch} matches the top of the stack: pop.` : s.act === 'mismatch' ? `${s.ch} does not match ${s.stack.length ? 'the top, ' + s.stack[s.stack.length - 1] : 'anything (the stack is empty)'}. Not balanced.` : s.act === 'leftover' ? 'End of string, but the stack still has openers. Not balanced.' : s.act === 'empty' ? 'End of string and the stack is empty. Balanced!' : 'Skip.';
    const frames = [{ i: -1, stack: [], note: 'Make your prediction, then press Play.', act: '' }].concat(trace.steps.map(s => ({ ...s, note: notes(s) })));
    VZP.load(frames);
    $('vzBody').querySelectorAll('[data-g]').forEach(b => b.onclick = () => {
      if (VQ.guess !== null) return; VQ.guess = b.dataset.g === '1';
      const right = VQ.guess === trace.ok; VQ.streak = right ? VQ.streak + 1 : 0;
      let extra = ''; if (right && VQ.streak >= 3 && award('viz-stack', 150)) extra = ' Three in a row: +150 XP!';
      VZP.play(); setTimeout(() => { const n = document.querySelector('#vzBody .vznote'); if (n) n.insertAdjacentHTML('afterend', `<p class="${right ? 'right' : 'wrong'}" id="vqRes"><b>${right ? 'Correct.' : 'Not quite.'}</b> It is ${trace.ok ? '' : 'not '}balanced.${extra}</p>`); }, 50);
    });
    $('vqNew').onclick = () => { VQ.cur = vqBracket(); VQ.guess = null; vzSQ(); };
  }
  $('vqMode').onclick = e => { const b = e.target.closest('button'); if (b) { VQ.mode = b.dataset.k; VQ.msg = ''; vzSQ(); } };
  const ops = $('vzBody').querySelector('.bar2 .go');
  if (ops && VQ.mode !== 'brackets') ops.onclick = e => {
    const b = e.target.closest('[data-op]'); if (!b) return; const v = parseInt($('vqV').value, 10), op = b.dataset.op;
    if (op === 'push') { if (VQ.stack.length >= 8) VQ.msg = 'This demo stack holds 8 items. In real programs, pushing too much causes a stack overflow.'; else if (!Number.isNaN(v)) { VQ.stack.push(v); VQ.msg = `Pushed ${v} onto the top.`; } }
    if (op === 'pop') VQ.msg = VQ.stack.length ? `Popped ${VQ.stack.pop()} from the top.` : 'The stack is empty: popping now would be a stack underflow error.';
    if (op === 'peek') VQ.msg = VQ.stack.length ? `The top is ${VQ.stack[VQ.stack.length - 1]}. Peek does not remove it.` : 'The stack is empty.';
    if (op === 'enq') { if (VQ.count >= 8) VQ.msg = 'The buffer is full. A growable queue would allocate a bigger array and copy the items over.'; else if (!Number.isNaN(v)) { VQ.buf[(VQ.head + VQ.count) % 8] = v; VQ.count++; VQ.msg = `Enqueued ${v} at the back (slot ${(VQ.head + VQ.count - 1) % 8}).`; } }
    if (op === 'deq') { if (!VQ.count) VQ.msg = 'The queue is empty.'; else { const x = VQ.buf[VQ.head]; VQ.buf[VQ.head] = null; VQ.head = (VQ.head + 1) % 8; VQ.count--; VQ.msg = `Dequeued ${x} from the front. Head moves forward instead of shifting every item.`; } }
    if (op === 'qpeek') VQ.msg = VQ.count ? `The front is ${VQ.buf[VQ.head]}.` : 'The queue is empty.';
    vzSQ();
  };
}

// ---------- hash table ----------
const VH = { size: 7, mode: 'chain', table: null, predict: true, streak: 0, pending: null };
const vhReset = () => { VH.table = VH.mode === 'chain' ? Array.from({ length: VH.size }, () => []) : Array(VH.size).fill(null); };
function vzHash() {
  if (!VH.table || VH.table.length !== VH.size || Array.isArray(VH.table[0]) !== (VH.mode === 'chain')) vhReset();
  $('vzBody').innerHTML = `<div class="bar2"><div class="seg" id="vhMode">${[['chain', 'Chaining'], ['probe', 'Linear probing']].map(([k, l]) => `<button type="button" data-k="${k}" aria-pressed="${VH.mode === k}">${l}</button>`).join('')}</div>
    <div class="seg" id="vhSize">${[5, 7, 11].map(k => `<button type="button" data-k="${k}" aria-pressed="${VH.size === k}">${k} buckets</button>`).join('')}</div>
    <input type="text" id="vhK" value="cat" maxlength="12" aria-label="Key" style="max-width:150px"><div class="go"><button type="button" class="ghost" data-op="ins">Insert</button><button type="button" class="ghost" data-op="find">Search</button><button type="button" class="ghost" data-op="sample">Insert sample words</button><button type="button" class="ghost" data-op="clear">Clear</button></div>
    <label class="inc"><input type="checkbox" id="vhPred"${VH.predict ? ' checked' : ''}> Predict the bucket first</label></div>
    <div class="vzgrid"><div><div class="calc" id="vhCalc">hash(key) = sum of character codes, mod ${VH.size}</div><div class="htab" id="vhTab"></div>${vzNote('')}${vzCtl()}</div>
    <div class="vzside"><h3>Hash table · ${VH.mode === 'chain' ? 'separate chaining' : 'linear probing'}</h3><p class="note">${VH.mode === 'chain' ? 'Keys that hash to the same bucket share a small list in that bucket.' : 'If a bucket is taken, try the next one, wrapping around, until an empty one is found.'}</p>
    <div id="vhStats"></div></div></div>`;
  vhStats();
  const draw = f => {
    $('vhTab').innerHTML = f.table.map((b, i) => `<div class="hb${f.slot === i ? ' ' + f.kind : ''}${VH.pending ? ' pick' : ''}" data-b="${i}"><span class="hi">${i}</span><span class="hv">${Array.isArray(b) ? (b.length ? b.map(k => `<span class="hk${k === f.key ? ' on' : ''}">${esc(k)}</span>`).join('<span class="harr">→</span>') : '<span class="note">empty</span>') : (b === null ? '<span class="note">empty</span>' : `<span class="hk${b === f.key ? ' on' : ''}">${esc(b)}</span>`)}</span></div>`).join('');
    $('vhCalc').innerHTML = f.calc || `hash(key) = sum of character codes, mod ${VH.size}`;
    document.querySelector('#vzBody .vznote').textContent = f.note || '';
  };
  VZP = vzPlayer(draw);
  VZP.load([{ table: VH.table, note: 'Type a key and insert it.', slot: null }]);
  const frames = (key, op) => {
    const P = AV.hashParts(key, VH.size), calc = `${[...key].map((ch, i) => `${esc(ch)}(${P.codes[i]})`).join(' + ')} = ${P.sum} → ${P.sum} mod ${VH.size} = <b>${P.index}</b>`;
    const F = [{ table: VH.table, calc, slot: P.index, kind: 'look', key, note: `"${key}" hashes to bucket ${P.index}.` }];
    if (op === 'ins') {
      const r = AV.hashInsert(VH.table, key, VH.mode);
      if (r.full) { F.push({ table: VH.table, calc, note: 'Every bucket is full. A real table would have resized long before this.' }); return { F, slot: -1 }; }
      for (const s of r.steps) {
        if (s.kind === 'occupied') F.push({ table: VH.table, calc, slot: s.slot, kind: 'busy', key, note: `Bucket ${s.slot} is taken (a collision). Probe the next bucket.` });
        else if (s.kind === 'dup') F.push({ table: VH.table, calc, slot: s.slot, kind: 'look', key, note: `"${key}" is already in the table. Keys are unique.` });
        else F.push({ table: r.table, calc, slot: s.slot, kind: 'put', key, note: s.kind === 'collide-chain' ? `Bucket ${s.slot} already has a key (a collision), so "${key}" joins its chain.` : s.kind === 'place-after-probe' ? `Bucket ${s.slot} is empty. "${key}" goes here, away from its home bucket.` : `Bucket ${s.slot} is empty. "${key}" goes here.` });
      }
      VH.table = r.table; return { F, slot: r.slot };
    }
    const r = AV.hashFind(VH.table, key, VH.mode);
    for (const s of r.steps) F.push({ table: VH.table, calc, slot: s.slot, kind: s.kind === 'found' ? 'put' : s.kind === 'occupied' ? 'busy' : 'look', key, note: s.kind === 'found' ? `Found "${key}" in bucket ${s.slot}.` : s.kind === 'occupied' ? `Bucket ${s.slot} holds a different key. Keep probing.` : VH.mode === 'chain' ? `"${key}" is not in bucket ${s.slot}'s chain, so it is not in the table.` : `Bucket ${s.slot} is empty, so "${key}" is not in the table. That is why deleting from a probing table needs special markers.` });
    return { F, slot: r.slot };
  };
  const run = (key, op) => { const r = frames(key, op); VZP.load(r.F); VZP.play(); return r; };
  $('vzBody').querySelector('.bar2').onclick = e => {
    const sel = e.target.closest('#vhMode button, #vhSize button');
    if (sel) { if (sel.closest('#vhMode')) VH.mode = sel.dataset.k; else VH.size = +sel.dataset.k; vhReset(); VH.pending = null; return vzHash(); }
    const b = e.target.closest('[data-op]'); if (!b) return;
    const key = $('vhK').value.trim().toLowerCase();
    if (b.dataset.op === 'clear') { vhReset(); VH.pending = null; return vzHash(); }
    if (b.dataset.op === 'sample') { for (const k of ['cat', 'dog', 'act', 'bird', 'owl']) VH.table = AV.hashInsert(VH.table, k, VH.mode).table; return vzHash(); }
    if (!key) return;
    if (b.dataset.op === 'ins' && VH.predict) {
      const sim = AV.hashInsert(VH.table, key, VH.mode);
      VH.pending = { key, slot: sim.slot };
      draw({ table: VH.table, note: `Where will "${key}" end up? Tap a bucket.`, calc: `hash("${esc(key)}") = sum of character codes mod ${VH.size} = ?` });
      $('vhTab').querySelectorAll('.hb').forEach(x => x.classList.add('pick'));
      return;
    }
    run(key, b.dataset.op);
    vhStats();
  };
  $('vhPred').onchange = () => { VH.predict = $('vhPred').checked; };
  $('vhTab').onclick = e => {
    const b = e.target.closest('[data-b]'); if (!b || !VH.pending) return;
    const { key, slot } = VH.pending, right = +b.dataset.b === slot; VH.pending = null;
    VH.streak = right ? VH.streak + 1 : 0;
    const credit = right && VH.streak >= 3 && award('viz-hash', 150);
    run(key, 'ins'); vhStats();
    setTimeout(() => { const n = document.querySelector('#vzBody .vznote'); if (n) n.insertAdjacentHTML('afterend', `<p class="${right ? 'right' : 'wrong'}"><b>${right ? 'Correct!' : `Not quite: it lands in bucket ${slot}.`}</b> Streak: ${VH.streak}.${credit ? ' Three in a row: +150 XP!' : ''}</p>`); }, 50);
  };
}
function vhStats() {
  const n = VH.mode === 'chain' ? VH.table.reduce((a, b) => a + b.length, 0) : VH.table.filter(x => x !== null).length, lf = n / VH.size;
  $('vhStats').innerHTML = vzCx([['Average insert or search', 'O(1)'], ['Worst case (many collisions)', 'O(n)'], ['Load factor now', `${n} ÷ ${VH.size} = ${lf.toFixed(2)}`]]) +
    `<p class="note">${lf > 0.75 ? '<b class="wrong">Load factor is above 0.75.</b> Real tables resize to about double and re-insert every key. ' : ''}Prediction streak: <b>${VH.streak}</b> (three in a row earns credit)</p>`;
}

// ---------- binary search tree ----------
const VB = { root: null, ch: null };
(() => { for (const v of [50, 30, 70, 20, 40, 60, 80]) VB.root = AV.bstInsert(VB.root, v).root; })();
function vbLayout(root) {
  const pos = {}, edges = []; let k = 0;
  const go = (n, d, parent) => { if (!n) return; go(n.l, d + 1, n.v); pos[n.v] = { x: k++, d }; if (parent !== undefined) edges.push([parent, n.v]); go(n.r, d + 1, n.v); };
  go(root, 0);
  return { pos, edges, n: k, depth: Math.max(0, ...Object.values(pos).map(p => p.d)) + 1 };
}
function vbSvg(root, f = {}) {
  const L = vbLayout(root); if (!L.n) return '<p class="note">The tree is empty.</p>';
  const W = Math.max(320, L.n * 58), H = L.depth * 70 + 20, X = v => 30 + L.pos[v].x * ((W - 60) / Math.max(1, L.n - 1)), Y = v => 30 + L.pos[v].d * 70;
  const path = new Set(f.path || []), vis = new Set(f.visited || []);
  return `<svg viewBox="0 0 ${W} ${H}" class="bst" role="img" aria-label="Binary search tree">${L.edges.map(([a, b]) => `<line x1="${X(a)}" y1="${Y(a)}" x2="${X(b)}" y2="${Y(b)}" class="${path.has(a) && path.has(b) ? 'on' : ''}"/>`).join('')}
    ${Object.keys(L.pos).map(Number).map(v => `<g class="bn${f.cur === v ? ' cur' : path.has(v) ? ' path' : ''}${vis.has(v) ? ' vis' : ''}${f.found === v ? ' found' : ''}" data-v="${v}" tabindex="0" role="button" aria-label="Node ${v}"><circle cx="${X(v)}" cy="${Y(v)}" r="20"/><text x="${X(v)}" y="${Y(v) + 5}">${v}</text></g>`).join('')}</svg>`;
}
function vzBST() {
  $('vzBody').innerHTML = `<div class="bar2"><input type="number" id="vbV" value="45" aria-label="Value" style="max-width:110px"><div class="go"><button type="button" class="ghost" data-op="ins">Insert</button><button type="button" class="ghost" data-op="find">Search</button><button type="button" class="ghost" data-op="del">Delete</button></div>
    <div class="go">${[['in', 'In-order'], ['pre', 'Pre-order'], ['post', 'Post-order'], ['level', 'Level-order']].map(([k, l]) => `<button type="button" class="ghost" data-tr="${k}">${l}</button>`).join('')}</div>
    <div class="go"><button type="button" class="ghost" data-op="rand">Random tree</button><button type="button" class="ghost" data-op="sorted">Insert 10–70 in order</button><button type="button" class="ghost" data-op="clear">Clear</button><button type="button" class="btn alt" data-op="chal">Challenge: tap in-order</button></div></div>
    <div class="vzgrid"><div><div class="bstw" id="vbBox"></div><p class="lbl" id="vbOut"></p>${vzNote('')}${vzCtl()}</div>
    <div class="vzside"><h3>Binary search tree</h3><p class="note">Every left descendant is smaller and every right descendant is larger, so each comparison discards a whole subtree.</p>
    <div id="vbStats"></div></div></div>`;
  vbStats();
  VZP = vzPlayer(f => { $('vbBox').innerHTML = vbSvg(f.root || VB.root, f); $('vbOut').textContent = f.out || ''; document.querySelector('#vzBody .vznote').textContent = f.note; });
  VZP.load([{ root: VB.root, note: 'Insert, search or delete a value, or run a traversal.' }]);
  const pathFrames = (path, v, end) => path.map((p, i) => ({ root: VB.root, path: path.slice(0, i + 1), cur: p, note: v === p ? end : `${v} ${v < p ? '<' : '>'} ${p}, so go ${v < p ? 'left' : 'right'}.` }));
  $('vzBody').querySelector('.bar2').onclick = e => {
    const b = e.target.closest('[data-op],[data-tr]'); if (!b) return;
    const v = parseInt($('vbV').value, 10), op = b.dataset.op;
    VB.ch = null;
    if (b.dataset.tr) {
      const order = AV.traverse(VB.root, b.dataset.tr), name = { in: 'In-order (left, node, right) gives sorted order', pre: 'Pre-order (node, left, right) is used to copy a tree', post: 'Post-order (left, right, node) is used to delete a tree', level: 'Level-order uses a queue to go level by level' }[b.dataset.tr];
      VZP.load([{ root: VB.root, note: name + '.' }].concat(order.map((x, i) => ({ root: VB.root, visited: order.slice(0, i + 1), cur: x, out: 'Visited: ' + order.slice(0, i + 1).join(', '), note: `Visit ${x}.` }))));
      return VZP.play();
    }
    if (op === 'rand') { VB.root = null; const s = new Set(); while (s.size < 9) s.add(5 + Math.floor(Math.random() * 90)); for (const x of s) VB.root = AV.bstInsert(VB.root, x).root; return vzBST(); }
    if (op === 'sorted') { VB.root = null; for (const x of [10, 20, 30, 40, 50, 60, 70]) VB.root = AV.bstInsert(VB.root, x).root; return vzBST(); }
    if (op === 'clear') { VB.root = null; return vzBST(); }
    if (op === 'chal') {
      if (AV.size(VB.root) < 3) return;
      VB.ch = { want: AV.traverse(VB.root, 'in'), got: [] };
      VZP.load([{ root: VB.root, note: 'Tap the nodes in in-order: left subtree, then the node, then the right subtree. Hint: that is smallest to largest.' }]);
      return;
    }
    if (Number.isNaN(v)) return;
    if (op === 'ins') {
      if (AV.size(VB.root) >= 15 && !AV.bstSearch(VB.root, v).found) { document.querySelector('#vzBody .vznote').textContent = 'This view holds up to 15 nodes. Clear or delete first.'; return; }
      const r = AV.bstInsert(VB.root, v), F = pathFrames(r.path, v, `${v} is already in the tree. BSTs usually do not store duplicates.`);
      if (r.inserted) { VB.root = r.root; F.push({ root: r.root, path: r.path.concat(v), found: v, note: `Found an empty spot: insert ${v} as a new leaf after ${r.path.length} comparison${r.path.length === 1 ? '' : 's'}.` }); }
      VZP.load(F.length ? F : [{ root: r.root, found: v, note: `${v} becomes the root.` }]); VZP.play(); vbStats(); return;
    }
    if (op === 'find') { const r = AV.bstSearch(VB.root, v), F = pathFrames(r.path, v, `Found ${v} after ${r.path.length} comparison${r.path.length === 1 ? '' : 's'}.`); if (!r.found) F.push({ root: VB.root, path: r.path, note: `Reached an empty spot: ${v} is not in the tree.` }); else F[F.length - 1].found = v; VZP.load(F); return VZP.play(); }
    if (op === 'del') {
      const s = AV.bstSearch(VB.root, v), F = pathFrames(s.path, v, `Found ${v}.`), r = AV.bstDelete(VB.root, v);
      if (!r.found) F.push({ root: VB.root, path: s.path, note: `${v} is not in the tree.` });
      else { F.push({ root: r.root, note: r.kase === 'leaf' ? `${v} was a leaf, so it is simply removed.` : r.kase === 'one' ? `${v} had one child, which takes its place.` : `${v} had two children. Its in-order successor ${r.succ} (the smallest value in its right subtree) replaces it, and the successor's old node is removed.` }); VB.root = r.root; }
      VZP.load(F); VZP.play(); vbStats();
    }
  };
  $('vbBox').onclick = e => {
    const g = e.target.closest('[data-v]'); if (!g || !VB.ch) return;
    const v = +g.dataset.v, want = VB.ch.want[VB.ch.got.length];
    if (v === want) {
      VB.ch.got.push(v);
      if (VB.ch.got.length === VB.ch.want.length) { const first = award('viz-bst', 150); VB.ch = null; VZP.load([{ root: VB.root, visited: AV.traverse(VB.root, 'in'), out: 'Visited: ' + AV.traverse(VB.root, 'in').join(', '), note: `Perfect in-order traversal: the values come out sorted.${first ? ' +150 XP!' : ''}` }]); }
      else VZP.load([{ root: VB.root, visited: VB.ch.got.slice(), out: 'Visited: ' + VB.ch.got.join(', '), note: 'Correct. Keep going.' }]);
    } else { const got = VB.ch.got.slice(); VB.ch.got = []; VZP.load([{ root: VB.root, note: `Not quite: after ${got.length ? got[got.length - 1] : 'the start'} comes ${want}. Start again from the smallest value.` }]); }
  };
}
function vbStats() {
  const h = AV.height(VB.root), n = AV.size(VB.root), best = n ? Math.ceil(Math.log2(n + 1)) : 0;
  $('vbStats').innerHTML = vzCx([['Search, insert, delete', 'O(h): O(log n) if balanced, O(n) if not'], ['Nodes', String(n)], ['Height now', String(h)], ['Best possible height', String(best)]]) +
    `<p class="note">${n && h > best + 1 ? '<b class="wrong">This tree is unbalanced.</b> Self-balancing trees (AVL, red-black) rotate nodes to keep the height near log n.' : 'Try "Insert 10–70 in order" to see what sorted input does to a plain BST.'}</p>`;
}
