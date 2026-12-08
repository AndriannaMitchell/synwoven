// Content integrity: every item is well-formed, IDs are unique and permanent, and every challenge's tests are correct.
const test = require('node:test');
const assert = require('node:assert/strict');
const { loadData } = require('../helpers/load.js');
const REF = require('../helpers/reference-solutions.js');
const D = loadData();
const canon = x => JSON.stringify(x, (k, v) => v && typeof v === 'object' && !Array.isArray(v) ? Object.keys(v).sort().reduce((o, k2) => (o[k2] = v[k2], o), {}) : v);
const TOPICS = ['cpp','java','py','oop','dsa','math','os','web','sql','gfx','net','sec','test','swe','sad','pm','la','calc','stats','fs','eth'];

const allIds = () => [
  ...D.QUESTIONS.map(x => x.id), ...Object.values(D.VOCAB).flat().map(x => x.id), ...D.BUGS.map(x => x.id),
  ...D.PUZZLES.map(x => x.id), ...D.INTERVIEW.map(x => x.id), ...D.CODE.map(x => x.id), ...D.MEMLV.map(x => x.id), ...D.ROOMS.map(x => x.id)
];

test('every ID is unique across all content', () => {
  const ids = allIds(), seen = new Set(), dup = ids.filter(id => seen.has(id) || !seen.add(id));
  assert.deepEqual(dup, []);
});

test('every ID from version 1 still exists (progress can always be upgraded)', () => {
  const ids = new Set(allIds()), L = D.LEGACY_IDS;
  const legacy = [...L.q, ...L.b, ...L.p, ...Object.values(L.v).flat(), ...L.iv, ...L.k, ...L.m, ...L.g];
  assert.deepEqual(legacy.filter(id => !ids.has(id)), []);
});

test('questions are well-formed', () => {
  for (const q of D.QUESTIONS) {
    assert.ok(TOPICS.includes(q.c), `${q.id}: unknown topic ${q.c}`);
    assert.ok([1, 2, 3].includes(q.d), `${q.id}: difficulty`);
    assert.ok(q.q && q.e, `${q.id}: missing question or explanation`);
    assert.equal(q.o.length, 4, `${q.id}: needs 4 options`);
    assert.equal(new Set(q.o).size, 4, `${q.id}: duplicate options`);
    assert.ok(q.id.startsWith(q.c + '-'), `${q.id}: ID should start with its topic`);
  }
});

test('no question appears twice', () => {
  const norm = s => s.toLowerCase().replace(/\s+/g, ' ').trim(), seen = new Map();
  for (const q of D.QUESTIONS) {
    const k = norm(q.q + '|' + (q.code || ''));
    assert.ok(!seen.has(k), `${q.id} duplicates ${seen.get(k)}`);
    seen.set(k, q.id);
  }
});

test('vocabulary terms are unique within each topic and have definitions', () => {
  for (const [c, list] of Object.entries(D.VOCAB)) {
    assert.ok(TOPICS.includes(c));
    const terms = new Set();
    for (const v of list) {
      assert.ok(v.t && v.d, `${v.id}: empty`);
      assert.ok(!terms.has(v.t.toLowerCase()), `${c}: duplicate term ${v.t}`);
      terms.add(v.t.toLowerCase());
    }
  }
});

test('spot-the-bug items point at real lines', () => {
  for (const b of D.BUGS) {
    assert.ok(b.bug.length >= 1, b.id);
    for (const i of b.bug) assert.ok(i >= 0 && i < b.lines.length, `${b.id}: line ${i}`);
  }
});

test('puzzles are solvable as written', () => {
  for (const p of D.PUZZLES) {
    if (p.kind === 'order') {
      assert.ok(p.items.length >= 3, p.id);
      for (const [a, b] of p.deps || []) assert.ok(a < b && b < p.items.length, `${p.id}: listed order must satisfy dep ${a}->${b}`);
    } else {
      assert.equal(p.kind, 'match');
      assert.equal(new Set(p.pairs.map(x => x[0])).size, p.pairs.length, `${p.id}: duplicate left side`);
      assert.equal(new Set(p.pairs.map(x => x[1])).size, p.pairs.length, `${p.id}: duplicate right side`);
    }
  }
});

test('every Code Builder test passes with a known-good solution', () => {
  for (const c of D.CODE) {
    const f = REF[c.fn];
    assert.ok(f, `no reference solution for ${c.fn}`);
    c.tests.forEach(([args, expected], i) => assert.equal(canon(f(...JSON.parse(JSON.stringify(args)))), canon(expected), `${c.id} test ${i + 1}`));
  }
});

test('Python versions exist for every challenge except the one translated from Python', () => {
  for (const c of D.CODE) {
    if (c.from === 'Python') continue;
    const p = D.CODE_PY[c.fn];
    assert.ok(p && p.fn && p.starter && p.prompt, `${c.fn}: missing Python version`);
    assert.ok(p.starter.includes('def ' + p.fn + '('), `${c.fn}: Python starter should define ${p.fn}`);
  }
});

test('Logic Dungeon switch rooms all have a solution', () => {
  for (const r of D.ROOMS.filter(r => r.t === 'switch')) {
    const n = r.v.length; let found = false;
    for (let m = 0; m < 1 << n; m++) if (r.f(...r.v.map((_, j) => !!(m >> (n - 1 - j) & 1)))) found = true;
    assert.ok(found, r.id);
  }
});
