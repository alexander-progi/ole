const CACHE = 'ole-v3';
const DATEIEN = ['./', './index.html', './kalender.html', './manifest.webmanifest', './icon-180.png', './icon-192.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(DATEIEN))); self.skipWaiting(); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n !== CACHE).map(n => caches.delete(n)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(
    fetch(e.request).then(r => {
      const u = new URL(e.request.url);
      if (r.ok && !u.pathname.endsWith('version.json')) {
        const schluessel = e.request.mode === 'navigate' ? u.pathname : e.request;
        const kopie = r.clone(); caches.open(CACHE).then(c => c.put(schluessel, kopie));
      }
      return r;
    }).catch(() => caches.match(e.request, {ignoreSearch: true}).then(r => r || caches.match(new URL(e.request.url).pathname)).then(r => r || caches.match('./index.html')))
  );
});
