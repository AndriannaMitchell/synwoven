// © 2026 Andrianna Mitchell. All rights reserved. Part of Synwoven; see LICENSE.
// World map: an illustrated game map. Subjects are banner flags, region gates are towers, and the Legacy System waits in the middle.
// Rules live in engine/world.js; regions, bosses and related labs in data/world.js. All artwork is drawn here as SVG.
let world = load('bq-wm', {});
const WM = BQ_WORLD, MW = 1600, MH = 1000;
const WM_NAME = { py: 'Python', java: 'Java', cpp: 'C++', oop: 'OOP', dsa: 'Algorithms', sql: 'SQL', os: 'OS', net: 'Networks', math: 'Logic', la: 'Vectors', calc: 'Calculus', stats: 'Statistics', gfx: '3D Graphics', web: 'Web', fs: 'Full stack', sec: 'Security', swe: 'Software eng.', test: 'Testing', sad: 'Systems design', pm: 'Projects', eth: 'Ethics' };
const WM_LAB_NAMES = Object.fromEntries(LABS.map(([k, n]) => [k, n]));
// Where each place sits on the 1600 × 1000 map, in path order.
const WM_POS = {
  py: [170, 835], java: [315, 760], cpp: [205, 655], oop: [355, 585], 'g:0': [485, 505],
  dsa: [370, 420], sql: [205, 350], os: [300, 235], net: [460, 190], 'g:1': [625, 270],
  math: [770, 200], la: [905, 275], calc: [1045, 190], stats: [1185, 255], 'g:2': [1305, 350],
  gfx: [1420, 430], web: [1320, 550], fs: [1425, 670], 'g:3': [1300, 780],
  sec: [1155, 865], swe: [1015, 800], test: [880, 885], sad: [745, 830], pm: [610, 905], eth: [700, 700], 'g:4': [845, 620],
  f: [1010, 480]
};
const WM_ORDER = [...REGIONS.flatMap((r, i) => [...r.topics.map(t => 't:' + t), 'g:' + i]), 'f'];
const wmXY = id => WM_POS[id === 'f' ? 'f' : id.startsWith('t:') ? id.slice(2) : id];
const wmRegionOfId = id => id === 'f' ? REGIONS.length - 1 : id.startsWith('g:') ? +id.slice(2) : WM.regionOf(REGIONS, id.slice(2));
let wmSel = null, wmPanelOpen = true, wmStatic = '', wmFirst = true;

function wmRng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
// Smooth road through every place (Catmull-Rom curve as cubic Béziers), plus sample points for keeping trees off the road.
function wmRoad() {
  const P = WM_ORDER.map(wmXY), d = [`M${P[0][0]},${P[0][1]}`], pts = [];
  for (let i = 0; i < P.length - 1; i++) {
    const p0 = P[i - 1] || P[i], p1 = P[i], p2 = P[i + 1], p3 = P[i + 2] || p2;
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6], c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d.push(`C${c1[0].toFixed(1)},${c1[1].toFixed(1)} ${c2[0].toFixed(1)},${c2[1].toFixed(1)} ${p2[0]},${p2[1]}`);
    for (let k = 0; k < 16; k++) { const t = k / 16, u = 1 - t;
      pts.push([u * u * u * p1[0] + 3 * u * u * t * c1[0] + 3 * u * t * t * c2[0] + t * t * t * p2[0], u * u * u * p1[1] + 3 * u * u * t * c1[1] + 3 * u * t * t * c2[1] + t * t * t * p2[1]]); }
  }
  return { d: d.join(' '), pts };
}
// Region of any point on the map: the region of the nearest place.
function wmZone(x, y) { let best = 0, bd = 1e9; for (const id of WM_ORDER) { const [px, py] = wmXY(id), dd = (px - x) ** 2 + (py - y) ** 2; if (dd < bd) { bd = dd; best = wmRegionOfId(id); } } return best; }

const WM_SEA_L = 'M0,745 C70,760 92,850 96,900 C102,950 150,978 182,1000 L0,1000 Z';
const WM_SEA_R = 'M1600,300 C1548,350 1566,450 1538,520 C1510,600 1550,700 1530,780 C1516,860 1562,925 1600,965 Z';
const WM_MOUNTAINS = [[700, 110, 150, 118], [1000, 96, 150, 112], [860, 132, 170, 128], [1130, 112, 160, 120], [1265, 150, 150, 116], [1395, 240, 130, 104], [1490, 150, 120, 100], [580, 80, 120, 90]];
const WM_HOUSES = [[92, 640], [132, 702], [438, 812], [486, 770], [112, 425], [560, 425], [1232, 482], [1186, 562], [1246, 640], [540, 760], [262, 520]];
const WM_FIELDS = [[420, 860, 86, 52], [1150, 600, 70, 46], [60, 520, 80, 50]];
const WM_ROCKS = [[120, 470], [585, 360], [430, 300], [80, 240], [640, 150], [140, 170], [690, 400]];
const WM_RIBBONS = [[380, 972, 0], [235, 110, 1], [1405, 52, 2], [1440, 885, 3], [1250, 968, 4]];

