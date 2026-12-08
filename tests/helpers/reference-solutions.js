// Known-good JavaScript solutions for every Code Builder challenge, used to prove each challenge's tests are correct.
module.exports = {
  sumTo: n => n > 0 ? n * (n + 1) / 2 : 0,
  countItems: a => { const c = {}; for (const x of a) c[x] = (c[x] || 0) + 1; return c; },
  compoundBalance: (b, m, r, y) => { for (let i = 0; i < y * 12; i++) b = (b + m) * (1 + r / 100 / 12); return Math.round(b * 100) / 100; },
  binarySearch: (s, t) => { let lo = 0, hi = s.length - 1; while (lo <= hi) { const m = (lo + hi) >> 1; if (s[m] === t) return m; if (s[m] < t) lo = m + 1; else hi = m - 1; } return -1; },
  factorial: function f(n) { return n <= 1 ? 1 : n * f(n - 1); },
  bubbleSort: arr => { const a = arr.slice(); for (let i = 0; i < a.length; i++) for (let j = 0; j < a.length - 1 - i; j++) if (a[j] > a[j + 1]) [a[j], a[j + 1]] = [a[j + 1], a[j]]; return a; },
  canTake: (c, done, pre) => (pre[c] || []).every(p => done.includes(p)),
  hashIndex: (k, s) => [...k].reduce((a, ch) => a + ch.charCodeAt(0), 0) % s,
  isPalindrome: t => { const s = t.toLowerCase().replace(/[^a-z0-9]/g, ''); return s === [...s].reverse().join(''); },
  median: n => { const s = [...n].sort((a, b) => a - b), m = Math.floor(s.length / 2); return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; },
  stdDev: a => { const m = a.reduce((x, y) => x + y, 0) / a.length; return Math.round(Math.sqrt(a.reduce((s, x) => s + (x - m) ** 2, 0) / a.length) * 100) / 100; },
  matMul2: (A, B) => [0, 1].map(i => [0, 1].map(j => A[i][0] * B[0][j] + A[i][1] * B[1][j])),
  implies: (p, q) => !p || q,
  isStrongPassword: p => p.length >= 12 && /[A-Z]/.test(p) && /[a-z]/.test(p) && /\d/.test(p),
  escapeHtml: t => t.replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m])),
  gradeLetter: s => s >= 90 ? 'A' : s >= 80 ? 'B' : s >= 70 ? 'C' : 'F',
  countVowels: s => [...s.toLowerCase()].filter(c => 'aeiou'.includes(c)).length,
  maxValue: a => a.reduce((m, x) => x > m ? x : m)
};
