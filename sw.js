const CACHE_NAME = 'tedtris-v4'; // Versioned cache name
const urlsToCache = [
  '.',
  'index.html',
  'index.css',
  'index.tsx',
  'App.tsx',
  'constants.ts',
  'types.ts',
  'utils.ts',
  'favicon.svg',
  'icon.svg',
  'manifest.json',
  // External assets
  'https://cdn.tailwindcss.com',
  'https://fonts.googleapis.com/css2?family=Bungee&family=Poppins:wght@400;700&display=swap',
  'https://aistudiocdn.com/react@19.2.0',
  'https://aistudiocdn.com/react-dom@19.2.0/client',
  'https://aistudiocdn.com/react@19.2.0/jsx-runtime'
];

self.addEventListener('install', event => {
  self.skipWaiting();
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => {
        console.log('ServiceWorker: Caching app shell and dependencies');
        return cache.addAll(urlsToCache);
      })
  );
});

self.addEventListener('fetch', event => {
  event.respondWith(
    caches.match(event.request)
      .then(response => {
        if (response) {
          return response; // Return from cache
        }
        return fetch(event.request).then(
          response => {
            // If it's a valid response from the network, cache it for future offline use.
            // This handles assets not pre-cached, like font files from fonts.gstatic.com.
            if (response && (response.ok || response.type === 'opaque')) {
              const responseToCache = response.clone();
              caches.open(CACHE_NAME)
                .then(cache => {
                  cache.put(event.request, responseToCache);
                });
            }
            return response;
          }
        ).catch(() => {
            // Network request failed, and it's not in cache.
            // The browser will handle the error.
        });
      })
  );
});

self.addEventListener('activate', event => {
  const cacheWhitelist = [CACHE_NAME];
  event.waitUntil(
    caches.keys().then(cacheNames => {
      return Promise.all(
        cacheNames.map(cacheName => {
          if (cacheWhitelist.indexOf(cacheName) === -1) {
            console.log('ServiceWorker: Deleting old cache:', cacheName);
            return caches.delete(cacheName);
          }
        })
      );
    })
  );
});