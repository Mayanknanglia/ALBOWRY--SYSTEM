// Al Bowry Enterprise Suite — Service Worker v8 (FIXED: No auth interference)
const CACHE_NAME = 'albowry-suite-v8';

// Only cache these static assets
const STATIC_ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './assets/abc-mark.png',
  './assets/abc-full-logo.png',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/apple-touch-icon.png'
];

self.addEventListener('install', function(event) {
  event.waitUntil(
    caches.open(CACHE_NAME).then(function(cache) {
      return cache.addAll(STATIC_ASSETS);
    })
  );
  self.skipWaiting();
});

self.addEventListener('activate', function(event) {
  event.waitUntil(
    caches.keys().then(function(names) {
      return Promise.all(
        names.filter(function(name) { return name !== CACHE_NAME; })
             .map(function(name) { return caches.delete(name); })
      );
    })
  );
  self.clients.claim();
});

self.addEventListener('fetch', function(event) {
  if (event.request.method !== 'GET') return;

  var url = event.request.url;
  
  // CRITICAL: NEVER cache or interfere with Firebase/Auth requests
  if (url.includes('firebase') || 
      url.includes('googleapis') ||
      url.includes('firestore') || 
      url.includes('identitytoolkit') ||
      url.includes('securetoken') ||
      url.includes('google') ||
      url.includes('gstatic')) {
    // Let these go through normally - NO caching, NO interference
    return;
  }

  // For app pages: network-first, fallback to cache
  event.respondWith(
    fetch(event.request)
      .then(function(response) {
        if (response && response.ok) {
          var clone = response.clone();
          caches.open(CACHE_NAME).then(function(cache) {
            cache.put(event.request, clone);
          });
        }
        return response;
      })
      .catch(function() {
        return caches.match(event.request).then(function(cached) {
          return cached || caches.match('./index.html');
        });
      })
  );
});
