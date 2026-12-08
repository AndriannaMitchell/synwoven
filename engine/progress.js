// © 2026 Andrianna Mitchell. All rights reserved. Part of Synwoven; see LICENSE.
// Saved-progress format: upgrades between versions and merging progress from two devices.
// Version 1: position-based IDs. Version 2: permanent IDs. Version 3: per-item answer history for mastery.
(function (root) {
  const M = (typeof module === 'object' && module.exports) ? require('./mastery.js') : root.BQ_MASTERY;
  const STATE_VERSION = 3;
  const KEYS = ['bq-idv', 'bq-m', 'bq-s', 'bq-h', 'bq-b', 'bq-d', 'bq-i', 'bq-mt', 'bq-c', 'bq-sp', 'bq-xp', 'bq-lab', 'bq-code', 'bq-mm', 'bq-dg', 'bq-bw', 'bq-j', 'bq-wm'];
  const LAB_ID = /^(code-|mem-|room-|viz-|circ-|net-)/;

  // Upgrades a saved-state object (key -> value) in place to the current version.
  function migrate(S, LEGACY) {
    let v = +S['bq-idv'] || 1;
    if (v < 2) {
      const L = LEGACY, map = Object.create(null);
      L.q.forEach((id, i) => { map[String(i)] = id; });
      L.b.forEach((id, i) => { map['b-' + i] = id; });
      L.p.forEach((id, i) => { map['p-' + i] = id; });
      for (const [c, l] of Object.entries(L.v)) l.forEach((id, i) => { map[`v-${c}-${i}`] = id; });
      L.iv.forEach((id, i) => { map['iv-' + i] = id; });
      L.k.forEach((id, i) => { map['k-' + i] = id; });
      L.m.forEach((id, i) => { map['m-' + i] = id; });
      L.g.forEach((id, i) => { map['g-' + i] = id; });
      const rekey = (o, f) => { const n = {}; for (const [k, val] of Object.entries(o || {})) n[f(k)] = val; return n; };
      for (const k of ['bq-m', 'bq-s', 'bq-j']) if (S[k]) S[k] = rekey(S[k], k2 => map[k2] || k2);
      if (S['bq-i']) S['bq-i'] = rekey(S['bq-i'], k2 => L.iv[+k2] || k2);
      if (S['bq-mm']) S['bq-mm'] = rekey(S['bq-mm'], k2 => L.m[+k2] || k2);
      v = 2;
    }
    if (v < 3) {
      const H = { ...(S['bq-h'] || {}) }, m = S['bq-m'] || {}, s = S['bq-s'] || {};
      for (const id of Object.keys(m)) {
        if (LAB_ID.test(id) || H[id]) continue;
        const h = M.fromLegacy(true, s[id] && s[id].b);
        if (h) H[id] = h;
      }
      if (Object.keys(H).length || S['bq-h']) S['bq-h'] = H;
      v = 3;
    }
    S['bq-idv'] = v;
    return S;
  }

  const byU = (a = {}, b = {}) => { const o = { ...a }; for (const [k, v] of Object.entries(b)) if (!o[k] || (v && (v.u || 0) > (o[k].u || 0))) o[k] = v; return o; };
  const maxN = (a, b) => Math.max(+a || 0, +b || 0);

  function mergeKey(k, a, b) {
    if (a === undefined) return b;
    if (b === undefined) return a;
    switch (k) {
      case 'bq-m': return { ...a, ...b };
      case 'bq-wm': { const o = { ...a }; for (const [k2, v] of Object.entries(b)) if (!o[k2] || (v && v < o[k2])) o[k2] = v; return o; }
      case 'bq-s': { const o = { ...a }; for (const [id, v] of Object.entries(b)) { const x = o[id]; if (!x || (v.u || v.due || 0) > (x.u || x.due || 0)) o[id] = v; } return o; }
      case 'bq-h': { const o = { ...a }; for (const [id, v] of Object.entries(b)) o[id] = M.mergeHistory(o[id], v); return o; }
      case 'bq-j': case 'bq-code': return byU(a, b);
      case 'bq-idv': case 'bq-b': case 'bq-xp': case 'bq-lab': case 'bq-dg': case 'bq-bw': return maxN(a, b);
      case 'bq-mt': return a && b ? Math.min(a, b) : a || b;
      case 'bq-i': case 'bq-mm': { const o = { ...a }; for (const [i, v] of Object.entries(b)) o[i] = Math.max(o[i] || 0, v); return o; }
      case 'bq-d': return (b.last || '') > (a.last || '') || ((b.last === a.last) && (b.streak || 0) > (a.streak || 0)) ? b : a;
      case 'bq-sp': { const seen = new Set(), o = []; for (const x of [...a, ...b]) { const s = JSON.stringify(x); if (!seen.has(s)) { seen.add(s); o.push(x); } } return o.slice(-20); }
      case 'bq-c': {
        const del = [...new Set([...(a.del || []), ...(b.del || [])])].map(String), ids = new Set(), q = [], v = [];
        for (const x of [...(a.q || []), ...(b.q || [])]) if (!del.includes(String(x.id)) && !ids.has('q' + x.id)) { ids.add('q' + x.id); q.push(x); }
        for (const x of [...(a.v || []), ...(b.v || [])]) if (!del.includes(String(x.id)) && !ids.has('v' + x.id)) { ids.add('v' + x.id); v.push(x); }
        return { q, v, del };
      }
      default: return b;
    }
  }


  // ---------- strict schemas ----------
  // Imported codes, synced data and local storage are all untrusted: every value is rebuilt from scratch with the
  // expected type, range and length, and anything unexpected is dropped. Only the keys in KEYS are ever accepted.
  const ID = /^[A-Za-z0-9_.:+-]{1,100}$/, DAYRE = /^\d{4}-\d{2}-\d{2}$/, BAD = new Set(['__proto__', 'constructor', 'prototype']);
  const LIMITS = { importChars: 3000000, ids: 50000, code: 50000, custom: 1000 };
  const plain = v => !!v && typeof v === 'object' && !Array.isArray(v);
  const num = (v, lo, hi, d) => { v = typeof v === 'number' ? v : typeof v === 'string' && v.trim() !== '' ? +v : NaN; return Number.isFinite(v) ? Math.min(hi, Math.max(lo, v)) : d; };
  const int = (v, lo, hi, d) => { const n = num(v, lo, hi, NaN); return Number.isFinite(n) ? Math.round(n) : d; };
  const str = (v, max) => typeof v === 'string' ? v.slice(0, max) : typeof v === 'number' && Number.isFinite(v) ? String(v) : '';
  const day = v => typeof v === 'string' && DAYRE.test(v) ? v : '';
  function dict(v, fn, max = LIMITS.ids) {
    const o = {}; if (!plain(v)) return o; let n = 0;
    for (const k of Object.keys(v)) { if (n >= max) break; if (BAD.has(k) || !ID.test(k)) continue; const x = fn(v[k], k); if (x !== undefined) { o[k] = x; n++; } }
    return o;
  }
  function custom(v, topics) {
    const okTopic = c => typeof c === 'string' && (topics ? topics.includes(c) : /^[a-z]{2,6}$/.test(c));
    const out = { q: [], v: [] }, seen = new Set(); if (!plain(v)) return out;
    for (const x of Array.isArray(v.q) ? v.q.slice(0, LIMITS.custom) : []) {
      if (!plain(x)) continue; const id = str(x.id, 100), q = str(x.q, 1000).trim();
      const o = Array.isArray(x.o) ? x.o.slice(0, 4).map(y => str(y, 300).trim()).filter(Boolean) : [];
      if (!id || seen.has('q' + id) || !okTopic(x.c) || !q || o.length < 2) continue; seen.add('q' + id);
      out.q.push({ id, c: x.c, d: int(x.d, 1, 3, 1), q, code: str(x.code, 5000), o, e: str(x.e, 2000) });
    }
    for (const x of Array.isArray(v.v) ? v.v.slice(0, LIMITS.custom) : []) {
      if (!plain(x)) continue; const id = typeof x.id === 'number' && Number.isFinite(x.id) ? x.id : str(x.id, 100), t = str(x.t, 200).trim(), d = str(x.d, 1000).trim();
      if (id === '' || seen.has('v' + id) || !okTopic(x.c) || !t || !d) continue; seen.add('v' + id);
      out.v.push({ id, c: x.c, t, d });
    }
    if (Array.isArray(v.del)) out.del = v.del.slice(0, 5000).map(y => str(y, 100)).filter(Boolean);
    return out;
  }
  const SCHEMA = {
    'bq-idv': v => int(v, 1, 99, undefined),
    'bq-m': v => dict(v, x => x ? 1 : undefined),
    'bq-s': v => dict(v, x => plain(x) ? { b: int(x.b, 0, 20, 0), due: num(x.due, 0, 9e15, 0), u: num(x.u, 0, 9e15, 0) } : undefined),
    'bq-h': v => dict(v, x => plain(x) ? { a: int(x.a, 0, 1e7, 0), c: int(x.c, 0, 1e7, 0), days: Array.isArray(x.days) ? x.days.map(day).filter(Boolean).slice(-8) : [], lc: num(x.lc, 0, 9e15, 0), gap: num(x.gap, 0, 1e6, 0), lw: x.lw === true, hi: int(x.hi, 0, 5, 0), u: num(x.u, 0, 9e15, 0) } : undefined),
    'bq-b': v => int(v, 0, 1e9, 0),
    'bq-d': v => (v = plain(v) ? v : {}, { last: day(v.last), streak: int(v.streak, 0, 1e5, 0), right: int(v.right, 0, 100, 0), bestStreak: int(v.bestStreak, 0, 1e5, 0) }),
    'bq-i': v => dict(v, x => int(x, 0, 100, undefined)),
    'bq-mt': v => v === null ? null : num(v, 0, 1e6, null),
    'bq-c': (v, topics) => custom(v, topics),
    'bq-sp': v => Array.isArray(v) ? v.slice(-20).filter(plain).map(x => ({ s: str(x.s, 100), acc: int(x.acc, 0, 100, 0), f: num(x.f, -1000, 1000, 0), d: day(x.d) })) : [],
    'bq-xp': v => int(v, 0, 1e9, 0),
    'bq-lab': v => int(v, 0, 1e6, 0), 'bq-dg': v => int(v, 0, 1e6, 0), 'bq-bw': v => int(v, 0, 1e6, 0),
    'bq-code': v => dict(v, x => plain(x) ? { c: str(x.c, LIMITS.code), u: num(x.u, 0, 9e15, 0) } : typeof x === 'string' ? { c: x.slice(0, LIMITS.code), u: 0 } : undefined, 2000),
    'bq-mm': v => dict(v, x => int(x, 0, 3, undefined)),
    'bq-j': v => dict(v, x => { if (!plain(x)) return undefined; const e = { n: int(x.n, 0, 1e6, 0), last: num(x.last, 0, 9e15, 0), fixed: x.fixed === true, u: num(x.u, 0, 9e15, 0) };
      if (x.fixedAt !== undefined) e.fixedAt = num(x.fixedAt, 0, 9e15, 0); if (x.hidden === true) e.hidden = true; return e; }),
    'bq-wm': v => dict(v, x => typeof x === 'string' && /^[A-Za-z0-9-]{1,20}$/.test(x) ? x : undefined, 500)
  };
  // Returns a new, fully validated state object. topics: allowed topic keys for added questions (optional).
  function sanitize(S, topics) {
    const o = {}; if (!plain(S)) return o;
    for (const k of KEYS) if (Object.prototype.hasOwnProperty.call(S, k)) { const v = SCHEMA[k](S[k], topics); if (v !== undefined) o[k] = v; }
    return o;
  }
  // Parses a progress code with a size limit. Returns the validated state, or null if the code is not acceptable.
  function parseCode(text, topics, LEGACY) {
    if (typeof text !== 'string' || !text.trim() || text.length > LIMITS.importChars) return null;
    let d; try { d = JSON.parse(text); } catch (e) { return null; }
    if (!plain(d) || !plain(d.state)) return null;
    return sanitize(migrate(sanitizeLoose(d.state), LEGACY), topics);
  }
  // Before an upgrade, keep only known keys and drop values that are not plain data, so migrate() works on safe input.
  function sanitizeLoose(S) { const o = {}; if (!plain(S)) return o; for (const k of KEYS) if (Object.prototype.hasOwnProperty.call(S, k)) { try { o[k] = JSON.parse(JSON.stringify(S[k])); } catch (e) { } } return o; }

  // Merges two saved states (from two devices) after upgrading and validating both.
  function mergeAll(a, b, LEGACY, topics) {
    a = sanitize(migrate(sanitizeLoose(a), LEGACY), topics); b = sanitize(migrate(sanitizeLoose(b), LEGACY), topics);
    const o = {};
    for (const k of KEYS) { const v = mergeKey(k, a[k], b[k]); if (v !== undefined) o[k] = v; }
    return sanitize(o, topics);
  }

  const api = { STATE_VERSION, KEYS, LIMITS, migrate, mergeKey, mergeAll, sanitize, sanitizeLoose, parseCode };
  if (typeof module === 'object' && module.exports) module.exports = api; else root.BQ_PROGRESS = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
