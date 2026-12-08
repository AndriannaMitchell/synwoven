// © 2026 Andrianna Mitchell. All rights reserved. Part of Synwoven; see LICENSE.
// Answer checking for ordering, dependency and logic puzzles.
(function (root) {
  // seq: indexes of items in the order the player chose. deps: [before, after] pairs, or null for one exact order.
  function checkOrder(seq, n, deps) {
    if (!Array.isArray(seq) || seq.length !== n || new Set(seq).size !== n) return { ok: false, wrong: new Set(seq || []) };
    if (deps && deps.length) {
      const pos = v => seq.indexOf(v);
      const bad = deps.filter(([a, b]) => pos(a) > pos(b));
      return { ok: !bad.length, wrong: new Set(bad.flat()) };
    }
    const wrong = new Set(seq.filter((v, i) => v !== i));
    return { ok: !wrong.size, wrong };
  }
  // Truth table rows are ordered FF, FT, TF, TT. answers: array of true/false/null.
  function checkTruth(f, answers) {
    if (answers.includes(null)) return { complete: false, wrongRows: [] };
    const wrongRows = [0, 1, 2, 3].filter(k => f(!!(k & 2), !!(k & 1)) !== answers[k]);
    return { complete: true, ok: !wrongRows.length, wrongRows };
  }
  const api = { checkOrder, checkTruth };
  if (typeof module === 'object' && module.exports) module.exports = api; else root.BQ_PUZZLES = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
