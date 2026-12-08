// © 2026 Andrianna Mitchell. All rights reserved. Part of Synwoven; see LICENSE.
// Entry point: offline support and first render. Every other file is loaded before this one (see index.html).
// offline + installable when hosted on the web
if('serviceWorker' in navigator&&(location.protocol==='https:'||location.hostname==='localhost')){try{navigator.serviceWorker.register('sw.js').catch(()=>{})}catch(e){}}
renderCats();
// Recovery: drop every offline cache and service worker, then reload. Saved progress (local storage) is not touched.
const rc=$('bResetCache');if(rc)rc.onclick=async()=>{try{if('serviceWorker' in navigator){const regs=await navigator.serviceWorker.getRegistrations();for(const r of regs){if(r.active)r.active.postMessage('reset');await r.unregister()}}
  if(window.caches){for(const k of await caches.keys())await caches.delete(k)}}catch(e){}location.reload()};
