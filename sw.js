const CACHE_NAME = 'dailynest-shell-v8';
const APP_SHELL = ['./', './index.html', './styles.css', './app.js', './manifest.webmanifest', './news.json', './govt.js', './schemes.json', './govt-updates.json'];
self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE_NAME).then(cache => Promise.all(APP_SHELL.map(url => cache.add(url).catch(() => null)))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key !== CACHE_NAME).map(key => caches.delete(key)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET' || new URL(request.url).origin !== self.location.origin) return;
  const isNews = /\/(news|govt-updates|schemes)\.json$/.test(new URL(request.url).pathname);
  if (isNews) {
    event.respondWith(fetch(request, {cache:'no-store'}).then(response => {
      if (response && response.ok) {
        // Clone synchronously before returning the original response to the page.
        const responseForCache = response.clone();
        event.waitUntil(caches.open(CACHE_NAME).then(cache => cache.put(request, responseForCache)));
      }
      return response;
    }).catch(() => caches.match(request)));
    return;
  }
  event.respondWith(caches.match(request).then(cached => cached || fetch(request).then(response => {
    if (response && response.ok) { const copy = response.clone(); caches.open(CACHE_NAME).then(cache => cache.put(request, copy)); }
    return response;
  }).catch(() => caches.match('./index.html'))));
});
