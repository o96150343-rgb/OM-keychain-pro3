const CACHE = 'mb-v11-cache-4';
const FILES = ['./', './index.html', './manifest.json'];

self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(CACHE).then(c =>
      Promise.all(
        FILES.map(u => c.add(new Request(u, { cache: 'reload' })))
      )
    )
  );
  self.skipWaiting();
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(ks =>
        Promise.all(
          ks.filter(k => k.startsWith('mb-v11-') && k !== CACHE)
            .map(k => caches.delete(k))
        )
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith('http')) return;

  if (e.request.mode === 'navigate') {
    e.respondWith(
      fetch('./index.html', { cache: 'reload' })
        .then(res => {
          if (res && res.ok) {
            const cp = res.clone();
            caches.open(CACHE).then(c => c.put('./index.html', cp));
          }
          return res;
        })
        .catch(() =>
          caches.open(CACHE).then(c => c.match('./index.html', { ignoreSearch: true }))
        )
    );
    return;
  }

  e.respondWith(
    caches.open(CACHE).then(c =>
      c.match(e.request, { ignoreSearch: true }).then(r =>
        r || fetch(e.request).then(res => {
          if (res && res.ok) c.put(e.request, res.clone());
          return res;
        }).catch(() => c.match('./index.html', { ignoreSearch: true }))
      )
    )
  );
});
