// Service worker for the installable Command Center app (hub.html).
// Scope is limited to /hub* so the other dashboard pages are untouched,
// and /api/* (live prices) is never cached.
// Network-first: you get the latest version when online and the cached
// copy when offline. Your data lives in localStorage, so it works offline too.
const CACHE = 'hub-app-v1';
const FILES = ['/hub.html', '/sync.js', '/hub.webmanifest',
  '/icons/hub-180.png', '/icons/hub-192.png', '/icons/hub-512.png', '/icons/hub.svg'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k.startsWith('hub-app-') && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== location.origin || url.pathname.startsWith('/api/')) return;
  e.respondWith(
    fetch(req).then(res => {
      if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
      return res;
    }).catch(() => caches.match(req, { ignoreSearch: true }))
  );
});
