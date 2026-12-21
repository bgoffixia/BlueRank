const CACHE_NAME = "bluerank-admin-shell-v2";
const APP_SHELL = ["/", "/super-admin", "/admin.webmanifest", "/icons/bluerank-admin.svg"];
self.addEventListener("install", event => {
  event.waitUntil(caches.open(CACHE_NAME).then(cache => cache.addAll(APP_SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key !== CACHE_NAME).map(key => caches.delete(key)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", event => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== "GET" || url.origin !== self.location.origin || url.pathname.startsWith("/api/")) return;
  if (url.pathname === "/editor" || url.pathname.startsWith("/editor/")) {
    event.respondWith(fetch(new Request(request, { cache: "no-store" })));
    return;
  }
  if (request.mode === "navigate") {
    event.respondWith(fetch(request).catch(() => caches.match("/super-admin").then(response => response || caches.match("/"))));
  }
});