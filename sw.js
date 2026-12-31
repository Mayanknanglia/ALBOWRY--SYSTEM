// Al Bowry Enterprise Suite — Service Worker
const CACHE_NAME = 'albowry-suite-v6';

self.addEventListener('install', function(event) {
  event.waitUntil(
    caches.open(CACHE_NAME).then(function(cache) {
      return cache.addAll([
        './',
        './index.html',
        './manifest.json',
        './assets/abc-mark.png',
        './assets/abc-full-logo.png',
        './icons/icon-192.png',
        './icons/icon-512.png',
        './icons/apple-touch-icon.png'
      ]);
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

  // Always go to network for Firebase / auth
  var url = event.request.url;
  if (url.includes('firebase') || url.includes('googleapis') ||
      url.includes('firestore') || url.includes('identitytoolkit') ||
      url.includes('securetoken')) return;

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
