/* Optional iPhone/Safari offline support when served over HTTPS. */
const CACHE = 'produktostore-presentation-v3';
const ENTRY = new URL('./presentation.html', self.location.href).href;
self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE)
    .then(cache => cache.add(new Request(ENTRY, {cache: 'reload'})))
    .then(() => self.skipWaiting()));
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys
    .filter(key => key.startsWith('produktostore-presentation-') && key !== CACHE)
    .map(key => caches.delete(key)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', event => {
  const url = new URL(event.request.url);
  if (event.request.method !== 'GET' || url.origin !== self.location.origin) return;
  if (url.pathname !== new URL(ENTRY).pathname) return;
  event.respondWith(caches.open(CACHE).then(async cache => {
    const cached = await cache.match(ENTRY);
    if (cached) return cached;
    const response = await fetch(event.request);
    if (response.ok) await cache.put(ENTRY, response.clone());
    return response;
  }));
});
