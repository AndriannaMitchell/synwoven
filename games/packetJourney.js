// © 2026 Andrianna Mitchell. All rights reserved. Part of Synwoven; see LICENSE.
// Lab: Packet Journey. Follow packets hop by hop: encapsulation, NAT, TTL, TCP handshakes and packet loss.
// Scenario content is in data/sims.js.
const NJ = { s: 0, f: 0, solved: {}, raf: null };
const njNode = id => NET_NODES.find(n => n.id === id);
const NET_LINKS = [['pc', 'home'], ['home', 'isp'], ['isp', 'core'], ['core', 'dns'], ['core', 'web']];
function njSvg(fr) {
  const route = fr && fr.route ? new Set(fr.route) : new Set();
  const on = (a, b) => fr && fr.route && fr.route.some((x, i) => i && ((fr.route[i - 1] === a && x === b) || (fr.route[i - 1] === b && x === a)));
  return `<svg viewBox="0 0 700 280" class="net" role="img" aria-label="Network diagram">${NET_LINKS.map(([a, b]) => { const A = njNode(a), B = njNode(b); return `<line x1="${A.x}" y1="${A.y}" x2="${B.x}" y2="${B.y}" class="${on(a, b) ? 'on' : ''}"/>`; }).join('')}
    ${NET_NODES.map(n => `<g class="nn${route.has(n.id) ? ' on' : ''}"><rect x="${n.x - 58}" y="${n.y - 26}" width="116" height="52" rx="12"/><text x="${n.x}" y="${n.y - 4}">${esc(n.label)}</text><text class="sub" x="${n.x}" y="${n.y + 14}">${esc(n.sub)}</text></g>`).join('')}
    <g id="njPkt" class="pkt ${fr && fr.kind || ''}" style="display:none"><circle r="11"/><text y="-17" id="njPktL"></text></g><g id="njX" style="display:none"><text class="x">✕</text></g></svg>`;
}
function njAnimate(fr) {
  cancelAnimationFrame(NJ.raf);
  const g = $('njPkt'), x = $('njX'); if (!g || !fr.route) return;
  const pts = fr.route.map(id => { const n = njNode(id); return [n.x, n.y]; });
  $('njPktL').textContent = fr.label || '';
  g.style.display = ''; x.style.display = 'none';
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches, per = 650, total = per * (pts.length - 1), t0 = performance.now();
  const place = t => {
    const k = Math.max(0, Math.min(pts.length - 1 - 1e-9, t / per)), i = Math.floor(k), f = k - i, a = pts[i], b = pts[i + 1] || a;
    g.setAttribute('transform', `translate(${a[0] + (b[0] - a[0]) * f},${a[1] + (b[1] - a[1]) * f - 34})`);
  };
  const end = () => { const p = pts[pts.length - 1]; g.setAttribute('transform', `translate(${p[0]},${p[1] - 34})`); if (fr.drop) { g.style.display = 'none'; x.style.display = ''; x.setAttribute('transform', `translate(${p[0] - 10},${p[1] - 26})`); } };
  if (reduce) return end();
  const step = now => { const t = now - t0; if (t >= total) return end(); place(t); NJ.raf = requestAnimationFrame(step); };
  NJ.raf = requestAnimationFrame(step);
}
function renderNet() {
  cancelAnimationFrame(NJ.raf);
  const S = NET_SCENARIOS[NJ.s], fr = S.frames[NJ.f], last = NJ.f === S.frames.length - 1, qs = S.frames.filter(f => f.q).length;
  $('njSel').innerHTML = NET_SCENARIOS.map((x, i) => `<button type="button" data-i="${i}" aria-pressed="${i === NJ.s}">${esc(x.title)}${mastered[x.id] ? ' ✓' : ''}</button>`).join('');
  const L = fr.layers;
  if (fr.q && !(NJ.qOrder && NJ.qOrder.f === NJ.f && NJ.qOrder.s === NJ.s)) NJ.qOrder = { s: NJ.s, f: NJ.f, o: shuffle(fr.o.map((t, i) => ({ t, i }))) };
  $('njBody').innerHTML = `<p style="margin:0 0 12px">${esc(S.intro)}</p><div class="stage">${njSvg(fr)}</div>
    <div class="njw"><div>
      ${fr.q ? `<p class="lbl">Checkpoint</p><p class="q" style="font-size:20px">${esc(fr.q)}</p><div class="ans" id="njQ">${NJ.qOrder.o.map((o, k) => `<button type="button" data-k="${k}"><span class="k">${k + 1}</span><span>${esc(o.t)}</span></button>`).join('')}</div><div id="njQe"></div>`
        : `<p class="vznote" style="margin-top:0">${esc(fr.note || '')}</p>`}
      <div class="vzctl"><button type="button" class="ghost" id="njBack"${NJ.f ? '' : ' disabled'}>Back</button><button type="button" class="btn" id="njNext"${last || (fr.q && !(NJ.solved[S.id + ':' + NJ.f])) ? ' disabled' : ''}>Next</button>${fr.route ? '<button type="button" class="ghost" id="njReplay">Replay</button>' : ''}<span class="note">Step ${NJ.f + 1} of ${S.frames.length} · ${qs} checkpoint${qs === 1 ? '' : 's'}</span></div>
      <div id="njDone"></div></div>
    <div>${L ? `<p class="lbl">What is inside this packet</p><div class="layers">
      <div class="ly link"><b>Link layer</b><span>${esc(L.link)}</span>
      <div class="ly ip"><b>Network layer (IP)</b><span>${esc(L.ip)}</span>
      <div class="ly tr"><b>Transport layer</b><span>${esc(L.tr)}</span>
      <div class="ly app"><b>Application data</b><span>${esc(L.app)}</span></div></div></div></div></div>
      <p class="note">Each layer wraps the one inside it. Routers read the IP header; only the endpoints read the transport and application layers.</p>` : `<p class="lbl">Layers</p><p class="note">When a packet is on the move, its four nested layers appear here.</p>`}</div></div>`;
  $('njBack').onclick = () => { NJ.f--; renderNet(); };
  const nx = $('njNext'); if (nx) nx.onclick = () => { NJ.f++; renderNet(); };
  const rp = $('njReplay'); if (rp) rp.onclick = () => njAnimate(fr);
  if (fr.route) njAnimate(fr);
  if (fr.q) {
    if (NJ.solved[S.id + ':' + NJ.f]) $('njQe').innerHTML = `<p class="right"><b>Correct.</b> ${esc(fr.e)}</p>`;
    $('njQ').onclick = e => {
      const b = e.target.closest('[data-k]'); if (!b) return;
      const pick = NJ.qOrder.o[+b.dataset.k], ok = pick.i === 0;
      b.classList.add(ok ? 'ok' : 'bad');
      if (ok) { NJ.solved[S.id + ':' + NJ.f] = true; $('njQe').innerHTML = `<p class="right"><b>Correct.</b> ${esc(fr.e)}</p>`; $('njNext').disabled = false; }
      else $('njQe').innerHTML = `<p class="wrong"><b>Not quite.</b> Try again.</p>`;
    };
  }
  if (last) {
    const all = S.frames.every((f, i) => !f.q || NJ.solved[S.id + ':' + i]);
    const first = all && award(S.id, 150);
    $('njDone').innerHTML = `<p class="${all ? 'right' : 'note'}"><b>${all ? 'Journey complete.' : 'End of the journey.'}</b> ${first ? '+150 XP, and Networking progress.' : all ? '' : 'Answer every checkpoint to earn credit.'}</p>${NJ.s < NET_SCENARIOS.length - 1 ? '<button type="button" class="ghost" id="njNextS">Next scenario</button>' : ''}`;
    const n2 = $('njNextS'); if (n2) n2.onclick = () => { NJ.s++; NJ.f = 0; renderNet(); };
  }
}
$('njSel').onclick = e => { const b = e.target.closest('[data-i]'); if (b) { NJ.s = +b.dataset.i; NJ.f = 0; renderNet(); } };
