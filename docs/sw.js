const scope = self.registration.scope;
const cachePrefix = 'gta-vi-guide:' + scope + ':shell-';
const cacheName = cachePrefix + 'v4';
const files = [
  './', './index.html', './desk.js','./companion.js','./reference-data.js','./desk.css','./guide.css', './kit.js', './saves.js', './explorer.js', './finds.js', './style.css', './home.css', './fieldguide.css', './map.css',
  './secret-browser.css', './catalog.js', './app.js', './secrets.js', './secret-browser.js',
  './fieldguide.js', './story-data.js', './map.js', './map-pins.js', './app.webmanifest',
  './data/secrets.json', './vendor/leaflet/leaflet.js', './vendor/leaflet/leaflet.css',
  './art/maps/leonida.webp', './art/maps/atlas.webp', './art/maps/vice.webp',
  './art/icon-192.png', './art/icon-512.png', './art/hero.webp'
];
const urls = new Set(files.map(file => new URL(file, scope).href));
self.addEventListener('install', event => {
  event.waitUntil(caches.open(cacheName).then(cache => cache.addAll([...urls])));
});
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    for (const name of await caches.keys()) {
      if (name.startsWith(cachePrefix) && name !== cacheName) await caches.delete(name);
    }
    await self.clients.claim();
  })());
});
self.addEventListener('fetch', event => {
  const request = event.request;
  const key = new URL(request.url);
  key.hash = '';
  if (request.mode === 'navigate') key.search = '';
  if (request.method !== 'GET' || !urls.has(key.href)) return;
  event.respondWith((async () => {
    const cache = await caches.open(cacheName);
    try {
      const response = await fetch(request);
      if (response.ok && !response.redirected) await cache.put(key.href, response.clone());
      if (!response.ok) return await cache.match(key.href) || response;
      return response;
    } catch {
      return await cache.match(key.href) || Response.error();
    }
  })());
});
