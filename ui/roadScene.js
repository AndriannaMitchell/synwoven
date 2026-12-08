// © 2026 Andrianna Mitchell. All rights reserved. Part of Synwoven; see LICENSE.
// Road scene for the question screen: a landscape in the style of the current region, a road with one flag per question,
// a traveler who walks to the next flag after each answer, and the round's destination at the end of the road.
// All artwork is SVG drawn here; it reuses the tree and house shapes from the world map.
const RD = { key: '', W: 0, H: 0, n: 0, xs: [] };
const RD_SKY = [['#7cc8ff', '#e6f6ff'], ['#7aa8f0', '#ead9ff'], ['#9fbfe8', '#f6f8ff'], ['#44c3da', '#ffd9a6'], ['#6a5aa6', '#ffb58a'], ['#2a1838', '#9c3b36']];
const RD_FAR = ['#7fb36a', '#8a8fb8', '#8f97ad', '#6fae9a', '#8a6d78', '#3a2836'];
const RD_HILL = ['#5fb048', '#6ea24c', '#7f9d6a', '#62b25a', '#8a8f52', '#4a3d35'];

// Which region the round belongs to: the mission's region, the final boss, or the region of most of the questions.
function rdTheme() {
  if (G.mission) return { r: G.mission.kind === 'g' ? G.mission.region : WM.regionOf(REGIONS, G.mission.t), kind: G.mission.kind, name: G.mission.label };
  if (G.boss) return { r: 5, kind: 'f', name: 'The Legacy System' };
  const cnt = {}; for (const q of G.pool) cnt[q.c] = (cnt[q.c] || 0) + 1;
  const top = Object.entries(cnt).sort((a, b) => b[1] - a[1])[0];
  const r = top ? WM.regionOf(REGIONS, top[0]) : 0;
  return { r: r < 0 ? 0 : r, kind: G.daily ? 'daily' : 'camp', name: G.daily ? 'Daily camp' : 'Camp' };
}
const rdInner = svg => svg.replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '');
function rdDest(T, x, y) {
  const c = REGIONS[Math.min(T.r, 4)];
  if (T.kind === 'f') return `<g transform="translate(${x - 72},${y - 120}) scale(1.5)">${rdInner(wmCastleSvg(true))}</g>`;
  if (T.kind === 'g') return `<g transform="translate(${x - 42},${y - 100}) scale(1.4)">${rdInner(wmTowerSvg('open', ['#2b8a9e', '#6c4fc4', '#b7791f', '#c2417f', '#2f855a'][T.r]))}</g>`;
  if (T.kind === 'b') return `<g transform="translate(${x},${y})"><ellipse cx="0" cy="4" rx="64" ry="10" fill="#000" opacity=".3"/><path d="M-62 4 Q-60-70 0-86 Q60-70 62 4Z" fill="#6b6170" stroke="#3a3340" stroke-width="3"/><path d="M-36 4 Q-34-44 0-52 Q34-44 36 4Z" fill="#140d14"/><ellipse cx="-11" cy="-26" rx="6" ry="4" fill="#ffd84d"/><ellipse cx="11" cy="-26" rx="6" ry="4" fill="#ffd84d"/><circle cx="-11" cy="-26" r="2" fill="#7a1f1a"/><circle cx="11" cy="-26" r="2" fill="#7a1f1a"/><path d="M-50-30 L-58-46 -44-38Z M50-30 L58-46 44-38Z" fill="#4a3d35"/><path d="M-20-6 L-14-14 -8-6 -2-14 4-6 10-14 16-6" stroke="#e8e0d0" stroke-width="3" fill="none"/></g>`;
  if (T.kind === 'p') return `<g transform="translate(${x},${y})"><ellipse cx="0" cy="3" rx="22" ry="5" fill="#000" opacity=".25"/><path d="M0 2V-60M-22-44H22" stroke="#7a4b26" stroke-width="6" stroke-linecap="round"/><circle cx="0" cy="-70" r="16" fill="#e8c784" stroke="#7a4b26" stroke-width="3"/><path d="M-14-40 H14 V-8 H-14Z" fill="#d9b06a" stroke="#7a4b26" stroke-width="3"/><circle cx="0" cy="-24" r="9" fill="#fff" stroke="#d14b3a" stroke-width="4"/><circle cx="0" cy="-24" r="3" fill="#d14b3a"/></g>`;
  if (T.kind === 's') return `<g transform="translate(${x},${y})"><ellipse cx="0" cy="3" rx="30" ry="6" fill="#000" opacity=".25"/><path d="M-20 2 L-8-80 M20 2 L8-80 M-14-30 H14 M-11-56 H11" stroke="#7a4b26" stroke-width="5" stroke-linecap="round"/><path d="M-20-80 H20 V-100 H-20Z" fill="#a8743f" stroke="#6b4422" stroke-width="3"/><path d="M-24-100 L0-118 L24-100Z" fill="#cf5a2e" stroke="#8a3518" stroke-width="2"/><path d="M0-118V-136" stroke="#5b3a1e" stroke-width="2.5"/><path d="M1-136 H18 L14-131 18-126 H1Z" fill="${['#2b8a9e', '#6c4fc4', '#b7791f', '#c2417f', '#2f855a'][T.r]}"/></g>`;
  return `<g transform="translate(${x + 4},${y}) scale(1.6)"><use href="#rd-hs"/></g>`;
}
const RD_HERO = `<g class="rdbob"><ellipse cx="0" cy="1" rx="15" ry="4" fill="#000" opacity=".3"/>
  <path d="M-6 0 V-10 M6 0 V-10" stroke="#3b2a4a" stroke-width="5" stroke-linecap="round"/>
  <rect x="-15" y="-32" width="9" height="16" rx="3" fill="#8a5a2b" stroke="#5b3a1e" stroke-width="1.5"/>
  <path d="M-11-34 Q0-40 11-34 L13-10 Q0-6 -13-10Z" fill="#7c5cff" stroke="#3d2a8a" stroke-width="2"/>
  <path d="M-11-34 Q0-40 11-34 L12-26 Q0-22 -12-26Z" fill="#a48bff" opacity=".6"/>
  <circle cx="0" cy="-44" r="9" fill="#f2c79e" stroke="#9a6a44" stroke-width="1.5"/>
  <path d="M-11-42 Q-12-58 0-60 Q12-58 11-42 Q8-52 0-53 Q-8-52 -11-42Z" fill="#5b3fd0" stroke="#3d2a8a" stroke-width="1.5"/>
  <circle cx="3" cy="-44" r="1.6" fill="#2b1d12"/><path d="M1-40 Q4-38 6-40" stroke="#9a4a2a" stroke-width="1.3" fill="none"/>
  <path d="M15-4 L19-56" stroke="#7a4b26" stroke-width="3" stroke-linecap="round"/><circle cx="19.5" cy="-60" r="5" fill="#7cf7ff" stroke="#2bb5c9" stroke-width="1.5"/><circle cx="19.5" cy="-60" r="9" fill="#7cf7ff" opacity=".25"/></g>`;

