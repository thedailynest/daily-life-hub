
const CACHE_NAME = 'dailynest-shell-v4';

const APP_SHELL = [
  './',
  './index.html',
  './styles.css',
  './app.js',
  './manifest.webmanifest',
  './news.json'
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(APP_SHELL))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(
        keys.filter(key => key !== CACHE_NAME)
          .map(key => caches.delete(key))
      ))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', event => {
  const request = event.request;

  if (
    request.method !== 'GET' ||
    new URL(request.url).origin !== self.location.origin
  ) return;

  event.respondWith((async () => {
    const cache = await caches.open(CACHE_NAME);
    const isNews = new URL(request.url).pathname.endsWith('/news.json');

    if (isNews) {
      try {
        const response = await fetch(request, { cache: 'no-store' });

        if (response.ok) {
          try {
            await cache.put(request, response.clone());
          } catch (error) {
            console.warn('News cache skipped:', error);
          }
        }

        return response;
      } catch (error) {
        return await cache.match(request) ||
          new Response('[]', {
            headers: { 'Content-Type': 'application/json' }
          });
      }
    }

    const cached = await cache.match(request);
    if (cached) return cached;

    try {
      const response = await fetch(request);

      if (response.ok) {
        try {
          await cache.put(request, response.clone());
        } catch (error) {
          console.warn('Cache skipped:', error);
        }
      }

      return response;
    } catch (error) {
      return await cache.match('./index.html') ||
        new Response('Offline', { status: 503 });
    }
  })());
});
