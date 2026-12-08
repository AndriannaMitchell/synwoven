const test = require('node:test');
const assert = require('node:assert/strict');
const M = require('../../engine/mastery.js');
const DAY = 864e5, T = Date.UTC(2026, 0, 1, 12);
const day = n => '2026-01-' + String(1 + n).padStart(2, '0');
const at = n => T + n * DAY;

test('status climbs from Undiscovered to Mastered only with spaced correct answers', () => {
  assert.equal(M.status(undefined), 0);
  let h = M.record(undefined, false, at(0), day(0));
  assert.equal(M.STATUS[M.status(h)], 'Discovered');
  h = M.record(h, true, at(0), day(0));
  assert.equal(M.STATUS[M.status(h)], 'Learning');
  h = M.record(h, true, at(0) + 1000, day(0));
  assert.equal(M.STATUS[M.status(h)], 'Practiced');
  h = M.record(h, true, at(2), day(2));
  assert.equal(M.STATUS[M.status(h)], 'Proficient');
  h = M.record(h, true, at(10), day(10));
  assert.equal(M.STATUS[M.status(h)], 'Mastered');
});

test('many correct answers on one day never reach Proficient', () => {
  let h;
  for (let i = 0; i < 20; i++) h = M.record(h, true, at(0) + i * 1000, day(0));
  assert.equal(M.STATUS[M.status(h)], 'Practiced');
});

test('a new miss drops the item back to Learning until proven again', () => {
  let h = M.record(undefined, true, at(0), day(0));
  h = M.record(h, true, at(3), day(3));
  h = M.record(h, true, at(11), day(11));
  assert.equal(M.status(h), 5);
  h = M.record(h, false, at(12), day(12));
  assert.equal(M.STATUS[M.status(h)], 'Learning');
  h = M.record(h, true, at(13), day(13));
  assert.equal(M.status(h), 5);
});

test('XP cannot be farmed by repeating an item on the same day', () => {
  let before, total = 0;
  for (let i = 0; i < 10; i++) {
    const after = M.record(before, true, at(0) + i * 1000, day(0));
    total += M.xpFor(before, after, true, day(0), false);
    before = after;
  }
  assert.equal(total, 100 + M.BONUS[3]); // first answer, plus the one-time Practiced bonus
});

test('alternating wrong and right does not repeat status bonuses', () => {
  let h, total = 0;
  for (let i = 0; i < 6; i++) {
    const ok = i % 2 === 1, after = M.record(h, ok, at(0) + i * 1000, day(0));
    total += M.xpFor(h, after, ok, day(0), false);
    h = after;
  }
  assert.equal(total, 100 + M.BONUS[3]);
});

test('later-day reviews earn less than a first answer, more when due', () => {
  const h0 = M.record(M.record(undefined, true, at(0), day(0)), true, at(0) + 1, day(0));
  const h1 = M.record(h0, true, at(1), day(1));
  assert.equal(M.xpFor(h0, h1, true, day(1), false), 30 + M.BONUS[4]);
  assert.equal(M.xpFor(h0, h1, true, day(1), true), 60 + M.BONUS[4]);
  assert.equal(M.xpFor(h0, M.record(h0, false, at(1), day(1)), false, day(1), true), 0);
});

test('histories from two devices merge without losing progress', () => {
  const a = M.record(undefined, true, at(0), day(0));
  const b = M.record(M.record(undefined, true, at(2), day(2)), true, at(9), day(9));
  const m = M.mergeHistory(a, b);
  assert.deepEqual(m.days, [day(0), day(2), day(9)]);
  assert.equal(m.c, 2);
  assert.ok(m.gap >= 7);
});
