// © 2026 Andrianna Mitchell. All rights reserved. Part of Synwoven; see LICENSE.
// Code Builder grading. The sandbox only returns what the player's function produced (as text);
// pass or fail is decided here, outside the sandbox, so code under test cannot mark itself as passing.
(function (root) {
  // Canonical form: object keys sorted, floats rounded to 9 places (as the Python harness does), -0 treated as 0.
  function norm(x) {
    if (typeof x === 'number') { if (!Number.isFinite(x)) return String(x); if (Number.isInteger(x)) return x; const r = Math.round(x * 1e9) / 1e9; return Object.is(r, -0) ? 0 : r; }
    if (Array.isArray(x)) return x.map(norm);
    if (x && typeof x === 'object') { const o = {}; for (const k of Object.keys(x).sort()) o[k] = norm(x[k]); return o; }
    return x;
  }
  // g: the sandbox's JSON text for one result ('None' from Python means null). Anything unparseable fails.
  function matches(g, expected) {
    if (typeof g !== 'string' || g.length > 20000) return false;
    let v;
    if (g === 'None') v = null;
    else { try { v = JSON.parse(g); } catch (e) { return false; } }
    return JSON.stringify(norm(v)) === JSON.stringify(norm(expected));
  }
  const api = { norm, matches };
  if (typeof module === 'object' && module.exports) module.exports = api; else root.BQ_GRADER = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
