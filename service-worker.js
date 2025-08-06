const CACHE_NAME = 'little-toast-pos-v1';
const urlsToCache = [
  '/', // The root path, which serves index.html
  '/index.html',
  '/manifest.json',
  // External CSS/JS libraries
  'https://cdn.tailwindcss.com',
  'https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap',
  'https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css',
  // You might need to add specific font files if they fail to load offline
  // Inspect your network tab in browser dev tools to find exact URLs for fonts
  // For example:
  // '/icons/icon-192x192.png', // Add your custom icons here
  // '/icons/icon-512x512.png', // Add your custom icons here
];

// Install event: Caches all the necessary assets
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => {
        console.log('Opened cache');
        return cache.addAll(urlsToCache);
      })
      .catch((error) => {
        console.error('Failed to cache during install:', error);
      })
  );
});

// Fetch event: Intercepts network requests and serves from cache if available
self.addEventListener('fetch', (event) => {
  event.respondWith(
    caches.match(event.request)
      .then((response) => {
        // Cache hit - return response
        if (response) {
          return response;
        }
        // No cache hit - fetch from network
        return fetch(event.request).then(
          (response) => {
            // Check if we received a valid response
            if (!response || response.status !== 200 || response.type !== 'basic') {
              return response;
            }

            // IMPORTANT: Clone the response. A response is a stream
            // and can only be consumed once. We must clone it so that
            // we can consume the stream twice: one for the browser and one for the cache.
            const responseToCache = response.clone();

            caches.open(CACHE_NAME)
              .then((cache) => {
                cache.put(event.request, responseToCache);
              });

            return response;
          }
        ).catch((error) => {
          // This catch block handles network errors.
          console.error('Fetch failed; returning offline page or error:', error);
          // You could return a specific offline page here if you had one.
          // For now, it will just fail to load the resource.
          return new Response('<h1>Offline</h1><p>You are offline and this content is not cached.</p>', {
            headers: { 'Content-Type': 'text/html' }
          });
        });
      })
  );
});

// Activate event: Cleans up old caches
self.addEventListener('activate', (event) => {
  const cacheWhitelist = [CACHE_NAME];
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cacheName) => {
          if (cacheWhitelist.indexOf(cacheName) === -1) {
            return caches.delete(cacheName); // Delete old caches
          }
        })
      );
    })
  );
});
