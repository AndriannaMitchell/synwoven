// © 2026 Andrianna Mitchell. All rights reserved. Part of Synwoven; see LICENSE.
// Mastery model and XP rules.
// Status ladder: 0 Undiscovered, 1 Discovered, 2 Learning, 3 Practiced, 4 Proficient, 5 Mastered.
(function (root) {
  const DAY = 864e5;
  const STATUS = ['Undiscovered', 'Discovered', 'Learning', 'Practiced', 'Proficient', 'Mastered'];
  const STATUS_HELP = [
    'Never attempted',
    'Attempted, not yet answered correctly',
    'Answered correctly',
    'Correct on two or more attempts',
    'Correct on two or more different days',
    'Still correct a week or more after an earlier correct answer'
  ];
  // How much each status counts toward a topic's progress.
  const POINTS = [0, 0.1, 0.35, 0.6, 0.85, 1];
  const BONUS = { 3: 25, 4: 50, 5: 100 };
  const MASTERY_GAP_DAYS = 7;

  // Records one attempt. h fields: a attempts, c correct, days distinct correct days,
  // lc last correct time, gap longest gap in days between correct answers, lw last attempt was wrong,
  // hi highest status reached, u last update time.
  function record(h, ok, now, day) {
    const r = { a: 0, c: 0, days: [], lc: 0, gap: 0, lw: false, hi: 0, ...(h || {}) };
    r.days = (r.days || []).slice();
    r.a += 1;
    if (ok) {
      if (r.lc) r.gap = Math.max(r.gap, (now - r.lc) / DAY);
      r.c += 1;
      r.lc = now;
      if (!r.days.includes(day)) r.days = r.days.concat(day).slice(-8);
      r.lw = false;
    } else {
      r.lw = true;
    }
    r.u = now;
    r.hi = Math.max(r.hi || 0, status(r));
    return r;
  }

  function status(h) {
    if (!h || !h.a) return 0;
    if (!h.c) return 1;
    let s = 2;
    if (h.c >= 2) s = 3;
    if ((h.days || []).length >= 2) s = 4;
    if ((h.days || []).length >= 2 && (h.gap || 0) >= MASTERY_GAP_DAYS) s = 5;
    if (h.lw) s = Math.min(s, 2); // a fresh miss means it needs to be re-proven
    return s;
  }

  // XP for one answer. Full XP the first time an item is answered correctly, none for repeating it the same day,
  // less for later reviews (more if the review was due), plus a one-time bonus for each new status reached.
  function xpFor(before, after, ok, day, wasDue) {
    if (!ok) return 0;
    let xp;
    if (!before || !before.c) xp = 100;
    else if ((before.days || []).includes(day)) xp = 0;
    else xp = wasDue ? 60 : 30;
    const prevHigh = (before && before.hi) || 0;
    const now = status(after);
    for (let s = Math.max(prevHigh + 1, 3); s <= now; s++) xp += BONUS[s] || 0;
    return xp;
  }

  // Merge two histories of the same item from different devices.
  function mergeHistory(a, b) {
    if (!a) return b; if (!b) return a;
    const days = Array.from(new Set([...(a.days || []), ...(b.days || [])])).sort().slice(-8);
    const newer = (b.u || 0) > (a.u || 0) ? b : a;
    const m = {
      a: Math.max(a.a || 0, b.a || 0), c: Math.max(a.c || 0, b.c || 0), days,
      lc: Math.max(a.lc || 0, b.lc || 0), gap: Math.max(a.gap || 0, b.gap || 0),
      lw: !!newer.lw, u: Math.max(a.u || 0, b.u || 0)
    };
    m.hi = Math.max(a.hi || 0, b.hi || 0, status(m));
    return m;
  }

  // Builds a starting history for items answered before the mastery model existed.
  function fromLegacy(wasCorrect, box) {
    if (!wasCorrect) return null;
    const c = Math.max(1, box || 1);
    const h = { a: c, c, days: [], lc: 0, gap: 0, lw: false, u: 0 };
    h.hi = status(h);
    return h;
  }

  const api = { STATUS, STATUS_HELP, POINTS, BONUS, MASTERY_GAP_DAYS, record, status, xpFor, mergeHistory, fromLegacy };
  if (typeof module === 'object' && module.exports) module.exports = api; else root.BQ_MASTERY = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
