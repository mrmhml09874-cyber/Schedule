const CACHE_NAME = 'study-master-v5-1';
const ASSETS = [
  './', './index.html', './styles.css', './script.js', './manifest.json', './icon-192.png'
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS)));
  self.skipWaiting();
});

self.addEventListener('fetch', (e) => e.respondWith(caches.match(e.request).then((r) => r || fetch(e.request))));
