/* LogiAcademy service worker (single-file build) */
const VERSION = '2026-12-09-Mjc2NTI4';
const CACHE = 'logiacademy-' + VERSION;
const CORE = ["./","index.html","studio.html","offline.html","manifest.json","favicon.svg","favicon-32.png","apple-touch-icon.png","icon-192.png","icon-512.png","icon-maskable-192.png","icon-maskable-512.png"];
self.addEventListener('install', (e) => { e.waitUntil((async () => { const c = await caches.open(CACHE); await c.addAll(CORE); if (!self.registration.active) self.skipWaiting(); })()); });
self.addEventListener('activate', (e) => { e.waitUntil((async () => { const keys = await caches.keys(); await Promise.all(keys.filter((k) => k.startsWith('logiacademy-') && k !== CACHE).map((k) => caches.delete(k))); await self.clients.claim(); (await self.clients.matchAll({ includeUncontrolled: true })).forEach((c) => c.postMessage({ type: 'precached', version: VERSION })); })()); });
self.addEventListener('message', (e) => { if (e.data && e.data.type === 'skipWaiting') self.skipWaiting(); });
self.addEventListener('fetch', (e) => {
  const req = e.request; if (req.method !== 'GET') return;
  const url = new URL(req.url); if (url.origin !== self.location.origin) return;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    if (req.mode === 'navigate') {
      try { const res = await Promise.race([fetch(req), new Promise((_, r) => setTimeout(() => r(new Error('timeout')), 4000))]); if (res && res.ok) cache.put(req, res.clone()); return res; }
      catch (err) { return (await cache.match(req, { ignoreSearch: true })) || (await cache.match(url.pathname.endsWith('studio.html') ? 'studio.html' : 'index.html')) || (await cache.match('offline.html')); }
    }
    const hit = await cache.match(req, { ignoreSearch: true }); if (hit) return hit;
    try { const res = await fetch(req); if (res && res.ok) cache.put(req, res.clone()); return res; } catch (err) { return new Response('', { status: 504 }); }
  })());
});
