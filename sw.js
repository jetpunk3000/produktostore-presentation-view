/* Optional iPhone/Safari offline support when served over HTTPS. */
const CACHE = 'produktostore-presentation-v10';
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
  const path = new URL(ENTRY).pathname;
  if (url.pathname !== path && url.pathname !== path.replace(/\.html$/, '')) return;
  event.respondWith(caches.open(CACHE).then(async cache => {
    try {
      const response = await fetch(event.request, {cache: 'no-cache'});
      if (response.ok) {
        await cache.put(ENTRY, response.clone());
        return response;
      }
      return (await cache.match(ENTRY)) || response;
    } catch (error) {
      const saved = await cache.match(ENTRY);
      if (saved) return saved;
      throw error;
    }
  }));
});