function wmDefs() {
  return `<defs>
  <pattern id="wmGrass" width="46" height="46" patternUnits="userSpaceOnUse"><path d="M6 12l2-6M9 12l1-7M30 34l2-6M33 34l1-7M22 22l-1-5M40 8l2-5" stroke="#3f8a2c" stroke-width="1.6" opacity=".35" fill="none" stroke-linecap="round"/></pattern>
  <pattern id="wmWave" width="60" height="30" patternUnits="userSpaceOnUse"><path d="M6 15q7-6 14 0M36 26q7-6 14 0" stroke="#e8fbff" stroke-width="2" opacity=".55" fill="none" stroke-linecap="round"/></pattern>
  <radialGradient id="wmFog"><stop offset="0" stop-color="#eef1f7" stop-opacity=".97"/><stop offset=".6" stop-color="#e3e7f0" stop-opacity=".85"/><stop offset="1" stop-color="#dfe3ec" stop-opacity="0"/></radialGradient>
  <filter id="wmBlur" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="38"/></filter>
  <g id="tR"><ellipse cx="3" cy="2" rx="17" ry="6" fill="#1f4d1a" opacity=".3"/><rect x="-3" y="-10" width="6" height="12" rx="2" fill="#7a4b26"/><circle cx="-8" cy="-16" r="12" fill="#2f8a33"/><circle cx="8" cy="-16" r="12" fill="#2f8a33"/><circle cx="0" cy="-26" r="13" fill="#3aa13c"/><circle cx="-4" cy="-30" r="6" fill="#6cd05a" opacity=".8"/><circle cx="7" cy="-19" r="4" fill="#5cc24d" opacity=".7"/></g>
  <g id="tR2"><ellipse cx="3" cy="2" rx="15" ry="5" fill="#1f4d1a" opacity=".3"/><rect x="-3" y="-9" width="6" height="11" rx="2" fill="#7a4b26"/><circle cx="0" cy="-20" r="15" fill="#46a83e"/><circle cx="-5" cy="-25" r="6" fill="#86dc6a" opacity=".8"/></g>
  <g id="tP"><ellipse cx="3" cy="2" rx="13" ry="5" fill="#1f4d1a" opacity=".3"/><rect x="-2.5" y="-8" width="5" height="10" fill="#6b4022"/><path d="M0-50 L15-22 H-15Z" fill="#1f6e3a"/><path d="M0-38 L18-6 H-18Z" fill="#1f6e3a"/><path d="M0-50 L15-22 H0Z M0-38 L18-6 H0Z" fill="#2e8a4b"/></g>
  <g id="tPalm"><ellipse cx="4" cy="2" rx="13" ry="4" fill="#1f4d1a" opacity=".3"/><path d="M0 0 C2-14 6-26 4-38" stroke="#8a5a2b" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M4-38 C-8-44 -18-40 -22-32 M4-38 C14-46 24-42 28-34 M4-38 C0-50 -6-54 -12-54 M4-38 C10-50 18-52 22-50 M4-38 C-2-36 -8-28 -10-22" stroke="#2f9a3e" stroke-width="6" fill="none" stroke-linecap="round"/></g>
  <g id="tDead"><ellipse cx="2" cy="2" rx="9" ry="3" fill="#000" opacity=".25"/><path d="M0 0V-26M0-14l-8-8M0-20l7-7M-8-22l-3-5" stroke="#5a4636" stroke-width="3" fill="none" stroke-linecap="round"/></g>
  <g id="hs"><ellipse cx="4" cy="4" rx="26" ry="7" fill="#000" opacity=".2"/><rect x="-20" y="-20" width="40" height="24" fill="#f0d6a8" stroke="#8a5a2b" stroke-width="2"/><path d="M-26-18 L0-40 L26-18Z" fill="#cf5a2e" stroke="#8a3518" stroke-width="2"/><path d="M-20-24 H20" stroke="#a7431f" stroke-width="2" opacity=".6"/><rect x="-5" y="-8" width="10" height="12" fill="#7a4b26"/><rect x="9" y="-14" width="7" height="7" fill="#8fd3ff" stroke="#8a5a2b"/></g>
  </defs>`;
}
function wmStaticArt() {
  const road = wmRoad(), rnd = wmRng(20261207), cv = document.createElement('canvas').getContext('2d');
  const seaL = new Path2D(WM_SEA_L), seaR = new Path2D(WM_SEA_R), inSea = (x, y) => cv.isPointInPath(seaL, x, y) || cv.isPointInPath(seaR, x, y);
  const near = (x, y, list, r) => list.some(([a, b]) => (a - x) ** 2 + (b - y) ** 2 < r * r);
  const nodes = WM_ORDER.map(wmXY), labels = nodes.map(([x, y]) => [x, y + 30]);
  const tints = ['#82cf55', '#a3c264', '#b9be9c', '#92d46c', '#b3a876'];
  // Ground: base grass, soft region tints, darker ground around the final citadel.
  let s = `<rect width="${MW}" height="${MH}" fill="#7cc650"/><g filter="url(#wmBlur)">`;
  for (const id of WM_ORDER) { const [x, y] = wmXY(id); s += `<circle cx="${x}" cy="${y}" r="${id === 'f' ? 150 : 175}" fill="${id === 'f' ? '#6b5b49' : tints[wmRegionOfId(id)]}" opacity="${id === 'f' ? .9 : .55}"/>`; }
  s += `</g><rect width="${MW}" height="${MH}" fill="url(#wmGrass)"/>`;
  // Seas with sandy shores, waves, a dock and boats.
  for (const p of [WM_SEA_L, WM_SEA_R]) s += `<path d="${p}" fill="#f1dc9f" stroke="#f1dc9f" stroke-width="44" stroke-linejoin="round"/><path d="${p}" fill="#e9cf88" stroke="#e9cf88" stroke-width="22" stroke-linejoin="round"/><path d="${p}" fill="#3fa7d6"/><path d="${p}" fill="url(#wmWave)"/><path d="${p}" fill="none" stroke="#bfefff" stroke-width="4" opacity=".7"/>`;
  s += `<g transform="translate(70,930)"><rect x="20" y="-6" width="70" height="12" fill="#9a6a3a" stroke="#6b4422" stroke-width="2"/><path d="M28 6v10M48 6v10M68 6v10" stroke="#6b4422" stroke-width="4"/></g>`;
  const boat = (x, y, f) => `<g transform="translate(${x},${y}) scale(${f},1)"><path d="M-26 0 H26 L18 12 H-18Z" fill="#8a5a2b" stroke="#5b3a1e" stroke-width="2"/><path d="M0 0V-38" stroke="#5b3a1e" stroke-width="3"/><path d="M2-36 L24-8 H2Z" fill="#f4ecd8" stroke="#a89878" stroke-width="1.5"/><path d="M2-30 L14-14" stroke="#d14b3a" stroke-width="4"/></g>`;
  s += boat(36, 975, 1) + boat(1572, 640, -1);
  s += `<ellipse cx="1130" cy="705" rx="54" ry="30" fill="#e9cf88"/><ellipse cx="1130" cy="705" rx="46" ry="24" fill="#3fa7d6"/><ellipse cx="1118" cy="698" rx="18" ry="5" fill="#bfefff" opacity=".6"/>`;
  // Fields and the road.
  for (const [x, y, w, h] of WM_FIELDS) { s += `<g transform="translate(${x - w / 2},${y - h / 2})"><rect width="${w}" height="${h}" rx="4" fill="#a86a35" stroke="#7a4b26" stroke-width="2"/>`; for (let r = 7; r < h; r += 9) s += `<path d="M5 ${r}H${w - 5}" stroke="#5fae3b" stroke-width="4" stroke-dasharray="5 4"/>`; s += '</g>'; }
  s += `<path d="${road.d}" fill="none" stroke="#a97c42" stroke-width="30" stroke-linecap="round"/><path d="${road.d}" fill="none" stroke="#e8c784" stroke-width="22" stroke-linecap="round"/><path d="${road.d}" fill="none" stroke="#f3dba6" stroke-width="6" stroke-linecap="round" stroke-dasharray="2 18" opacity=".8"/>`;
  // Citadel ground: jagged dark rocks around the final boss.
  const [fx, fy] = WM_POS.f;
  for (let k = 0; k < 14; k++) { const a = k / 14 * Math.PI * 2, r = 112 + (k % 3) * 12, x = fx + Math.cos(a) * r * 1.25, y = fy + Math.sin(a) * r * .8; if (near(x, y, road.pts, 34)) continue; s += `<path d="M${x - 12},${y} L${x - 2},${y - 30 - (k % 2) * 10} L${x + 12},${y}Z" fill="#4a3d35" stroke="#2c241f" stroke-width="2"/><path d="M${x - 2},${y - 30 - (k % 2) * 10} L${x + 12},${y} H${x + 2}Z" fill="#6b5a4c"/>`; }
  // Mountains, rocks, houses.
  const mtn = [];
  for (const [x, y, w, h] of WM_MOUNTAINS) { mtn.push([x, y - h / 3]); s += `<g><path d="M${x - w / 2},${y} L${x},${y - h} L${x + w / 2},${y}Z" fill="#8b8f9c" stroke="#5c606b" stroke-width="3" stroke-linejoin="round"/><path d="M${x},${y - h} L${x + w / 2},${y} H${x + w * .08}Z" fill="#6f7482"/><path d="M${x - w * .17},${y - h * .66} L${x},${y - h} L${x + w * .17},${y - h * .66} L${x + w * .07},${y - h * .6} L${x},${y - h * .7} L${x - w * .07},${y - h * .6}Z" fill="#f4f7ff" stroke="#cfd6e6" stroke-width="1.5"/></g>`; }
  for (const [x, y] of WM_ROCKS) s += `<g transform="translate(${x},${y})"><ellipse cx="0" cy="4" rx="22" ry="7" fill="#000" opacity=".18"/><path d="M-20 4 Q-22-10 -8-14 Q4-22 14-12 Q24-4 18 4Z" fill="#a6abb6" stroke="#6b707c" stroke-width="2"/><path d="M-8-14 Q0-10 2-2" stroke="#d9dde6" stroke-width="3" fill="none"/><path d="M14 4 Q22 0 30 4Z" fill="#a6abb6" stroke="#6b707c" stroke-width="2"/></g>`;
  const tents = [[930, 700], [968, 724], [1062, 660]];
  for (const [x, y] of tents) s += `<g transform="translate(${x},${y})"><ellipse cx="2" cy="3" rx="18" ry="5" fill="#000" opacity=".2"/><path d="M-16 2 L0-24 L16 2Z" fill="#f2efe6" stroke="#9a937f" stroke-width="2"/><path d="M0-24 L0 2" stroke="#9a937f" stroke-width="2"/><path d="M0-24 L4-32 L10-28" fill="#d14b3a" stroke="#7a2a20" stroke-width="1.5"/></g>`;
  // Trees: scattered with a fixed seed so the map always looks the same; kept off roads, places, signs, water and buildings.
  const trees = [], blocked = [...WM_HOUSES, ...tents];
  for (let i = 0; i < 2600 && trees.length < 560; i++) {
    const x = 10 + rnd() * (MW - 20), y = 14 + rnd() * (MH - 20);
    if (inSea(x, y) || inSea(x, y + 18) || near(x, y, road.pts, 34) || near(x, y, nodes, 78) || near(x, y, labels, 64) || near(x, y, blocked, 40) || near(x, y, mtn, 70) || near(x, y, WM_ROCKS, 32) || near(x, y, trees.map(t => t.slice(0, 2)), 19) || near(x, y, [WM_POS.f], 190) || near(x, y, [[1130, 705]], 70)) continue;
    if (WM_FIELDS.some(([fx2, fy2, w, h]) => Math.abs(x - fx2) < w / 2 + 14 && Math.abs(y - fy2) < h / 2 + 20)) continue;
    if (WM_RIBBONS.some(([rx, ry]) => Math.abs(x - rx) < 175 && Math.abs(y - ry) < 48)) continue;
    const z = wmZone(x, y), r = rnd();
    const kind = z === 2 ? (r < .8 ? 'tP' : 'tR2') : z === 1 ? (r < .5 ? 'tP' : 'tR') : z === 3 ? (x > 1380 && r < .55 ? 'tPalm' : r < .7 ? 'tR' : 'tR2') : z === 4 ? (r < .12 ? 'tDead' : r < .65 ? 'tR' : 'tR2') : (r < .75 ? 'tR' : 'tR2');
    if (z === 2 && rnd() < .45) continue;
    trees.push([x, y, kind, (.8 + rnd() * .45).toFixed(2)]);
  }
  const things = [...trees.map(t => [t[1], `<use href="#${t[2]}" transform="translate(${t[0].toFixed(0)},${t[1].toFixed(0)}) scale(${t[3]})"/>`]), ...WM_HOUSES.map(([x, y]) => [y, `<use href="#hs" transform="translate(${x},${y})"/>`])];
  s += things.sort((a, b) => a[0] - b[0]).map(t => t[1]).join('');
  // Region name ribbons.
  for (const [x, y, i] of WM_RIBBONS) { const name = REGIONS[i].name, w = name.length * 15 + 50, c = ['#2b8a9e', '#6c4fc4', '#b7791f', '#c2417f', '#2f855a'][i];
    s += `<g class="wmrib" transform="translate(${x},${y})"><path d="M${-w / 2 - 16},-8 L${-w / 2},-8 L${-w / 2},14 L${-w / 2 - 16},14 L${-w / 2 - 8},3Z M${w / 2 + 16},-8 L${w / 2},-8 L${w / 2},14 L${w / 2 + 16},14 L${w / 2 + 8},3Z" fill="${c}" style="filter:brightness(.65)" transform="translate(0,6) scale(1,1.4)"/><rect x="${-w / 2}" y="-19" width="${w}" height="36" rx="4" fill="${c}" stroke="#fff8" stroke-width="2"/><text x="0" y="8" text-anchor="middle">${esc(name)}</text></g>`; }
  return s;
}
// Fog over locked regions: overlapping soft clouds wherever the nearest place is in a locked region.
function wmFog() {
  let s = '';
  for (let y = 0; y <= MH; y += 56) for (let x = (y / 56 % 2) * 28; x <= MW; x += 56) {
    const z = wmZone(x, y);
    if (!WM.regionOpen(world, z)) s += `<circle cx="${x}" cy="${y}" r="64" fill="url(#wmFog)"/>`;
  }
  return `<g class="wmfog">${s}</g>`;
}

