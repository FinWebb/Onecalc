const CACHE = 'onecalc-v2';
const PRECACHE = [
  '/Onecalc.html', '/manifest.json', '/icon.svg', '/icon-maskable.svg',
  '/assets/react.production.min.js', '/assets/react-dom.production.min.js',
  '/assets/babel.min.js', '/assets/tailwind.js',
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(PRECACHE)));
  self.skipWaiting();
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', e => {
  // Let price API calls go straight to the network — never cache live data
  const url = e.request.url;
  if (url.includes('yahoo.com') || url.includes('corsproxy.io') || url.includes('allorigins.win')) return;

  e.respondWith(
    caches.match(e.request).then(cached => {
      const fresh = fetch(e.request).then(res => {
        if (res && res.ok) {
          const clone = res.clone();
          caches.open(CACHE).then(c => c.put(e.request, clone));
        }
        return res;
      }).catch(() => cached);
      // Return cached version immediately if available, update in background
      return cached || fresh;
    })
  );
});
