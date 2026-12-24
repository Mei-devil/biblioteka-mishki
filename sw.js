const CACHE_NAME = 'bear-library-v20';
const ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './styles/main.css',
  './js/storage.js',
  './js/bookParser.js',
  './js/craftSvgs.js',
  './js/bookCovers.js',
  './js/app.js',
  './data/artBooks.js',
  './data/fictionBooks.js',
  './data/fictionBooksExtra.js',
  './data/contemporaryBooks.js',
  './data/contemporaryBooksExtra.js',
  './data/customBooks.js',
  './data/culturalLounge.js',
  './data/crafts.js',
  './data/bearPhrases.js',
  './data/bearTalks.js',
  './data/bundledBooks.js',
  './images/bear-librarian.jpg',
  './images/icon-180.png',
  './images/icon-192.png',
  './images/icon-512.png',
  './images/bear-lounge.jpg',
  './images/bear-resting.jpg',
  './images/library-bg.jpg',
  './images/genre-russian-classic.jpg',
  './images/genre-world-classic.jpg',
  './images/genre-healing.jpg',
  './images/genre-family.jpg',
  './images/genre-detective.jpg',
  './images/genre-adventure.jpg',
  './images/genre-poetry.jpg',
  './images/genre-art.jpg'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS)).catch(() => {})
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  event.respondWith(
    fetch(event.request)
      .then((res) => {
        if (event.request.method === 'GET' && res && res.status === 200) {
          const clone = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone)).catch(() => {});
        }
        return res;
      })
      .catch(() => caches.match(event.request))
  );
});
