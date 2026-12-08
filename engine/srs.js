// © 2026 Andrianna Mitchell. All rights reserved. Part of Synwoven; see LICENSE.
// Spaced repetition: Leitner boxes with review intervals of 0, 1, 3, 7, 14, 30 and 60 days.
(function (root) {
  const DAY = 864e5;
  const INTERVALS = [0, 1, 3, 7, 14, 30, 60];
  // Returns a new review record after an answer. A miss sends the item back to box 0 (due right away).
  function schedule(rec, ok, now) {
    const r = { b: 0, ...(rec || {}) };
    r.b = ok ? Math.min((r.b || 0) + 1, INTERVALS.length - 1) : 0;
    r.due = now + INTERVALS[r.b] * DAY - (ok ? 0 : 1);
    r.u = now;
    return r;
  }
  const isDue = (rec, now) => !!rec && rec.due <= now;
  // Smart order: overdue items first (oldest first), then never-seen items, then the rest by due date.
  function smartOrder(list, srs, now, shuffle) {
    const due = list.filter(q => isDue(srs[q.id], now)).sort((a, b) => srs[a.id].due - srs[b.id].due);
    const fresh = shuffle(list.filter(q => !srs[q.id]));
    const later = list.filter(q => srs[q.id] && !isDue(srs[q.id], now)).sort((a, b) => srs[a.id].due - srs[b.id].due);
    return due.concat(fresh, later);
  }
  const api = { DAY, INTERVALS, schedule, isDue, smartOrder };
  if (typeof module === 'object' && module.exports) module.exports = api; else root.BQ_SRS = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
