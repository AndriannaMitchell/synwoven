// Circuit Lab and Packet Journey: the logic engine is right and every challenge can actually be solved.
const test = require('node:test');
const assert = require('node:assert/strict');
const C = require('../../engine/circuits.js');
const { loadData } = require('../helpers/load.js');
const D = loadData();

test('gates follow their truth tables', () => {
  const t = [[false, false], [false, true], [true, false], [true, true]];
  const want = { AND: [0, 0, 0, 1], OR: [0, 1, 1, 1], NAND: [1, 1, 1, 0], NOR: [1, 0, 0, 0], XOR: [0, 1, 1, 0], XNOR: [1, 0, 0, 1] };
  for (const [g, w] of Object.entries(want)) assert.deepEqual(t.map(([a, b]) => +C.GATES[g](a, b)), w, g);
  assert.equal(C.GATES.NOT(true), false);
});

test('rows lists every input combination', () => {
  assert.equal(C.rows(3).length, 8);
  assert.equal(new Set(C.rows(3).map(r => r.join())).size, 8);
});

// Tries every combination of options for the slot gates.
function solutions(c) {
  const slots = c.gates.filter(g => g.slot), found = [];
  const walk = (i, types) => {
    if (i === slots.length) { if (C.check(c, types).ok) found.push({ ...types }); return; }
    for (const o of slots[i].options) walk(i + 1, { ...types, [slots[i].id]: o });
  };
  walk(0, {});
  return found;
}

test('every circuit challenge has at least one solution, and an empty circuit never passes', () => {
  for (const c of D.CIRCUITS.filter(c => c.kind === 'challenge')) {
    assert.ok(solutions(c).length > 0, `${c.id} cannot be solved`);
    assert.equal(C.check(c, {}).ok, false, `${c.id} passes with no gates chosen`);
    assert.ok(c.explain && c.intro && c.target, `${c.id} needs intro, target and explain`);
  }
});

test('circuits only wire from inputs or earlier gates', () => {
  for (const c of D.CIRCUITS) {
    const known = new Set(c.inputs);
    for (const g of c.gates) { for (const s of g.in) assert.ok(known.has(s), `${c.id}.${g.id} reads ${s} too early`); known.add(g.id); }
    for (const o of c.outputs) assert.ok(known.has(o.src), `${c.id}: output ${o.id}`);
    for (const k of c.inputs) assert.ok(c.pos[k], `${c.id}: no position for ${k}`);
  }
});

test('network scenarios are well-formed', () => {
  const nodes = new Set(D.NET_NODES.map(n => n.id));
  for (const s of D.NET_SCENARIOS) {
    assert.ok(s.frames.length > 2 && s.intro, s.id);
    for (const f of s.frames) {
      if (f.q) { assert.equal(f.o.length, 4, `${s.id}: ${f.q}`); assert.equal(new Set(f.o).size, 4); assert.ok(f.e); }
      else assert.ok(f.note, `${s.id}: a frame has no note`);
      if (f.route) for (const n of f.route) assert.ok(nodes.has(n), `${s.id}: unknown node ${n}`);
    }
  }
});

test('simulator credits have unique IDs with the reserved prefixes', () => {
  const ids = D.SIM_CREDITS.map(x => x.id);
  assert.equal(new Set(ids).size, ids.length);
  for (const id of ids) assert.match(id, /^(viz|circ|net)-/);
});
