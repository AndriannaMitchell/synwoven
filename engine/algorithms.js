// © 2026 Andrianna Mitchell. All rights reserved. Part of Synwoven; see LICENSE.
// Step-by-step algorithm traces for the Algorithm Visualizer. Pure functions: no page access.
(function (root) {
  // ---------- sorting ----------
  // Each frame: { a: array snapshot, cmp: [i, j] being compared, sw: [i, j] just swapped or written,
  // piv: pivot index, range: [lo, hi] being worked on, done: indexes in final position, note, c: comparisons, s: swaps or writes }
  function tracer(a) {
    const F = [], done = new Set();
    const st = { c: 0, s: 0 };
    const push = (note, x = {}) => F.push({ a: a.slice(), cmp: null, sw: null, piv: null, range: null, done: [...done], note, c: st.c, s: st.s, ...x });
    return { F, done, st, push };
  }
  const SORTS = {
    bubble: {
      name: 'Bubble sort', best: 'O(n)', avg: 'O(n²)', worst: 'O(n²)', space: 'O(1)', stable: true,
      how: 'Repeatedly compares neighbors and swaps them when they are out of order. Each pass carries the largest remaining value to the end. It stops early when a pass makes no swaps.',
      run(arr) {
        const a = arr.slice(), { F, done, st, push } = tracer(a), n = a.length;
        push('Start. Compare neighbors and swap them when they are out of order.');
        for (let i = 0; i < n - 1; i++) {
          let swapped = false;
          for (let j = 0; j < n - 1 - i; j++) {
            st.c++; push(`Compare ${a[j]} and ${a[j + 1]}.`, { cmp: [j, j + 1] });
            if (a[j] > a[j + 1]) { [a[j], a[j + 1]] = [a[j + 1], a[j]]; st.s++; swapped = true; push(`${a[j + 1]} is bigger, so swap them.`, { sw: [j, j + 1] }); }
          }
          done.add(n - 1 - i);
          if (!swapped) { for (let k = 0; k < n; k++) done.add(k); push(`No swaps in pass ${i + 1}, so the array is already sorted. Bubble sort stops early.`); return F; }
          push(`Pass ${i + 1} done: ${a[n - 1 - i]} is in its final place.`);
        }
        for (let k = 0; k < n; k++) done.add(k);
        push('Sorted.');
        return F;
      }
    },
    selection: {
      name: 'Selection sort', best: 'O(n²)', avg: 'O(n²)', worst: 'O(n²)', space: 'O(1)', stable: false,
      how: 'Finds the smallest value in the unsorted part and swaps it to the front, one position at a time. It always scans the whole unsorted part, even if the data is already sorted.',
      run(arr) {
        const a = arr.slice(), { F, done, st, push } = tracer(a), n = a.length;
        push('Start. Find the smallest unsorted value and move it to the front.');
        for (let i = 0; i < n - 1; i++) {
          let m = i;
          for (let j = i + 1; j < n; j++) {
            st.c++; push(`Is ${a[j]} smaller than the current minimum ${a[m]}?`, { cmp: [m, j], piv: m });
            if (a[j] < a[m]) { m = j; push(`Yes: ${a[m]} is the new minimum.`, { piv: m }); }
          }
          if (m !== i) { [a[i], a[m]] = [a[m], a[i]]; st.s++; push(`Swap the minimum ${a[i]} into position ${i}.`, { sw: [i, m] }); }
          done.add(i); push(`${a[i]} is in its final place.`);
        }
        for (let k = 0; k < n; k++) done.add(k);
        push('Sorted.');
        return F;
      }
    },
    insertion: {
      name: 'Insertion sort', best: 'O(n)', avg: 'O(n²)', worst: 'O(n²)', space: 'O(1)', stable: true,
      how: 'Builds a sorted section on the left. Each new value shifts larger values one place right until it finds its spot. Very fast on nearly sorted data.',
      run(arr) {
        const a = arr.slice(), { F, st, push } = tracer(a), n = a.length;
        push('Start. The first value on its own counts as sorted.');
        for (let i = 1; i < n; i++) {
          const key = a[i]; let j = i - 1;
          push(`Take ${key} and insert it into the sorted section on the left.`, { piv: i, range: [0, i] });
          while (j >= 0) {
            st.c++; push(`Compare ${key} with ${a[j]}.`, { cmp: [j, j + 1], range: [0, i] });
            if (a[j] <= key) break;
            a[j + 1] = a[j]; st.s++; a[j] = key; push(`${a[j + 1]} is bigger, so shift it right.`, { sw: [j, j + 1], range: [0, i] });
            j--;
          }
          a[j + 1] = key;
        }
        const out = F.concat([{ ...F[F.length - 1], a: a.slice(), cmp: null, sw: null, piv: null, range: null, done: a.map((_, k) => k), note: 'Sorted.', c: st.c, s: st.s }]);
        return out;
      }
    },
    merge: {
      name: 'Merge sort', best: 'O(n log n)', avg: 'O(n log n)', worst: 'O(n log n)', space: 'O(n)', stable: true,
      how: 'Splits the array in half until pieces have one item, then merges sorted halves back together. Always O(n log n), but needs a temporary array.',
      run(arr) {
        const a = arr.slice(), { F, done, st, push } = tracer(a);
        push('Start. Split into halves until each piece has one value, then merge sorted pieces.');
        const ms = (lo, hi) => {
          if (hi - lo < 1) return;
          const mid = (lo + hi) >> 1;
          ms(lo, mid); ms(mid + 1, hi);
          push(`Merge the sorted pieces ${lo}–${mid} and ${mid + 1}–${hi}.`, { range: [lo, hi] });
          const L = a.slice(lo, mid + 1), R = a.slice(mid + 1, hi + 1);
          let i = 0, j = 0, k = lo;
          while (i < L.length && j < R.length) {
            st.c++;
            const takeL = L[i] <= R[j];
            push(`Compare ${L[i]} and ${R[j]}: take ${takeL ? L[i] : R[j]}.`, { range: [lo, hi], cmp: [lo + i, mid + 1 + j] });
            a[k] = takeL ? L[i++] : R[j++]; st.s++; push(`Write ${a[k]} into position ${k}.`, { range: [lo, hi], sw: [k, k] }); k++;
          }
          while (i < L.length) { a[k] = L[i++]; st.s++; push(`Copy the leftover ${a[k]}.`, { range: [lo, hi], sw: [k, k] }); k++; }
          while (j < R.length) { a[k] = R[j++]; st.s++; push(`Copy the leftover ${a[k]}.`, { range: [lo, hi], sw: [k, k] }); k++; }
        };
        ms(0, a.length - 1);
        a.forEach((_, k) => done.add(k));
        push('Sorted.');
        return F;
      }
    },
    quick: {
      name: 'Quicksort', best: 'O(n log n)', avg: 'O(n log n)', worst: 'O(n²)', space: 'O(log n)', stable: false,
      how: 'Picks a pivot (here, the last value), moves smaller values to its left and larger to its right, then sorts each side. Fast on average, but already-sorted data with this pivot choice hits the O(n²) worst case.',
      run(arr) {
        const a = arr.slice(), { F, done, st, push } = tracer(a);
        push('Start. Pick a pivot and partition around it.');
        const qs = (lo, hi) => {
          if (lo > hi) return;
          if (lo === hi) { done.add(lo); return; }
          const p = a[hi]; let i = lo;
          push(`Pivot is ${p}. Move smaller values to the left of it.`, { piv: hi, range: [lo, hi] });
          for (let j = lo; j < hi; j++) {
            st.c++; push(`Is ${a[j]} smaller than the pivot ${p}?`, { piv: hi, cmp: [j, hi], range: [lo, hi] });
            if (a[j] < p) { if (i !== j) { [a[i], a[j]] = [a[j], a[i]]; st.s++; push(`Yes: swap ${a[i]} into the smaller side.`, { piv: hi, sw: [i, j], range: [lo, hi] }); } i++; }
          }
          if (i !== hi) { [a[i], a[hi]] = [a[hi], a[i]]; st.s++; }
          done.add(i); push(`Place the pivot ${p} at position ${i}. It is now final.`, { sw: [i, hi], range: [lo, hi] });
          qs(lo, i - 1); qs(i + 1, hi);
        };
        qs(0, a.length - 1);
        a.forEach((_, k) => done.add(k));
        push('Sorted.');
        return F;
      }
    }
  };
  const sortCounts = arr => Object.fromEntries(Object.entries(SORTS).map(([k, s]) => { const F = s.run(arr), f = F[F.length - 1]; return [k, { c: f.c, s: f.s, sorted: f.a }]; }));

  // ---------- hashing ----------
  const hashParts = (key, size) => { const codes = [...key].map(ch => ch.charCodeAt(0)); const sum = codes.reduce((x, y) => x + y, 0); return { codes, sum, index: sum % size }; };
  // table: array of buckets. chaining: each bucket is an array of keys. probing: each bucket is a key or null.
  function hashInsert(table, key, mode) {
    const size = table.length, { index } = hashParts(key, size), steps = [];
    const t = table.map(b => Array.isArray(b) ? b.slice() : b);
    if (mode === 'chain') {
      const had = t[index].length;
      if (t[index].includes(key)) return { table: t, steps: [{ slot: index, kind: 'dup' }], slot: index };
      t[index].push(key);
      steps.push({ slot: index, kind: had ? 'collide-chain' : 'place' });
      return { table: t, steps, slot: index };
    }
    for (let k = 0; k < size; k++) {
      const s = (index + k) % size;
      if (t[s] === key) { steps.push({ slot: s, kind: 'dup' }); return { table: t, steps, slot: s }; }
      if (t[s] === null) { t[s] = key; steps.push({ slot: s, kind: k ? 'place-after-probe' : 'place' }); return { table: t, steps, slot: s }; }
      steps.push({ slot: s, kind: 'occupied' });
    }
    return { table: t, steps, slot: -1, full: true };
  }
  function hashFind(table, key, mode) {
    const size = table.length, { index } = hashParts(key, size), steps = [];
    if (mode === 'chain') { const i = table[index].indexOf(key); steps.push({ slot: index, kind: i >= 0 ? 'found' : 'missing', pos: i }); return { steps, found: i >= 0, slot: index }; }
    for (let k = 0; k < size; k++) {
      const s = (index + k) % size;
      if (table[s] === null) { steps.push({ slot: s, kind: 'missing' }); return { steps, found: false, slot: s }; }
      if (table[s] === key) { steps.push({ slot: s, kind: 'found' }); return { steps, found: true, slot: s }; }
      steps.push({ slot: s, kind: 'occupied' });
    }
    return { steps, found: false, slot: -1 };
  }

  // ---------- binary search tree ----------
  // Nodes are plain objects { v, l, r }. All operations return a new tree (inputs are not changed).
  const clone = n => n && { v: n.v, l: clone(n.l), r: clone(n.r) };
  function bstInsert(root, v) {
    const path = [];
    if (!root) return { root: { v, l: null, r: null }, path, inserted: true };
    const t = clone(root); let n = t;
    for (;;) {
      path.push(n.v);
      if (v === n.v) return { root: t, path, inserted: false };
      const side = v < n.v ? 'l' : 'r';
      if (!n[side]) { n[side] = { v, l: null, r: null }; return { root: t, path, inserted: true }; }
      n = n[side];
    }
  }
  function bstSearch(root, v) { const path = []; let n = root; while (n) { path.push(n.v); if (v === n.v) return { found: true, path }; n = v < n.v ? n.l : n.r; } return { found: false, path }; }
  function bstDelete(root, v) {
    let kase = null, succ = null;
    const del = (n, x) => {
      if (!n) return null;
      if (x < n.v) return { ...n, l: del(n.l, x) };
      if (x > n.v) return { ...n, r: del(n.r, x) };
      if (!n.l && !n.r) { kase = kase || 'leaf'; return null; }
      if (!n.l || !n.r) { kase = kase || 'one'; return n.l || n.r; }
      kase = 'two'; let s = n.r; while (s.l) s = s.l; succ = s.v;
      return { v: s.v, l: n.l, r: del(n.r, s.v) };
    };
    const found = bstSearch(root, v).found;
    const r = found ? del(clone(root), v) : clone(root);
    return { root: r, found, kase, succ };
  }
  function traverse(root, order) {
    const out = [];
    if (order === 'level') { const q = root ? [root] : []; while (q.length) { const n = q.shift(); out.push(n.v); if (n.l) q.push(n.l); if (n.r) q.push(n.r); } return out; }
    const go = n => { if (!n) return; if (order === 'pre') out.push(n.v); go(n.l); if (order === 'in') out.push(n.v); go(n.r); if (order === 'post') out.push(n.v); };
    go(root);
    return out;
  }
  const height = n => n ? 1 + Math.max(height(n.l), height(n.r)) : 0;
  const size = n => n ? 1 + size(n.l) + size(n.r) : 0;

  // ---------- balanced brackets (a classic stack application) ----------
  function bracketTrace(s) {
    const pairs = { ')': '(', ']': '[', '}': '{' }, stack = [], steps = [];
    for (let i = 0; i < s.length; i++) {
      const ch = s[i];
      if ('([{'.includes(ch)) { stack.push(ch); steps.push({ i, ch, act: 'push', stack: stack.slice() }); }
      else if (pairs[ch]) {
        if (stack[stack.length - 1] === pairs[ch]) { stack.pop(); steps.push({ i, ch, act: 'pop', stack: stack.slice() }); }
        else { steps.push({ i, ch, act: 'mismatch', stack: stack.slice() }); return { ok: false, steps }; }
      } else steps.push({ i, ch, act: 'skip', stack: stack.slice() });
    }
    steps.push({ i: s.length, act: stack.length ? 'leftover' : 'empty', stack: stack.slice() });
    return { ok: stack.length === 0, steps };
  }

  const api = { SORTS, sortCounts, hashParts, hashInsert, hashFind, bstInsert, bstSearch, bstDelete, traverse, height, size, bracketTrace };
  if (typeof module === 'object' && module.exports) module.exports = api; else root.BQ_ALGO = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
