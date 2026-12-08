// © 2026 Andrianna Mitchell. All rights reserved. Part of Synwoven; see LICENSE.
// Lab: Circuit Lab. Live logic-gate circuits; challenges ask you to choose gates that match a target truth table.
// Circuit content is in data/sims.js and evaluation in engine/circuits.js.
const CL = { i: 0, types: {}, inputs: {} };
const clCirc = () => CIRCUITS[CL.i];
function clReset() { const c = clCirc(); CL.types = {}; CL.inputs = Object.fromEntries(c.inputs.map(k => [k, false])); }
function clSvg(c, v) {
  const node = id => c.gates.find(g => g.id === id);
  const src = id => c.pos[id] ? [c.pos[id][0] + 18, c.pos[id][1]] : [node(id).x + 38, node(id).y];
  const cls = val => val === null || val === undefined ? 'unk' : val ? 'on' : 'off';
  const wire = (a, b, val) => { const mx = (b[0] - a[0]) / 2; return `<path class="w ${cls(val)}" d="M${a[0]} ${a[1]} C${a[0] + mx} ${a[1]},${b[0] - mx} ${b[1]},${b[0]} ${b[1]}"/>`; };
  let out = '';
  for (const g of c.gates) g.in.forEach((s, k) => { const off = g.in.length === 1 ? 0 : (k ? 12 : -12); out += wire(src(s), [g.x - 38, g.y + off], v[s]); });
  for (const o of c.outputs) out += wire(src(o.src), [o.x - 18, o.y], v[o.src]);
  for (const k of c.inputs) { const [x, y] = c.pos[k]; out += `<g class="cin ${cls(v[k])}" data-in="${k}" tabindex="0" role="button" aria-label="Input ${k} is ${v[k] ? 1 : 0}. Toggle"><circle cx="${x}" cy="${y}" r="18"/><text x="${x}" y="${y + 5}">${v[k] ? 1 : 0}</text><text class="lab" x="${x}" y="${y - 26}">${k}</text></g>`; }
  for (const g of c.gates) { const t = CL.types[g.id] || g.type; out += `<g class="gate ${g.slot ? 'slot' : ''} ${cls(v[g.id])}"><rect x="${g.x - 38}" y="${g.y - 23}" width="76" height="46" rx="12"/><text x="${g.x}" y="${g.y + 5}">${t || '?'}</text>${g.slot ? `<text class="lab" x="${g.x}" y="${g.y - 30}">${g.id}</text>` : ''}</g>`; }
  for (const o of c.outputs) out += `<g class="cout ${cls(v[o.id])}"><circle cx="${o.x}" cy="${o.y}" r="18"/><text x="${o.x}" y="${o.y + 5}">${v[o.id] === null ? '?' : v[o.id] ? 1 : 0}</text><text class="lab" x="${o.x}" y="${o.y - 26}">${esc(o.label)}</text></g>`;
  return `<svg viewBox="0 0 680 ${c.h}" class="circ" role="img" aria-label="${esc(c.title)} circuit">${out}</svg>`;
}
function renderCircuit() {
  const c = clCirc();
  if (!Object.keys(CL.inputs).length || !c.inputs.every(k => k in CL.inputs)) clReset();
  const v = BQ_CIRCUITS.evaluate(c, CL.inputs, CL.types), chk = BQ_CIRCUITS.check(c, CL.types), solved = mastered[c.id];
  $('clSel').innerHTML = CIRCUITS.map((x, i) => `<button type="button" data-i="${i}" aria-pressed="${i === CL.i}">${esc(x.title)}${mastered[x.id] ? ' ✓' : ''}</button>`).join('');
  const slots = c.gates.filter(g => g.slot);
  $('clBody').innerHTML = `<p style="margin:0 0 12px">${esc(c.intro)}</p>
    <div class="clw"><div class="stage">${clSvg(c, v)}<p class="note" style="margin:8px 6px 4px;color:#c9d2f2">Tap an input to flip it. Bright wires carry 1, dim wires carry 0.</p></div>
    <div>${slots.length ? `<p class="lbl">Choose the gates</p><div class="slots">${slots.map(g => `<label>${g.id}<select data-g="${g.id}"><option value="">Choose…</option>${g.options.map(o => `<option${CL.types[g.id] === o ? ' selected' : ''}>${o}</option>`).join('')}</select></label>`).join('')}</div>` : ''}
    <p class="lbl" style="margin-top:14px">Truth table${c.target ? ' (target vs. your circuit)' : ''}</p>
    <div style="overflow-x:auto"><table class="tt cl"><thead><tr>${c.inputs.map(k => `<th>${k}</th>`).join('')}${c.outputs.map(o => c.target ? `<th>${esc(o.id)} wanted</th><th>${esc(o.id)} yours</th>` : `<th>${esc(o.id)}</th>`).join('')}</tr></thead>
    <tbody>${chk.rows.map(r => `<tr class="${c.target && chk.complete ? (r.ok ? 'okr' : 'badr') : ''}${r.vals.every((x, i) => x === CL.inputs[c.inputs[i]]) ? ' now' : ''}">${r.vals.map(x => `<td>${x ? 1 : 0}</td>`).join('')}${r.outs.map(o => c.target ? `<td>${o.want ? 1 : 0}</td><td>${o.got === null ? '?' : o.got ? 1 : 0}</td>` : `<td>${o.got ? 1 : 0}</td>`).join('')}</tr>`).join('')}</tbody></table></div>
    ${c.kind === 'challenge' ? `<div class="go" style="margin-top:12px"><button type="button" class="btn" id="clCheck">Check my circuit</button></div>` : ''}
    <div id="clMsg">${c.kind === 'explore' || solved ? `<p class="model" style="margin-top:12px">${esc(c.explain)}</p>` : ''}</div></div></div>`;
  $('clBody').querySelectorAll('[data-g]').forEach(s => s.onchange = () => { CL.types[s.dataset.g] = s.value || undefined; renderCircuit(); });
  const tog = e => { const g = e.target.closest('[data-in]'); if (!g) return; CL.inputs[g.dataset.in] = !CL.inputs[g.dataset.in]; renderCircuit(); };
  $('clBody').querySelector('svg').onclick = tog;
  $('clBody').querySelector('svg').onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); tog(e); } };
  const b = $('clCheck');
  if (b) b.onclick = () => {
    const r = BQ_CIRCUITS.check(c, CL.types);
    if (!r.complete) { $('clMsg').innerHTML = '<p class="wrong" style="margin-top:12px">Choose a type for every gate first.</p>'; return; }
    if (r.ok) { const first = award(c.id, 150); $('clMsg').innerHTML = `<p class="right" style="margin-top:12px"><b>Your circuit matches the target on every row.</b>${first ? ' +150 XP, and Discrete math progress.' : ''}</p><p class="model">${esc(c.explain)}</p>`; $('clSel').querySelectorAll('button')[CL.i].textContent = c.title + ' ✓'; }
    else $('clMsg').innerHTML = `<p class="wrong" style="margin-top:12px"><b>${r.rows.filter(x => !x.ok).length} row${r.rows.filter(x => !x.ok).length > 1 ? 's do' : ' does'} not match.</b> The red rows show where. Flip the inputs to those values and follow the signal through each gate.</p>`;
  };
}
$('clSel').onclick = e => { const b = e.target.closest('[data-i]'); if (b) { CL.i = +b.dataset.i; clReset(); renderCircuit(); } };
