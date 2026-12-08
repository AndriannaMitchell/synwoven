// The Algorithm Visualizer's engine: every sort really sorts, and the data structures behave correctly.
const test = require('node:test');
const assert = require('node:assert/strict');
const A = require('../../engine/algorithms.js');

const rand = n => Array.from({ length: n }, () => Math.floor(Math.random() * 50));
const inputs = [[], [1], [2, 1], [3, 3, 3], [5, 4, 3, 2, 1], [1, 2, 3, 4, 5], [4, 1, 3, 1, 9, 0, 7], ...Array.from({ length: 30 }, () => rand(10))];

test('every sort ends with a sorted array and does not change the input', () => {
  for (const [k, S] of Object.entries(A.SORTS)) {
    for (const arr of inputs) {
      const copy = arr.slice(), frames = S.run(arr);
      assert.deepEqual(arr, copy, `${k} mutated its input`);
      assert.ok(frames.length > 0, `${k} produced no frames`);
      assert.deepEqual(frames[frames.length - 1].a, copy.slice().sort((x, y) => x - y), `${k} on ${copy}`);
      for (const f of frames) assert.equal(f.a.length, copy.length);
    }
  }
});

test('every sort documents its complexity', () => {
  for (const [k, S] of Object.entries(A.SORTS)) for (const f of ['name', 'best', 'avg', 'worst', 'space', 'how']) assert.ok(S[f] !== undefined, `${k}.${f}`);
});

test('insertion sort needs few comparisons on sorted data and many on reversed data', () => {
  const n = 10, up = [...Array(n).keys()], down = up.slice().reverse();
  assert.ok(A.sortCounts(up).insertion.c <= n);
  assert.ok(A.sortCounts(down).insertion.c >= n * (n - 1) / 2 - 1);
});

test('hash tables find every key they stored, with chaining and with probing', () => {
  for (const mode of ['chain', 'probe']) {
    let t = Array.from({ length: 7 }, () => mode === 'chain' ? [] : null);
    const keys = ['cat', 'act', 'tac', 'dog', 'god', 'bird'];
    for (const k of keys) { const r = A.hashInsert(t, k, mode); if (r.table) t = r.table; }
    for (const k of keys) assert.ok(A.hashFind(t, k, mode).found, `${mode}: ${k}`);
    assert.ok(!A.hashFind(t, 'zebra', mode).found);
  }
});

test('BST insert, search, delete and traversals agree with a sorted list', () => {
  for (let r = 0; r < 25; r++) {
    const vals = [...new Set(rand(12))];
    let root = null;
    for (const v of vals) root = A.bstInsert(root, v).root;
    const sorted = vals.slice().sort((a, b) => a - b);
    assert.deepEqual(A.traverse(root, 'in'), sorted);
    assert.equal(A.size(root), vals.length);
    for (const v of vals) assert.ok(A.bstSearch(root, v).found);
    const gone = vals[r % vals.length];
    root = A.bstDelete(root, gone).root;
    assert.deepEqual(A.traverse(root, 'in'), sorted.filter(v => v !== gone));
    assert.ok(!A.bstSearch(root, gone).found);
  }
});

test('the bracket checker matches simple cases', () => {
  for (const [s, ok] of [['()', true], ['([]{})', true], ['(]', false], ['((', false], ['', true], ['{[()]}', true], ['}', false]]) assert.equal(A.bracketTrace(s).ok, ok, s);
});
