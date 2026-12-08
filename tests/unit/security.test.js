// Security tests for untrusted input: progress codes, synced data, local storage and code-runner results.
const test = require('node:test');
const assert = require('node:assert/strict');
const P = require('../../engine/progress.js');
const Gr = require('../../engine/grader.js');
const { loadData } = require('../helpers/load.js');
const D = loadData();
const TOPICS = D.REGIONS.flatMap(r => r.topics);

test('grading happens outside the sandbox: only the produced value counts', () => {
  assert.equal(Gr.matches('15', 15), true);
  assert.equal(Gr.matches('[1,2,3]', [1, 2, 3]), true);
  assert.equal(Gr.matches('{"b":2,"a":1}', { a: 1, b: 2 }), true);
  assert.equal(Gr.matches('0.30000000000000004', 0.3), true, 'float tolerance matches the Python harness');
  assert.equal(Gr.matches('None', null), true);
  assert.equal(Gr.matches('14', 15), false);
  assert.equal(Gr.matches('undefined', 15), false);
  assert.equal(Gr.matches('Error: boom', 15), false);
  assert.equal(Gr.matches({ ok: true }, 15), false, 'objects claiming ok are not results');
  assert.equal(Gr.matches('1'.repeat(30000), 1), false, 'oversized results are rejected');
});

test('every reference JavaScript solution passes through the shared grader', () => {
  const REF = require('../helpers/reference-solutions.js');
  for (const c of D.CODE) {
    const f = REF[c.fn]; if (!f) continue;
    for (const [args, exp] of c.tests) {
      const g = JSON.stringify(f(...JSON.parse(JSON.stringify(args))));
      assert.ok(Gr.matches(g === undefined ? 'undefined' : g, exp), `${c.fn}(${JSON.stringify(args)})`);
    }
  }
});

test('progress codes: malformed, wrong-shaped and oversized codes are refused', () => {
  for (const t of ['', 'not json', '[]', '{"state":[]}', '{"state":"x"}', 'null', '{"bq":1}'])
    assert.equal(P.parseCode(t, TOPICS, D.LEGACY_IDS), null, t);
  const big = JSON.stringify({ state: { 'bq-code': { a: { c: 'x'.repeat(P.LIMITS.importChars), u: 1 } } } });
  assert.equal(P.parseCode(big, TOPICS, D.LEGACY_IDS), null);
  assert.ok(P.parseCode(JSON.stringify({ bq: 1, state: { 'bq-xp': 500 } }), TOPICS, D.LEGACY_IDS));
});

test('only known keys survive, and prototype-pollution keys are dropped everywhere', () => {
  const code = '{"state":{"bq-idv":3,"__proto__":{"polluted":1},"evil-key":1,"bq-m":{"__proto__":1,"constructor":1,"cpp-001":1,"<img>":1},"bq-h":{"prototype":{"a":1}}}}';
  const R = P.parseCode(code, TOPICS, D.LEGACY_IDS);
  assert.equal(({}).polluted, undefined);
  assert.deepEqual(Object.keys(R).sort(), ['bq-h', 'bq-idv', 'bq-m'].sort());
  assert.deepEqual(R['bq-m'], { 'cpp-001': 1 });
  assert.deepEqual(R['bq-h'], {});
});

test('values are rebuilt with the right types, ranges and lengths', () => {
  const S = P.sanitize({
    'bq-xp': '1e308', 'bq-b': -5, 'bq-mt': 'fast',
    'bq-sp': [{ s: '<b>x</b>', acc: '"><img src=x onerror=alert(1)>', f: 'NaN', d: 'yesterday' }],
    'bq-d': { last: '<script>', streak: 'lots' },
    'bq-code': { fn: { c: 5, u: 'now' }, other: 'print(1)' },
    'bq-wm': { 'py:s': '<img src=x>', 'java:s': '2026-12-07' },
    'bq-j': { 'cpp-001': { n: '3', last: 'x', fixed: 'yes', extra: '<svg>' } }
  }, TOPICS);
  assert.equal(S['bq-xp'], 1e9);
  assert.equal(S['bq-b'], 0);
  assert.equal(S['bq-mt'], null);
  assert.deepEqual(S['bq-sp'], [{ s: '<b>x</b>', acc: 0, f: 0, d: '' }]);
  assert.deepEqual(S['bq-d'], { last: '', streak: 0, right: 0, bestStreak: 0 });
  assert.deepEqual(S['bq-code'], { fn: { c: '5', u: 0 }, other: { c: 'print(1)', u: 0 } });
  assert.deepEqual(S['bq-wm'], { 'java:s': '2026-12-07' });
  assert.deepEqual(S['bq-j'], { 'cpp-001': { n: 3, last: 0, fixed: false, u: 0 } });
});

test('added questions need a real topic, text and at least two options', () => {
  const S = P.sanitize({ 'bq-c': { q: [
    { id: 'a', c: 'constructor', q: 'x', o: ['1', '2'] },
    { id: 'b', c: '__proto__', q: 'x', o: ['1', '2'] },
    { id: 'c', c: 'cpp', q: '', o: ['1', '2'] },
    { id: 'd', c: 'cpp', q: 'ok?', o: ['only one'] },
    { id: 'e', c: 'cpp', q: 'ok?', o: ['yes', 'no', 'maybe', 'later', 'extra'], d: 9, e: { toString: 1 } },
    { id: 'e', c: 'cpp', q: 'duplicate id', o: ['1', '2'] }
  ], v: [{ id: 1, c: 'java', t: 'JVM', d: 'Java Virtual Machine' }, { id: 2, c: 'nope', t: 'x', d: 'y' }] } }, TOPICS);
  assert.deepEqual(S['bq-c'].q.map(x => x.id), ['e']);
  assert.deepEqual(S['bq-c'].q[0].o, ['yes', 'no', 'maybe', 'later']);
  assert.equal(S['bq-c'].q[0].d, 3);
  assert.equal(S['bq-c'].q[0].e, '');
  assert.deepEqual(S['bq-c'].v.map(x => x.id), [1]);
});

test('fuzz: random garbage never crashes validation or merging, and validation is stable', () => {
  let seed = 12345; const rnd = () => (seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648;
  const junk = depth => { const r = rnd();
    if (depth > 3 || r < .2) return [null, true, -1, 1e300, NaN, '', '<img src=x onerror=alert(1)>', '__proto__', '2026-12-07'][Math.floor(rnd() * 9)];
    if (r < .5) return Array.from({ length: Math.floor(rnd() * 4) }, () => junk(depth + 1));
    const o = {}; for (let i = 0; i < 4; i++) o[['__proto__', 'cpp-001', 'q', 'o', 'c', 'a', 'days', 'state', 'x'][Math.floor(rnd() * 9)]] = junk(depth + 1); return o; };
  for (let i = 0; i < 400; i++) {
    const S = {}; for (const k of P.KEYS) if (rnd() < .7) S[k] = junk(0);
    const a = P.sanitize(S, TOPICS);
    assert.deepEqual(P.sanitize(a, TOPICS), a, 'sanitize should be idempotent');
    assert.doesNotThrow(() => P.mergeAll(S, junk(0), D.LEGACY_IDS, TOPICS));
    assert.doesNotThrow(() => P.parseCode(JSON.stringify({ state: S }), TOPICS, D.LEGACY_IDS));
  }
  assert.equal(({}).polluted, undefined);
});
