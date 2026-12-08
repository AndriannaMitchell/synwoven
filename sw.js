// © 2026 Andrianna Mitchell. All rights reserved. Part of Synwoven; see LICENSE.
// Synwoven service worker: caches the app so it works offline.
// Change VERSION whenever you publish an update so players get the new files.
const VERSION = 'sw-v11';
const FILES = ['./', 'index.html', 'theme.css', 'manifest.webmanifest', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/apple-touch-icon.png', 'runner.html', 'runner.js',
  'engine/util.js',
  'engine/srs.js',
  'engine/mastery.js',
  'engine/puzzles.js',
  'engine/progress.js',
  'engine/algorithms.js',
  'engine/circuits.js',
  'engine/world.js',
  'engine/grader.js',
  'data/questions.js',
  'data/vocabulary.js',
  'data/practice.js',
  'data/interview.js',
  'data/labs.js',
  'data/legacy-ids.js',
  'data/sims.js',
  'data/world.js',
  'ui/core.js',
  'services/storage.js',
  'ui/content.js',
  'ui/play.js',
  'ui/study.js',
  'games/sprintPlanner.js',
  'games/transformationLab.js',
  'ui/skillTree.js',
  'games/labsHub.js',
  'games/codeBuilder.js',
  'games/memoryManager.js',
  'games/logicDungeon.js',
  'games/algoViz.js',
  'games/circuitLab.js',
  'games/packetJourney.js',
  'games/boss.js',
  'ui/worldMap.js',
  'ui/roadScene.js',
  'ui/journal.js',
  'services/sync.js',
  'app.js'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
// Network first, so updates show up right away; fall back to the cache when offline.
// Only successful, same-origin, non-redirected responses are cached, and only page loads fall back to index.html.
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  e.respondWith(fetch(req).then(res => {
    if (res.ok && res.type === 'basic' && !res.redirected) { const copy = res.clone(); caches.open(VERSION).then(c => c.put(req, copy)); }
    return res;
  }).catch(() => caches.match(req).then(r => r || (req.mode === 'navigate' ? caches.match('index.html') : Response.error()))));
});
// Recovery: the page can ask the worker to drop every cache (see "Reset offline copy" in the About panel).
self.addEventListener('message', e => {
  if (e.data === 'reset') e.waitUntil(caches.keys().then(keys => Promise.all(keys.map(k => caches.delete(k)))));
});
