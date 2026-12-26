
const CACHE_NAME = "fanzone-v4";

const FILES = [
  "/offline.html",
  "/icons/icon-192.png",
  "/icons/icon-512.png",
];

// Save files when the Service Worker is installed.
self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(FILES))
  );
  self.skipWaiting();
});

// Activate the new Service Worker.
self.addEventListener("activate", (event) => {
  event.waitUntil(self.clients.claim());
});

// Load cached files or show the offline page.
self.addEventListener("fetch", (event) => {
  const request = event.request;

  if (request.method !== "GET") return;

  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request).catch(() => caches.match("/offline.html"))
    );
    return;
  }

  const url = new URL(request.url);

  if (
    url.origin === self.location.origin &&
    FILES.includes(url.pathname)
  ) {
    event.respondWith(
      caches.match(request).then((cached) => cached || fetch(request))
    );
  }
});