// Small pictures for places.
function wmFlagSvg(state, stars) {
  const c = state === 'locked' ? ['#9aa0aa', '#6b717c'] : stars === 3 ? ['#d6453b', '#8f241c'] : ['#2f6fdb', '#1d4697'];
  const emblem = state === 'locked' ? '<path d="M24 14v-3a4 4 0 0 1 8 0v3" transform="translate(-4 0)" fill="none" stroke="#e6e8ee" stroke-width="2.4"/><rect x="16" y="14" width="16" height="11" rx="2" fill="#e6e8ee"/>'
    : stars === 3 ? '<path d="M24 11l2.6 5.4 5.9.8-4.3 4.1 1 5.8L24 24.3l-5.2 2.8 1-5.8-4.3-4.1 5.9-.8z" fill="#ffd34d" stroke="#8f241c" stroke-width="1"/>'
    : stars ? `<text x="24" y="25" text-anchor="middle" font-size="13" font-weight="800" fill="#fff">${'★'.repeat(stars)}</text>` : '<path d="M24 13l6 7-6 7-6-7z" fill="#fff" opacity=".9"/>';
  return `<svg class="wmico" viewBox="0 0 48 60" aria-hidden="true"><ellipse cx="24" cy="55" rx="15" ry="4.5" fill="#000" opacity=".28"/><ellipse cx="24" cy="53" rx="11" ry="5" fill="#b8bec9" stroke="#6b717c" stroke-width="1.5"/><path d="M24 54V5" stroke="#5b3a1e" stroke-width="3.2" stroke-linecap="round"/><path d="M10 7H38" stroke="#5b3a1e" stroke-width="3" stroke-linecap="round"/><path d="M12 8H36V35L24 29 12 35Z" fill="${c[0]}" stroke="${c[1]}" stroke-width="2" stroke-linejoin="round"/><path d="M12 8H36V12H12Z" fill="#fff" opacity=".18"/>${emblem}<circle cx="24" cy="4" r="3" fill="#ffd34d" stroke="#8a6a1e"/></svg>`;
}
function wmTowerSvg(state, color) {
  const st = state === 'locked' ? ['#9aa0aa', '#7a808b', '#5d636e'] : ['#b9b3a6', '#9b9486', '#6e675b'], flag = state === 'done' ? '#3ba55c' : state === 'locked' ? '#9aa0aa' : color;
  return `<svg class="wmico tower" viewBox="0 0 60 74" aria-hidden="true"><ellipse cx="30" cy="69" rx="22" ry="5" fill="#000" opacity=".28"/><path d="M14 68V26H46V68Z" fill="${st[0]}" stroke="${st[2]}" stroke-width="2"/><path d="M34 26H46V68H34Z" fill="${st[1]}"/><path d="M10 26V16H16V21H22V16H28V21H32V16H38V21H44V16H50V26Z" fill="${st[0]}" stroke="${st[2]}" stroke-width="2"/><path d="M24 68V54A6 6 0 0 1 36 54V68Z" fill="#4a3424"/><path d="M20 36h5M35 44h5M19 50h4" stroke="${st[2]}" stroke-width="2"/><rect x="27" y="33" width="6" height="9" rx="3" fill="#2b2430"/><path d="M30 16V2" stroke="#5b3a1e" stroke-width="2.4"/><path d="M31 3H46L42 7.5 46 12H31Z" fill="${flag}" stroke="#0003"/>${state === 'done' ? '<path d="M22 60l5 5 11-12" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>' : ''}</svg>`;
}
function wmCastleSvg(open) {
  return `<svg class="wmico castle" viewBox="0 0 96 86" aria-hidden="true"><ellipse cx="48" cy="81" rx="40" ry="6" fill="#000" opacity=".35"/><path d="M12 80V40H22V30H30V40H40V22H56V40H66V30H74V40H84V80Z" fill="#4b4452" stroke="#26212b" stroke-width="2.5"/><path d="M56 22V80H84V40H74V30H66V40H56Z" fill="#3a3441"/><path d="M8 40L17 26 26 40M36 22L48 4 60 22M70 40L79 26 88 40" fill="#2c2632" stroke="#16121a" stroke-width="2"/><path d="M38 80V64A10 10 0 0 1 58 64V80Z" fill="#160f14"/><circle cx="48" cy="44" r="${open ? 6 : 5}" fill="${open ? '#ff4d3d' : '#7a7280'}"/>${open ? '<circle cx="48" cy="44" r="12" fill="#ff4d3d" opacity=".3"/>' : ''}<path d="M18 52h6M72 52h6M26 64h4M66 64h4" stroke="${open ? '#ff8a3d' : '#6b6474'}" stroke-width="3"/><path d="M4 80L10 70 14 80M82 80L88 68 92 80" fill="#2c2632"/></svg>`;
}

