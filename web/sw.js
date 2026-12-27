// Vite inyecta solo archivos públicos de esta compilación.
const files = __FILES__;
const optional = __OPTIONAL__;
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
    // Activar únicamente después de completar la copia sin conexión.
    await self.skipWaiting();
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
  if (event.request.method !== "GET" || url.origin !== self.location.origin) return;
  // El HTML referencia módulos con hash que cambian en cada despliegue.
  // Consultar primero la red. Mantener intacta la copia offline de esta versión.
  if (event.request.mode === "navigate" && url.pathname === "/") {
    event.respondWith((async () => {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 6000);
      try {
        const response = await fetch(event.request, { cache: "no-store", signal: controller.signal });
        if (response.status < 500) return response;
        return (await caches.match("/", { cacheName })) || response;
      } catch (error) {
        const saved = await caches.match("/", { cacheName });
        if (saved) return saved;
        throw error;
      } finally {
        clearTimeout(timeout);
      }
    })());
    return;
  }
  // Solo módulos locales con hash. Las teselas y los datos del viaje quedan fuera.
  if (!url.search && optional.includes(url.pathname)) {
    event.respondWith((async () => {
      const hit = await caches.match(event.request, { cacheName });
      if (hit) return hit;
      const response = await fetch(event.request);
      if (response.status === 200 && !response.redirected && /javascript|text\/css/i.test(response.headers.get("Content-Type") || "")) {
        const copy = response.clone();
        event.waitUntil(caches.open(cacheName).then(cache => cache.put(event.request, copy)).catch(() => {}));
      }
      return response;
    })());
    return;
  }
  if (!files.includes(url.pathname)) return;
  event.respondWith(caches.match(url.pathname, {cacheName}).then(hit => hit || fetch(event.request)));
});