function rdBuild() {
  const box = $('roadScene'), W = Math.max(320, Math.round(box.clientWidth)), H = Math.round(box.clientHeight) || 220, T = rdTheme();
  const rnd = wmRng(1000 + T.r * 97 + G.pool.length), n = G.pool.length, sky = RD_SKY[T.r];
  const narrow = W < 560, roadY = H - 44, left = 60, right = W - (narrow ? 112 : 150);
  RD.xs = Array.from({ length: n }, (_, i) => left + (n > 1 ? i / (n - 1) : 0) * (right - left));
  RD.W = W; RD.H = H; RD.n = n; RD.roadY = roadY;
  const defs = wmDefs().replace(/id="(\w+)"/g, 'id="rd-$1"').replace(/url\(#(\w+)\)/g, 'url(#rd-$1)');
  let s = `${defs.replace('</defs>', `<linearGradient id="rd-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${sky[0]}"/><stop offset="1" stop-color="${sky[1]}"/></linearGradient></defs>`)}
    <rect width="${W}" height="${H}" fill="url(#rd-sky)"/>`;
  s += T.r === 5 ? `<circle cx="${W * .8}" cy="44" r="24" fill="#ff8a6a" opacity=".9"/><circle cx="${W * .8}" cy="44" r="40" fill="#ff8a6a" opacity=".2"/>` : `<circle cx="${W * .82}" cy="46" r="24" fill="#fff3b0"/><circle cx="${W * .82}" cy="46" r="38" fill="#fff3b0" opacity=".3"/>`;
  for (let i = 0; i < Math.ceil(W / 260); i++) { const cx = rnd() * W, cy = 20 + rnd() * 46, f = T.r === 5 ? '#6b4a5c' : '#fff'; s += `<g opacity="${T.r === 5 ? .7 : .9}" fill="${f}"><ellipse cx="${cx}" cy="${cy}" rx="34" ry="12"/><ellipse cx="${cx + 20}" cy="${cy - 8}" rx="22" ry="12"/><ellipse cx="${cx - 18}" cy="${cy - 4}" rx="18" ry="10"/></g>`; }
  // Far layer: sea on the coast, mountains elsewhere (snowy in the peaks, jagged around the citadel).
  const farY = roadY - 62;
  if (T.r === 3) s += `<rect y="${farY - 14}" width="${W}" height="30" fill="#3fa7d6"/><rect y="${farY - 14}" width="${W}" height="30" fill="url(#rd-wmWave)"/>`;
  else {
    let pts = `0,${farY}`, x = 0;
    while (x < W + 60) { const w = 60 + rnd() * 90, h = (T.r === 2 ? 70 : T.r === 5 ? 60 : 38) + rnd() * (T.r === 2 ? 60 : 40); pts += ` ${x + w / 2},${farY - h} ${x + w},${farY}`;
      if (T.r === 2 && h > 95) s += ''; x += w * .8; }
    s += `<polygon points="${pts} ${W},${farY + 20} 0,${farY + 20}" fill="${RD_FAR[T.r]}" stroke="#0002" stroke-width="2" stroke-linejoin="round"/>`;
    if (T.r === 2) { x = 0; const r2 = wmRng(7); while (x < W) { const w = 90 + r2() * 80, h = 60 + r2() * 50; s += `<path d="M${x},${farY + 10} L${x + w / 2},${farY - h} L${x + w},${farY + 10}Z" fill="#9aa1b4" stroke="#6b7282" stroke-width="2"/><path d="M${x + w * .38},${farY - h * .72} L${x + w / 2},${farY - h} L${x + w * .62},${farY - h * .72} L${x + w * .55},${farY - h * .66} L${x + w / 2},${farY - h * .76} L${x + w * .45},${farY - h * .66}Z" fill="#f6f8ff"/>`; x += w * .9 + r2() * 60; } }
  }
  // Hills, a back row of trees, then the grass and the road.
  let hill = `M0,${farY + 18}`; for (let x2 = 0; x2 <= W + 80; x2 += 80) hill += ` Q${x2 + 40},${farY + 4 - rnd() * 16} ${x2 + 80},${farY + 18}`;
  s += `<path d="${hill} V${H} H0Z" fill="${RD_HILL[T.r]}"/>`;
  const kinds = [['tR', 'tR2'], ['tP', 'tR'], ['tP', 'tP'], ['tPalm', 'tR2'], ['tR', 'tDead'], ['tDead', 'tDead']][T.r];
  for (let x2 = 6; x2 < W; x2 += 16 + rnd() * 26) s += `<use href="#rd-${kinds[rnd() < .6 ? 0 : 1]}" transform="translate(${x2.toFixed(0)},${(farY + 24 + rnd() * 8).toFixed(0)}) scale(${(.55 + rnd() * .3).toFixed(2)})"/>`;
  s += `<rect y="${farY + 26}" width="${W}" height="${H}" fill="${T.r === 5 ? '#5b5040' : '#6cbf4a'}"/><rect y="${farY + 26}" width="${W}" height="${H}" fill="url(#rd-wmGrass)"/>`;
  const road = `M-20,${roadY + 4} C${W * .25},${roadY - 6} ${W * .5},${roadY + 12} ${W * .75},${roadY - 2} S${W + 20},${roadY + 4} ${W + 20},${roadY + 4}`;
  s += `<path d="${road}" fill="none" stroke="#a97c42" stroke-width="40"/><path d="${road}" fill="none" stroke="#e8c784" stroke-width="32"/><path id="rdWalked" d="${road}" fill="none" stroke="#f6dfa8" stroke-width="10" stroke-linecap="round" stroke-dasharray="0 ${W * 2}"/><path d="${road}" fill="none" stroke="#c9a061" stroke-width="2" stroke-dasharray="3 14" opacity=".7"/>`;
  const dx = W - (narrow ? 52 : 70), k = narrow ? .7 : 1;
  s += `<g transform="translate(${dx},${roadY + 8}) scale(${k}) translate(${-dx},${-(roadY + 8)})">${rdDest(T, dx, roadY + 8)}</g>`;
  // One flag per question (or every few questions on long rounds).
  const step = Math.max(1, Math.ceil(n / Math.max(2, Math.floor((right - left) / (narrow ? 22 : 30)))));
  s += RD.xs.map((x2, i) => i % step && i !== n - 1 ? '' : `<g class="rdflag" data-i="${i}" transform="translate(${x2.toFixed(1)},${roadY - 15})"><path d="M0 0V-30" stroke="#5b3a1e" stroke-width="2.5"/><path d="M1-30 H17 L13-24.5 17-19 H1Z" class="rdf"/><text x="8" y="-21.5" text-anchor="middle" class="rdm"></text></g>`).join('');
  s += `<g id="rdHero" style="transform:translate(${RD.xs[0] - 30}px,${roadY + 8}px)">${RD_HERO}</g>`;
  // A few bushes in front for depth.
  for (let x2 = rnd() * 60; x2 < W; x2 += 120 + rnd() * 160) s += `<g fill="${T.r === 5 ? '#3c3328' : '#3f9a36'}"><circle cx="${x2}" cy="${H + 4}" r="16"/><circle cx="${x2 + 16}" cy="${H}" r="13"/><circle cx="${x2 - 14}" cy="${H + 2}" r="11"/></g>`;
  $('roadSvg').setAttribute('viewBox', `0 0 ${W} ${H}`);
  $('roadSvg').innerHTML = s;
  $('vGame').dataset.region = T.r;
  RD.key = G.key;
}
// Updates flags, the walked part of the road, the traveler and the speech bubble. res: 'ok' or 'bad' right after an answer.
function drawRoad(res) {
  if (!G.key) G.key = Date.now() + '-' + Math.random();
  const box = $('roadScene');
  if (RD.key !== G.key || Math.abs(Math.round(box.clientWidth) - RD.W) > 4) rdBuild();
  const hide = G.exam;
  for (const f of $('roadSvg').querySelectorAll('.rdflag')) {
    const i = +f.dataset.i, r = G.results[i];
    const st = i < G.results.length ? (hide ? 'done' : r && r.ok ? 'ok' : 'bad') : i === G.cur ? 'cur' : 'todo';
    f.setAttribute('class', 'rdflag ' + st);
    f.querySelector('.rdm').textContent = st === 'ok' ? '✓' : st === 'bad' ? '✗' : '';
  }
  const x = RD.xs[Math.min(G.cur, RD.n - 1)] - 30, hero = $('rdHero');
  hero.style.transform = `translate(${x}px,${RD.roadY + 8}px)`;
  hero.setAttribute('class', res === 'ok' && !hide ? 'hop' : res === 'bad' && !hide ? 'oops' : 'walk');
  const walked = $('rdWalked'); if (walked) { const len = walked.getTotalLength ? walked.getTotalLength() : RD.W; walked.setAttribute('stroke-dasharray', `${(x + 30) / RD.W * len} ${len * 2}`); }
  const bub = $('roadSay'); bub.style.left = Math.max(70, Math.min(RD.W - 90, x)) + 'px';
}
let rdResize = 0;
window.addEventListener('resize', () => { clearTimeout(rdResize); rdResize = setTimeout(() => { if (!$('vGame').hidden && G.pool) { RD.key = ''; drawRoad(); } }, 150); });
$('roadSay').appendChild($('say'));