function renderMap() {
  if (!wmStatic) wmStatic = wmStaticArt();
  const here = wmHere();
  if (!wmSel) wmSel = here;
  const topics = REGIONS.flatMap(r => r.topics), starN = topics.reduce((s, t) => s + WM.stars(world, t), 0), gates = REGIONS.filter((_, i) => world['gate:' + i]).length;
  $('wmSum').innerHTML = `<span><em>Stars</em>${starN} of ${topics.length * 3}</span><span><em>Regions cleared</em>${gates} of ${REGIONS.length}</span><span><em>Bosses defeated</em>${topics.filter(t => world[t + ':b']).length} of ${topics.length}</span>`;
  const nodes = WM_ORDER.map(id => {
    const [x, y] = wmXY(id), pos = `left:${x / MW * 100}%;top:${y / MH * 100}%`, ri = wmRegionOfId(id);
    let cls = 'wmn', art, name, aria, sub = '';
    if (id.startsWith('t:')) {
      const t = id.slice(2), open = WM.regionOpen(world, ri), s = WM.stars(world, t);
      cls += open ? (s === 3 ? ' done' : ' open') : ' locked';
      art = wmFlagSvg(open ? 'open' : 'locked', s); name = WM_NAME[t];
      sub = `<em aria-hidden="true">${'★'.repeat(s)}${'☆'.repeat(3 - s)}</em>`;
      aria = `${CATS[t][0]}: ${s} of 3 stars${open ? '' : ', region locked'}`;
    } else if (id.startsWith('g:')) {
      const i = +id.slice(2), ok = world['gate:' + i], ready = WM.gateReady(world, REGIONS, i);
      const state = ok ? 'done' : ready ? 'open' : 'locked';
      cls += ' gate ' + state; art = wmTowerSvg(state, ['#2b8a9e', '#6c4fc4', '#b7791f', '#c2417f', '#2f855a'][i]); name = REGIONS[i].gate.name.replace(/^The /, '');
      aria = `${REGIONS[i].gate.name}, gate of ${REGIONS[i].name}: ${ok ? 'cleared' : ready ? 'ready' : 'locked'}`;
    } else {
      const open = WM.finalOpen(world, REGIONS);
      cls += ' final' + (open ? ' open' : ' locked'); art = wmCastleSvg(open); name = 'Legacy System';
      aria = `Final boss, the Legacy System: ${open ? 'ready' : 'locked'}`;
    }
    if (id === here) cls += ' here';
    if (id === wmSel) cls += ' sel';
    return `<button type="button" class="${cls}" style="${pos}" data-w="${id}" aria-label="${esc(aria)}" aria-pressed="${id === wmSel}"><span class="wmglow"></span>${id === here ? '<span class="wmhere" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M4 6h16l-8 12z" fill="#ffd34d" stroke="#7a5a12" stroke-width="2" stroke-linejoin="round"/></svg></span>' : ''}${art}<span class="wmsign">${esc(name)}${sub}</span></button>`;
  }).join('');
  $('wmMap').innerHTML = `<svg class="wmsvg" viewBox="0 0 ${MW} ${MH}" aria-hidden="true">${wmDefs()}${wmStatic}${wmFog()}</svg>${nodes}`;
  const [sx] = wmXY(wmSel);
  $('wmFrame').classList.toggle('pleft', sx / MW > .55);
  $('wmPanel').hidden = !wmPanelOpen;
  renderMapPanel();
  if (wmFirst) { wmFirst = false; const sc = $('wmScroll'), [hx] = wmXY(here); requestAnimationFrame(() => { sc.scrollLeft = hx / MW * sc.scrollWidth - sc.clientWidth / 2; }); }
}
// "You are here": the first open place that still has something to clear.
function wmHere() {
  for (let i = 0; i < REGIONS.length; i++) {
    if (!WM.regionOpen(world, i)) break;
    for (const t of REGIONS[i].topics) if (WM.stars(world, t) < 1) return 't:' + t;
    if (!world['gate:' + i]) return 'g:' + i;
  }
  for (let i = 0; i < REGIONS.length; i++) for (const t of REGIONS[i].topics) if (WM.regionOpen(world, i) && WM.stars(world, t) < 3) return 't:' + t;
  return 'f';
}

