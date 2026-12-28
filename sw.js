'use strict';

const CACHE = 'dodle-v1.4.0';
const SHELL = [
  './', 'index.html', 'css/styles.css', 'css/noe-pixel.css',
  'script/theme-init.js', 'script/words.js', 'script/language-menu.js', 'script/translations.js',
  'script/script.js', 'script/noe-initial-model.js', 'script/me.js', 'script/noe-pixel.js',
  'font/munson/Munson-MVymB.woff2', 'favicon.svg', 'site.webmanifest'
];

self.addEventListener('install', event => {
  // Missing optional files must not abort installation.
  event.waitUntil(
    caches.open(CACHE)
      .then(cache => Promise.allSettled(SHELL.map(url => cache.add(url))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(key => key !== CACHE).map(key => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

// Network first so deployments show up immediately; the cache only serves offline visits.
self.addEventListener('fetch', event => {
  const { request } = event;
  if (request.method !== 'GET' || new URL(request.url).origin !== self.location.origin) return;

  event.respondWith(
    fetch(request)
      .then(response => {
        if (response.ok) {
          const copy = response.clone();
          caches.open(CACHE).then(cache => cache.put(request, copy));
        }
        return response;
      })
      .catch(() => caches.match(request).then(cached => cached || (request.mode === 'navigate' ? caches.match('index.html') : Response.error())))
  );
});
