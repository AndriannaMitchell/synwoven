const test = require('node:test');
const assert = require('node:assert/strict');
const P = require('../../engine/progress.js');
const { loadData } = require('../helpers/load.js');
const { LEGACY_IDS } = loadData();

test('version 1 progress upgrades to permanent IDs and gets a mastery history', () => {
  const S = P.migrate({
    'bq-m': { '0': 1, 'b-0': 1, 'k-0': 1, 'v-cpp-0': 1 },
    'bq-s': { '0': { b: 3, due: 1 } },
    'bq-j': { '5': { n: 2, u: 1 } },
    'bq-i': { '2': 3 },
    'bq-mm': { '0': 3 }
  }, LEGACY_IDS);
  assert.equal(S['bq-idv'], P.STATE_VERSION);
  assert.deepEqual(Object.keys(S['bq-m']).sort(), [LEGACY_IDS.q[0], LEGACY_IDS.b[0], LEGACY_IDS.k[0], LEGACY_IDS.v.cpp[0]].sort());
  assert.ok(S['bq-s'][LEGACY_IDS.q[0]]);
  assert.ok(S['bq-j'][LEGACY_IDS.q[5]]);
  assert.ok(S['bq-i'][LEGACY_IDS.iv[2]]);
  assert.ok(S['bq-mm'][LEGACY_IDS.m[0]]);
  // answered items get a history; lab completions do not
  assert.equal(S['bq-h'][LEGACY_IDS.q[0]].c, 3);
  assert.equal(S['bq-h'][LEGACY_IDS.k[0]], undefined);
});

test('upgrading twice changes nothing', () => {
  const once = P.migrate({ 'bq-m': { '0': 1 } }, LEGACY_IDS);
  const twice = P.migrate(JSON.parse(JSON.stringify(once)), LEGACY_IDS);
  assert.deepEqual(twice, once);
});

test('merging two devices keeps the best of each', () => {
  const a = { 'bq-idv': 3, 'bq-m': { x: 1 }, 'bq-xp': 500, 'bq-dg': 2, 'bq-mt': 30 };
  const b = { 'bq-idv': 3, 'bq-m': { y: 1 }, 'bq-xp': 300, 'bq-dg': 5, 'bq-mt': 22 };
  const m = P.mergeAll(a, b, LEGACY_IDS);
  assert.deepEqual(Object.keys(m['bq-m']).sort(), ['x', 'y']);
  assert.equal(m['bq-xp'], 500);
  assert.equal(m['bq-dg'], 5);
  assert.equal(m['bq-mt'], 22);
});

test('a deleted custom question stays deleted after merging', () => {
  const a = { 'bq-c': { q: [{ id: 'c-1', q: 'old' }], v: [] } };
  const b = { 'bq-c': { q: [], v: [], del: ['c-1'] } };
  assert.equal(P.mergeAll(a, b, LEGACY_IDS)['bq-c'].q.length, 0);
});

test('merging an old-format device with a new one upgrades it first', () => {
  const oldDevice = { 'bq-m': { '0': 1 } };
  const newDevice = { 'bq-idv': 3, 'bq-m': { [LEGACY_IDS.q[1]]: 1 } };
  const m = P.mergeAll(oldDevice, newDevice, LEGACY_IDS);
  assert.ok(m['bq-m'][LEGACY_IDS.q[0]] && m['bq-m'][LEGACY_IDS.q[1]]);
  assert.equal(m['bq-m']['0'], undefined);
});
