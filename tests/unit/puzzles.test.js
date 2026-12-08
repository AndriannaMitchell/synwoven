const test = require('node:test');
const assert = require('node:assert/strict');
const P = require('../../engine/puzzles.js');

test('exact-order puzzles accept only the listed order', () => {
  assert.equal(P.checkOrder([0, 1, 2], 3, null).ok, true);
  const r = P.checkOrder([1, 0, 2], 3, null);
  assert.equal(r.ok, false);
  assert.deepEqual([...r.wrong].sort(), [0, 1]);
});

test('dependency puzzles accept any order that respects every dependency', () => {
  const deps = [[0, 1], [0, 2], [1, 3], [2, 3]];
  assert.equal(P.checkOrder([0, 2, 1, 3], 4, deps).ok, true);
  assert.equal(P.checkOrder([0, 1, 2, 3], 4, deps).ok, true);
  const bad = P.checkOrder([1, 0, 2, 3], 4, deps);
  assert.equal(bad.ok, false);
  assert.ok(bad.wrong.has(0) && bad.wrong.has(1));
});

test('incomplete or duplicated orders are rejected', () => {
  assert.equal(P.checkOrder([0, 1], 3, null).ok, false);
  assert.equal(P.checkOrder([0, 0, 1], 3, null).ok, false);
});

test('truth tables need every row and report wrong rows', () => {
  const xor = (a, b) => a !== b;
  assert.equal(P.checkTruth(xor, [false, true, null, false]).complete, false);
  assert.equal(P.checkTruth(xor, [false, true, true, false]).ok, true);
  assert.deepEqual(P.checkTruth(xor, [true, true, true, false]).wrongRows, [0]);
});
