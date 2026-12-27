const CACHE = 'ghost-letters-v2';
const ASSETS = [
  './',
  './index.html',
  './style.css',
  './script.js',
  './GhostLetters_Favicon.png',
  './manifest.webmanifest'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE)
      .then((cache) => cache.addAll(ASSETS))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(keys.filter((key) => key !== CACHE).map((key) => caches.delete(key)))
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  // 1) Navigations (cold launch, reload, link tap) → always from cache
  if (event.request.mode === 'navigate') {
    event.respondWith(
      caches.match('./').then((cached) => cached || caches.match('./index.html'))
    );
    return;
  }

  // 2) Everything else → cache-first, fall back to network
  event.respondWith(
    caches.match(event.request).then((cached) => cached || fetch(event.request))
  );
});
