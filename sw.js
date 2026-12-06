/* Carnet de muscu: keeps every file of the app on the phone so it opens without network.
   Bump CACHE whenever a file changes, the phone then picks up the new version on its next launch with network. */
const CACHE = 'muscu-1.0';
const FILES = [
  './',
  'index.html',
  'manifest.webmanifest',
  'apple-touch-icon.png',
  'icon-192.png',
  'icon-512.png',
  'barlow-condensed-600.woff2',
  'barlow-condensed-700.woff2',
  'militaire-hammer.jpg',
  'militaire-hammer-t.jpg'
];

self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(CACHE)
      .then(c => c.addAll(FILES.map(f => new Request(f, {cache: 'reload'}))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k.startsWith('muscu-') && k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET' || new URL(r.url).origin !== self.location.origin) return;
  e.respondWith(
    caches.match(r, {ignoreSearch: true}).then(hit => hit || fetch(r).then(res => {
      if (res.ok && res.type === 'basic') {
        const copy = res.clone();
        caches.open(CACHE).then(c => c.put(r, copy));
      }
      return res;
    }).catch(() => (r.mode === 'navigate' ? caches.match('index.html') : Response.error())))
  );
});
