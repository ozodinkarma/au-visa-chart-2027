// Minimal service worker: offline notice page + cache of static PWA files. Streamlit itself needs the network.
const C = "sc-v1", OFF = "/icons/offline.html";
self.addEventListener("install", e => e.waitUntil(caches.open(C).then(c => c.addAll(["/manifest.webmanifest", "/icons/icon-192.png", OFF])).then(() => self.skipWaiting())));
self.addEventListener("activate", e => e.waitUntil(self.clients.claim()));
self.addEventListener("fetch", e => {
  if (e.request.mode === "navigate") e.respondWith(fetch(e.request).catch(() => caches.match(OFF)));
});
