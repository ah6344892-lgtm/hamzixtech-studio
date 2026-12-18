// HamzixTech Studio service worker — versioned cache so updates
// never get stuck on an old version. Bump VERSION on each release.
const VERSION = "v11-0-security-fix";
const STATIC_CACHE = `ht-static-${VERSION}`;
const PAGE_CACHE = `ht-pages-${VERSION}`;
const CORE = ["/", "/offline.html", "/favicon.svg", "/icons/icon-192.png", "/icons/icon-512.png"];
// Non-hashed assets whose URL never changes when the file does:
// stale-while-revalidate so a replaced worker/logo/manifest is
// picked up on the next visit instead of being cache-first forever.
const REFRESH_PATHS = new Set([
  "/gif.worker.js",
  "/pdf.worker.min.mjs",
  "/favicon.svg",
  "/logo.svg",
  "/og-image.png",
  "/manifest.webmanifest",
  "/offline.html",
  "/search-index.json",
]);

// Only cache complete successful responses: an error page or a
// partial (206) response must never poison the cache.
function cachePut(cacheName, request, response) {
  if (!response || response.status !== 200) return Promise.resolve();
  const copy = response.clone();
  return caches.open(cacheName).then((cache) => cache.put(request, copy)).catch(() => {});
}

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(STATIC_CACHE)
      // Cache CORE items individually so one missing file cannot
      // fail the whole install (cache.add rejects on non-2xx).
      .then((cache) => Promise.allSettled(CORE.map((url) => cache.add(url))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(keys.filter((k) => k !== STATIC_CACHE && k !== PAGE_CACHE).map((k) => caches.delete(k)))
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return; // CDNs/APIs: network only

  // Page navigations: network-first, cache fallback, offline page last.
  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request)
        .then((response) => {
          event.waitUntil(cachePut(PAGE_CACHE, request, response));
          return response;
        })
        .catch(async () => {
          const cached = await caches.match(request);
          return cached || caches.match("/offline.html");
        })
    );
    return;
  }

  const isHashed = url.pathname.startsWith("/_next/static/");
  const isStatic =
    isHashed ||
    url.pathname.startsWith("/icons/") ||
    /\.(?:css|js|mjs|json|png|jpg|jpeg|webp|svg|ico|woff2?|webmanifest)$/.test(url.pathname);
  if (!isStatic) return;

  if (isHashed && !REFRESH_PATHS.has(url.pathname)) {
    // Content-hashed build assets are immutable: cache-first.
    event.respondWith(
      caches.match(request).then(
        (cached) =>
          cached ||
          fetch(request).then((response) => {
            event.waitUntil(cachePut(STATIC_CACHE, request, response));
            return response;
          })
      )
    );
    return;
  }

  // Everything else (non-hashed workers, icons, images, manifest,
  // search index): stale-while-revalidate — instant from cache,
  // refreshed in the background, still available offline.
  event.respondWith(
    caches.match(request).then((cached) => {
      const network = fetch(request)
        .then((response) => {
          event.waitUntil(cachePut(STATIC_CACHE, request, response));
          return response;
        })
        .catch(() => cached);
      return cached || network;
    })
  );
});
