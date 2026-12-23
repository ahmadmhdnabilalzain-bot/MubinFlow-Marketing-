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

// Push (LEDGER 4qu): the server sends {title, body, url, tag, lang}.
// A push always shows something (the browser requires it); a link that
// leaves the app's own scope is ignored and the app's start is opened.
const ownUrl = (u) => {
  try {
    const t = new URL(u, self.location.origin);
    return t.origin === self.location.origin
      && t.pathname.startsWith(new URL(BASE).pathname) ? t.href : BASE;
  } catch { return BASE; }
};

self.addEventListener("push", (e) => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch {
    d = { body: e.data ? e.data.text() : "" };
  }
  e.waitUntil(self.registration.showNotification(d.title || "MubinFlow", {
    body: d.body || "", tag: d.tag || undefined,
    icon: BASE + "icons/icon-192.png", lang: d.lang || "en",
    dir: d.lang === "ar" ? "rtl" : "ltr", data: { url: ownUrl(d.url) } }));
});

self.addEventListener("notificationclick", (e) => {
  e.notification.close();
  const url = ownUrl(e.notification.data && e.notification.data.url);
  e.waitUntil(self.clients.matchAll({ type: "window",
    includeUncontrolled: true }).then((all) => {
    const open = all.find((c) => c.url.startsWith(BASE) && "focus" in c);
    return open ? open.navigate(url).then((c) => (c || open).focus())
      : self.clients.openWindow(url);
  }));
});
