const test = require('node:test');
const assert = require('node:assert/strict');
const S = require('../../engine/srs.js');
const DAY = 864e5, T = Date.UTC(2026, 0, 1);

test('correct answers climb the interval ladder', () => {
  let r;
  const expected = [1, 3, 7, 14, 30, 60, 60];
  expected.forEach(days => { r = S.schedule(r, true, T); assert.equal(r.due, T + days * DAY); });
});

test('a miss sends the item back to box 0 and makes it due now', () => {
  let r = S.schedule(S.schedule(undefined, true, T), true, T);
  assert.equal(r.b, 2);
  r = S.schedule(r, false, T);
  assert.equal(r.b, 0);
  assert.ok(S.isDue(r, T));
});

test('smart order puts overdue items first, then new, then later', () => {
  const list = [{ id: 'later' }, { id: 'new' }, { id: 'due2' }, { id: 'due1' }];
  const srs = { later: { due: T + DAY }, due1: { due: T - 2 * DAY }, due2: { due: T - DAY } };
  const order = S.smartOrder(list, srs, T, a => a).map(q => q.id);
  assert.deepEqual(order, ['due1', 'due2', 'new', 'later']);
});
