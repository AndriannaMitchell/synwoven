// © 2026 Andrianna Mitchell. All rights reserved. Part of Synwoven; see LICENSE.
// Isolated code runner for Code Builder. runner.html loads this file inside a sandboxed iframe with an opaque ("null")
// origin, so code started here cannot read the app's storage, cookies or pages, and runner.html's own policy blocks
// every network request except the pinned Python runtime on jsDelivr. It starts workers on request and relays their
// messages to the parent page; it holds no data of its own.
'use strict';
const workers = new Map();
const send = m => parent.postMessage(m, '*');
addEventListener('message', e => {
  if (e.source !== parent) return;
  const m = e.data;
  if (!m || typeof m !== 'object' || !Number.isInteger(m.wid)) return;
  if (m.op === 'spawn') {
    if (typeof m.src !== 'string' || m.src.length > 300000 || workers.has(m.wid)) return;
    let w, url;
    try { url = URL.createObjectURL(new Blob([m.src], { type: 'text/javascript' })); w = new Worker(url); }
    catch (err) { send({ wid: m.wid, error: { message: 'This browser blocked the code runner.', lineno: 0 } }); return; }
    setTimeout(() => URL.revokeObjectURL(url), 10000);
    workers.set(m.wid, w);
    w.onmessage = ev => send({ wid: m.wid, data: ev.data });
    w.onmessageerror = () => send({ wid: m.wid, error: { message: 'The code runner sent an unreadable result.', lineno: 0 } });
    w.onerror = ev => { ev.preventDefault(); send({ wid: m.wid, error: { message: String(ev.message || ''), lineno: ev.lineno | 0 } }); };
  } else if (m.op === 'post') {
    const w = workers.get(m.wid); if (w) w.postMessage(m.data);
  } else if (m.op === 'kill') {
    const w = workers.get(m.wid); if (w) { w.terminate(); workers.delete(m.wid); }
  }
});
send({ ready: true });