const WM_ICON = { s: '🧭', p: '⚔️', b: '🐉', g: '🏰' };
function wmQuest(t, m) {
  const M = WM.MISSIONS[m], id = t + ':' + m, done = world[id], open = WM.missionOpen(world, REGIONS, t, m);
  const name = m === 'b' ? SUBJECT_BOSSES[t] : M.name, prev = m === 'p' ? 'Scout' : 'Training';
  const why = done ? '★ Cleared' : open ? '' : !WM.regionOpen(world, WM.regionOf(REGIONS, t)) ? 'Region locked' : `Clear ${prev} first`;
  const req = m === 'b' ? `Boss fight · ${M.n} hard questions · ${WM.LIVES} lives` : `${M.need} of ${M.n} correct to pass`;
  return `<div class="wmq${done ? ' done' : ''}${open ? '' : ' locked'}"><span class="wmqi" aria-hidden="true">${WM_ICON[m]}</span><div class="wmqt"><b>${esc(name)}</b><small>${req}</small>${why ? `<small class="why">${why}</small>` : ''}</div><div class="wmqr"><span class="wmxp">+${WM.XP[m]} XP</span><button type="button" class="wmgo" data-mission="${id}"${open ? '' : ' disabled aria-label="Locked"'}>${done ? 'Replay' : open ? 'Start' : '🔒'}</button></div></div>`;
}
function renderMapPanel() {
  const s = wmSel, P = $('wmPanel');
  const top = (cap, title) => `<button type="button" class="wmclose" data-close="1" aria-label="Close">×</button><p class="wmcap">${esc(cap)}</p><h3 class="wmtitle">${esc(title)}</h3>`;
  const back = '<button type="button" class="wmlink wmup" data-up="1">↑ Back to the map</button>';
  if (s.startsWith('t:')) {
    const t = s.slice(2), ri = WM.regionOf(REGIONS, t), st = topicStat(t), labs = WORLD_LABS[t] || [];
    P.innerHTML = `${top(REGIONS[ri].name, CATS[t][0])}<p class="wmdesc">${esc(CATS[t][1])}</p>
      <p class="wmlv"><span>Lv ${st.lv}</span>${LV[st.lv][0]} · ${Math.round(st.f * 100)}% of this subject learned</p>
      ${['s', 'p', 'b'].map(m => wmQuest(t, m)).join('')}
      <div class="wmx"><button type="button" class="wmlink" data-free="${t}">Free practice</button>${labs.map(k => `<button type="button" class="wmlink" data-golab="${k}">${esc(WM_LAB_NAMES[k])}</button>`).join('')}</div>${back}`;
  } else if (s.startsWith('g:')) {
    const i = +s.slice(2), r = REGIONS[i], ok = world['gate:' + i], ready = WM.gateReady(world, REGIONS, i), next = REGIONS[i + 1];
    P.innerHTML = `${top(r.name + ' · region gate', r.gate.name)}<p class="wmtaunt">“${esc(r.gate.taunt)}”</p>
      <p class="wmdesc">A mixed fight with questions from every subject in this region: ${WM.MISSIONS.g.n} questions, ${WM.LIVES} lives. ${next ? `Win to open ${esc(next.name)}.` : 'Win to reach the Legacy System.'}</p>
      <ul class="wmreq">${r.topics.map(t => `<li class="${world[t + ':s'] ? 'ok' : ''}">${world[t + ':s'] ? '✓' : '○'} Scout ${esc(WM_NAME[t])}</li>`).join('')}</ul>
      <div class="wmq${ok ? ' done' : ''}${ready ? '' : ' locked'}"><span class="wmqi" aria-hidden="true">🏰</span><div class="wmqt"><b>Storm the gate</b><small>${ok ? '★ Cleared' : ready ? 'Ready when you are' : WM.regionOpen(world, i) ? 'Scout every subject here first' : 'Region locked'}</small></div><div class="wmqr"><span class="wmxp">+${WM.XP.g} XP</span><button type="button" class="wmgo" data-mission="gate:${i}"${ready ? '' : ' disabled aria-label="Locked"'}>${ok ? 'Replay' : ready ? 'Start' : '🔒'}</button></div></div>${back}`;
  } else {
    const open = WM.finalOpen(world, REGIONS);
    P.innerHTML = `${top('The heart of the map', 'The Legacy System')}<p class="wmtaunt">“Ten steps. One system. No shortcuts.”</p>
      <p class="wmdesc">Build a complete software system using every region. Three misses and the Legacy System wins.</p>
      <div class="wmq${open ? '' : ' locked'}"><span class="wmqi" aria-hidden="true">👑</span><div class="wmqt"><b>Final boss</b><small>${open ? 'Every gate is cleared. This is the last fight.' : 'Clear every gate to reach it, or fight early for practice.'}</small></div><div class="wmqr"><span class="wmxp">+500 XP</span><button type="button" class="wmgo" id="wmFinal">${open ? 'Fight' : 'Try early'}</button></div></div>${back}`;
  }
}

