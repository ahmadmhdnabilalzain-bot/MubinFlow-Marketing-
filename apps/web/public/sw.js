// Offline shell and static assets only. Pages, API answers and anything
// personal are never stored: they always come from the network.
const CACHE = "mf-shell-v1";
const BASE = self.registration.scope; // ends with "/"
const OFFLINE = BASE + "offline.html";

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE)
    .then((c) => c.addAll([OFFLINE, BASE + "icons/icon-192.png"]))
    .then(() => self.skipWaiting()));
});

self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks
    .filter((k) => k !== CACHE).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});

const STATIC = new URL(BASE).pathname + "_next/static/";
const isStatic = (u) => u.pathname.startsWith(STATIC);

self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  if (req.mode === "navigate") {
    e.respondWith(fetch(req).catch(() => caches.match(OFFLINE)));
    return;
  }
  if (isStatic(url)) {
    e.respondWith(caches.open(CACHE).then((c) => c.match(req).then((hit) =>
      hit || fetch(req).then((r) => {
        if (r.ok) c.put(req, r.clone());
        return r;
      }))));
  }
});
