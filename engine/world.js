// © 2026 Andrianna Mitchell. All rights reserved. Part of Synwoven; see LICENSE.
// World map rules: which regions and missions are open, how missions are built and passed, and mission XP.
// Pure functions with no page access, shared by the browser and the tests.
// Progress is a flat object: 'py:s' (Scout), 'py:p' (Training), 'py:b' (subject boss) and 'gate:0' (region gate),
// each set to the day it was first cleared.
(function (root) {
  const MISSIONS = {
    s: { name: 'Scout', n: 6, need: 5, about: 'Recognize the key terms and basics.' },
    p: { name: 'Training', n: 8, need: 6, about: 'Apply the ideas: deeper questions, bug hunts and puzzles.' },
    b: { name: 'Boss', n: 8, about: 'The hardest questions in this subject. Three misses and the boss wins.' },
    g: { name: 'Gate', n: 8, about: 'Questions from every subject in this region. Three misses and the gate holds.' }
  };
  const XP = { s: 100, p: 150, b: 300, g: 400 };
  const LIVES = 3;

  const regionOf = (regions, t) => regions.findIndex(r => r.topics.includes(t));
  const regionOpen = (wm, i) => i === 0 || !!wm['gate:' + (i - 1)];
  const gateReady = (wm, regions, i) => regionOpen(wm, i) && regions[i].topics.every(t => wm[t + ':s']);
  // A mission is open when its region is open and the previous mission in the subject is cleared.
  function missionOpen(wm, regions, t, m) {
    if (!regionOpen(wm, regionOf(regions, t))) return false;
    return m === 's' || (m === 'p' && !!wm[t + ':s']) || (m === 'b' && !!wm[t + ':p']);
  }
  const stars = (wm, t) => ['s', 'p', 'b'].filter(m => wm[t + ':' + m]).length;
  const finalOpen = (wm, regions) => !!wm['gate:' + (regions.length - 1)];

  // Did the player pass? Scout and Training need a score and a finished round; fights need lives left at the end.
  function passed(kind, right, answered, total, livesLeft) {
    if (answered < total || !total) return false;
    if (kind === 's' || kind === 'p') return right >= Math.ceil(total * MISSIONS[kind].need / MISSIONS[kind].n);
    return livesLeft > 0;
  }
  // Records a clear. Returns true only the first time, so mission XP is paid once.
  function record(wm, id, day) { if (wm[id]) return false; wm[id] = day; return true; }

  // Builds a mission's question list from content pools: { concepts, vocab, bugs, puzzles }, each with c and d fields.
  function build(kind, topics, pools, shuffle) {
    const ids = new Set(), out = [];
    const take = (list, k) => { for (const q of list) { if (out.length >= k) break; if (!ids.has(q.id)) { ids.add(q.id); out.push(q); } } };
    const of = (list, f = () => true) => shuffle(list.filter(q => topics.includes(q.c) && f(q)));
    const n = MISSIONS[kind].n, C = pools.concepts, hands = [...pools.bugs, ...pools.puzzles];
    if (kind === 's') {
      take(of(pools.vocab), 3);
      take(of(C, q => q.d === 1), n); take(of(C, q => q.d === 2), n); take(of(pools.vocab), n);
    } else if (kind === 'p') {
      take(of(hands), 2);
      take(of(C, q => q.d === 2), n); take(of(C), n);
    } else if (kind === 'b') {
      take(of(hands, q => q.d >= 2), 2);
      take(of(C, q => q.d === 3), n); take(of(C, q => q.d === 2), n); take(of(C), n);
    } else {
      // Gate: rotate through the region's subjects so every one appears.
      const per = topics.map(t => shuffle(C.filter(q => q.c === t && q.d >= 2)));
      for (let r = 0; out.length < n && r < 10; r++) for (const l of per) if (l[r] && out.length < n) take([l[r]], n);
      take(of(C), n);
    }
    return shuffle(out.slice(0, n));
  }

  const api = { MISSIONS, XP, LIVES, regionOf, regionOpen, gateReady, missionOpen, stars, finalOpen, passed, record, build };
  if (typeof module === 'object' && module.exports) module.exports = api; else root.BQ_WORLD = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