function startMission(id) {
  const pools = { concepts: BASE, vocab: vocabQs().filter(q => !String(q.id).startsWith('cv-')), bugs: BUGQ, puzzles: PUZQ };
  if (id.startsWith('gate:')) {
    const i = +id.slice(5), r = REGIONS[i];
    return begin(WM.build('g', r.topics, pools, shuffle), { mission: { id, kind: 'g', region: i, label: `${r.name} gate` }, fight: r.gate.name });
  }
  const [t, m] = id.split(':'), label = m === 'b' ? SUBJECT_BOSSES[t] : `${CATS[t][0]}: ${WM.MISSIONS[m].name}`;
  begin(WM.build(m, [t], pools, shuffle), { mission: { id, kind: m, t, label }, fight: m === 'b' ? SUBJECT_BOSSES[t] : null });
}
// Called by finish() in ui/play.js when a mission round ends. Returns the result line for the summary.
function missionResult() {
  const M = G.mission, R = G.results, right = R.filter(r => r.ok).length;
  const won = WM.passed(M.kind, right, R.length, G.pool.length, G.boss ? G.boss.lives : 1);
  const first = won && WM.record(world, M.id, today());
  if (first) { xp += WM.XP[M.kind]; put('bq-xp', xp); }
  put('bq-wm', world);
  const Mi = WM.MISSIONS[M.kind], need = Math.ceil(G.pool.length * (Mi.need || 0) / Mi.n);
  let unlock = '';
  if (first && M.kind === 'g') unlock = REGIONS[M.region + 1] ? ` ${REGIONS[M.region + 1].name} is now open!` : ' The final boss awaits.';
  if (first && M.kind === 's' && WM.gateReady(world, REGIONS, WM.regionOf(REGIONS, M.t)) && !world['gate:' + WM.regionOf(REGIONS, M.t)]) unlock = ' The region gate is open.';
  G.missionWon = won;
  wmSel = M.kind === 'g' ? 'g:' + M.region : 't:' + M.t;
  return { won, html: `<span><em>Mission</em>${esc(M.label)}</span><span><em>Result</em>${won ? (first ? `Cleared! +${WM.XP[M.kind]} XP.${unlock}` : 'Cleared again') : G.boss && G.boss.lives <= 0 ? 'Out of lives. Review your misses and try again.' : R.length < G.pool.length ? 'Ended early' : `Not yet: you need ${need} of ${G.pool.length}`}</span>` };
}

