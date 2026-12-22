// eSewa app service worker — full offline support.
// First visit (online) caches every app file on the phone.
// After that the installed app opens and works with no internet.
const CACHE_NAME = 'esewa-offline-v24';

const APP_FILES = [
  './',
  './index.html',
  './app.html',
  './manifest.json',
  './jsqr.min.js',
  './icons-src.webp',
  './icons/app-48.png',
  './icons/app-72.png',
  './icons/app-96.png',
  './icons/app-144.png',
  './icons/app-192.png',
  './icons/app-512.png',
  './icons/app-maskable-512.png',
  './icons/load.webp',
  './icons/send.webp',
  './icons/bank.webp',
  './icons/remit.webp',
  './icons/topup.webp',
  './icons/electricity.webp',
  './icons/khanepani.webp',
  './icons/internet.webp',
  './icons/govt.webp',
  './icons/datavoice.webp',
  './icons/education.webp',
  './icons/airlines.webp',
  './icons/intl.webp',
  './icons/hotels.webp',
  './icons/bus.webp',
  './icons/movies.webp',
  './icons/ntag.webp',
  './icons/events.webp',
  './icons/home.webp',
  './icons/statement.webp',
  './icons/support.webp',
  './icons/more.webp',
  './icons/qr.webp',
  './icons/avatar.mp4',
  './icons/avatar.webm',
  './icons/avatar.webp',
  './icons/splash.jpg',
  './icons/check.webm',
  './icons/check.mp4',
  './icons/stmt-esewa.webp'
];

self.addEventListener('install', (event) => {
  self.skipWaiting();
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(APP_FILES))
      .catch(() => {
        // One missing file shouldn't block install: add what we can.
        return caches.open(CACHE_NAME).then((cache) =>
          Promise.allSettled(APP_FILES.map((f) => cache.add(f)))
        );
      })
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((names) => Promise.all(
        names.filter((n) => n !== CACHE_NAME).map((n) => caches.delete(n))
      ))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  // Page navigations: network first, fall back to the cached page.
  // This keeps login -> app working online AND offline.
  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req)
        .then((res) => {
          const copy = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(req, copy));
          return res;
        })
        .catch(() => caches.match(req).then((hit) =>
          hit || caches.match('./index.html')
        ))
    );
    return;
  }

  // Everything else (icons, jsqr, images): cache first, then network.
  event.respondWith(
    caches.match(req).then((hit) => {
      if (hit) return hit;
      return fetch(req).then((res) => {
        if (res.ok) {
          const copy = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(req, copy));
        }
        return res;
      });
    })
  );
});
