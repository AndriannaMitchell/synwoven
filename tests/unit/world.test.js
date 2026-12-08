// World map: unlock rules, pass rules, one-time XP, mission building for every subject, and merging map progress.
const test = require('node:test');
const assert = require('node:assert/strict');
const W = require('../../engine/world.js');
const P = require('../../engine/progress.js');
const { loadData } = require('../helpers/load.js');
const D = loadData();
const R = D.REGIONS, shuffle = a => a.slice().sort(() => Math.random() - 0.5);
const TOPICS = ['cpp','java','py','oop','dsa','math','os','web','sql','gfx','net','sec','test','swe','sad','pm','la','calc','stats','fs','eth'];
const pools = {
  concepts: D.QUESTIONS, bugs: D.BUGS, puzzles: D.PUZZLES,
  vocab: Object.entries(D.VOCAB).flatMap(([c, l]) => l.map(x => ({ id: x.id, c, d: 1 })))
};

test('regions cover every subject exactly once, and every subject has a boss', () => {
  const all = R.flatMap(r => r.topics);
  assert.deepEqual([...all].sort(), [...TOPICS].sort());
  for (const t of TOPICS) assert.ok(D.SUBJECT_BOSSES[t], `${t} has no boss`);
  for (const r of R) assert.ok(r.gate.name && r.gate.taunt && r.blurb, r.id);
});

test('only the first region starts open, and missions open in order', () => {
  const wm = {};
  assert.ok(W.regionOpen(wm, 0)); assert.ok(!W.regionOpen(wm, 1));
  assert.ok(W.missionOpen(wm, R, 'py', 's'));
  assert.ok(!W.missionOpen(wm, R, 'py', 'p')); assert.ok(!W.missionOpen(wm, R, 'py', 'b'));
  assert.ok(!W.missionOpen(wm, R, 'dsa', 's'), 'locked region');
  wm['py:s'] = 'd'; assert.ok(W.missionOpen(wm, R, 'py', 'p'));
  wm['py:p'] = 'd'; assert.ok(W.missionOpen(wm, R, 'py', 'b'));
});

test('a gate opens after every subject in its region is scouted, and clearing it opens the next region', () => {
  const wm = {};
  for (const t of R[0].topics.slice(0, -1)) wm[t + ':s'] = 'd';
  assert.ok(!W.gateReady(wm, R, 0));
  wm[R[0].topics.at(-1) + ':s'] = 'd';
  assert.ok(W.gateReady(wm, R, 0));
  wm['gate:0'] = 'd';
  assert.ok(W.regionOpen(wm, 1)); assert.ok(W.missionOpen(wm, R, 'dsa', 's'));
  assert.ok(!W.finalOpen(wm, R));
  for (let i = 0; i < R.length; i++) wm['gate:' + i] = 'd';
  assert.ok(W.finalOpen(wm, R));
});

test('pass rules: a score for Scout and Training, lives for fights, and a finished round for all', () => {
  assert.ok(W.passed('s', 5, 6, 6, 1)); assert.ok(!W.passed('s', 4, 6, 6, 1));
  assert.ok(W.passed('p', 6, 8, 8, 1)); assert.ok(!W.passed('p', 5, 8, 8, 1));
  assert.ok(!W.passed('s', 5, 5, 6, 1), 'quit early');
  assert.ok(W.passed('b', 6, 8, 8, 1)); assert.ok(!W.passed('b', 5, 8, 8, 0));
  assert.ok(!W.passed('g', 3, 3, 8, 0));
});

test('mission XP is paid only the first time', () => {
  const wm = {};
  assert.equal(W.record(wm, 'py:s', '2026-12-07'), true);
  assert.equal(W.record(wm, 'py:s', '2026-12-08'), false);
  assert.equal(wm['py:s'], '2026-12-07');
});

test('every subject can build full Scout, Training and Boss missions from its own content', () => {
  for (const t of TOPICS) for (const m of ['s', 'p', 'b']) {
    const list = W.build(m, [t], pools, shuffle);
    assert.equal(list.length, W.MISSIONS[m].n, `${t}:${m} built ${list.length}`);
    assert.equal(new Set(list.map(q => q.id)).size, list.length, `${t}:${m} has duplicates`);
    assert.ok(list.every(q => q.c === t), `${t}:${m} pulled another subject`);
  }
});

test('Scout includes vocabulary, and every gate includes every subject in its region', () => {
  const vocabIds = new Set(pools.vocab.map(v => v.id));
  for (const t of TOPICS) assert.ok(W.build('s', [t], pools, shuffle).some(q => vocabIds.has(q.id)), t);
  for (const r of R) {
    const list = W.build('g', r.topics, pools, shuffle);
    assert.equal(list.length, W.MISSIONS.g.n);
    assert.deepEqual([...new Set(list.map(q => q.c))].sort(), [...r.topics].sort(), r.id);
  }
});

test('map progress syncs between devices: clears from both are kept, with the earliest date', () => {
  assert.ok(P.KEYS.includes('bq-wm'));
  const m = P.mergeKey('bq-wm', { 'py:s': '2026-12-05', 'gate:0': '2026-12-06' }, { 'py:s': '2026-12-01', 'java:s': '2026-12-02' });
  assert.deepEqual(m, { 'py:s': '2026-12-01', 'gate:0': '2026-12-06', 'java:s': '2026-12-02' });
});
