// Vite inyecta solo archivos públicos de esta compilación.
const files = __FILES__;
const cacheName = "vacaciones-shell-__VERSION__";
self.addEventListener("install", event => {
  event.waitUntil((async () => {
    const cache = await caches.open(cacheName);
    const previous = (await caches.keys()).filter(key => key.startsWith("vacaciones-shell-") && key !== cacheName);
    await Promise.all(files.map(async path => {
      // Solo Vite garantiza nombres con hash en assets.
      if (path.startsWith("/assets/")) {
        for (const key of previous) {
          const hit = await caches.match(path, { cacheName: key });
          if (hit) return cache.put(path, hit);
        }
      }
      await cache.add(new Request(path, { cache: "reload" }));
    }));
  })());
});
self.addEventListener("activate", event => {
  event.waitUntil((async () => {
    for (const key of await caches.keys()) {
      if (key.startsWith("vacaciones-shell-") && key !== cacheName) await caches.delete(key);
    }
    await self.clients.claim();
  })());
});
self.addEventListener("fetch", event => {
  const url = new URL(event.request.url);
  if (event.request.method !== "GET" || url.origin !== self.location.origin || !files.includes(url.pathname)) return;
  event.respondWith(caches.match(url.pathname, {cacheName}).then(hit => hit || fetch(event.request)));
});
