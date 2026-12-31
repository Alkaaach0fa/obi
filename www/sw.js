/* OBI 2.1 — service worker: guarda la app en el teléfono para que funcione sin internet. */
const VERSION = 'obi-v0.3.3';
const FILES = ['./', 'index.html', 'manifest.webmanifest', 'css/app.css', 'js/i18n.js', 'js/music.js', 'js/audio.js', 'js/pitchfilter.js', 'js/tuner.js', 'js/theory.js', 'js/share.js', 'js/chordname.js', 'js/app.js', 'manual/es.md', 'manual/en.md', 'img/obisoft.webp',
  'icons/icon-192.png', 'icons/icon-512.png', 'icons/apple-touch-icon.png', 'icons/icon-maskable-512.png'];
self.addEventListener('install', (e) => { e.waitUntil(caches.open(VERSION).then((c) => c.addAll(FILES)).then(() => self.skipWaiting())); });
self.addEventListener('activate', (e) => { e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== VERSION).map((k) => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  e.respondWith(caches.open(VERSION).then(async (cache) => {
    const hit = await cache.match(req, { ignoreSearch: true });
    const net = fetch(req).then((r) => { if (r.ok) cache.put(req, r.clone()); return r; }).catch(() => hit);
    return hit || net;
  }));
});