$('wmMap').addEventListener('click', e => {
  const b = e.target.closest('[data-w]');
  if (!b) { if (wmPanelOpen && !matchMedia('(max-width: 860px)').matches) { wmPanelOpen = false; $('wmPanel').hidden = true; } return; }
  wmSel = b.dataset.w; wmPanelOpen = true; renderMap();
  if (matchMedia('(max-width: 860px)').matches) $('wmPanel').scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
});
$('wmPanel').addEventListener('click', e => {
  const m = e.target.closest('[data-mission]'), f = e.target.closest('[data-free]'), l = e.target.closest('[data-golab]');
  if (m && !m.disabled) startMission(m.dataset.mission);
  else if (f) { cfg.sel = new Set([f.dataset.free]); for (const x of document.querySelectorAll('[data-tab]')) x.setAttribute('aria-selected', x.dataset.tab === 'play'); renderCats(); begin(order(filtered()).slice(0, cfg.len)); }
  else if (l) openLab(l.dataset.golab);
  else if (e.target.closest('#wmFinal')) startBoss();
  else if (e.target.closest('[data-close]')) { wmPanelOpen = false; $('wmPanel').hidden = true; const n = document.querySelector(`[data-w="${wmSel}"]`); if (n) n.focus(); }
  else if (e.target.closest('[data-up]')) { const n = document.querySelector(`[data-w="${wmSel}"]`); if (n) { n.scrollIntoView({ block: 'center', inline: 'center' }); n.focus({ preventScroll: true }); } }
});
document.addEventListener('keydown', e => { if (e.key === 'Escape' && !$('vMap').hidden && wmPanelOpen) { wmPanelOpen = false; $('wmPanel').hidden = true; } });
$('bMap').onclick = () => tab('map');
