// Service worker d'Idées Duo : garde l'app sur le téléphone pour qu'elle marche sans internet.
// Quand tu modifies l'app, change le numéro de VERSION pour que les téléphones prennent la nouvelle version.
const VERSION = "idees-duo-v3";
const FILES = ["./", "./index.html", "./manifest.webmanifest", "./icon-192.png", "./icon-512.png",
               "./icon-maskable-512.png", "./apple-touch-icon.png", "./favicon-32.png"];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener("fetch", e => {
  const req = e.request;
  const url = new URL(req.url);
  // Météo, cartes, Google Maps… : toujours en direct, jamais en cache.
  if (req.method !== "GET" || url.origin !== location.origin) return;

  // La page : d'abord internet (pour avoir la dernière version), sinon la copie gardée.
  if (req.mode === "navigate") {
    e.respondWith(fetch(req)
      .then(r => { const copy = r.clone(); caches.open(VERSION).then(c => c.put("./index.html", copy)); return r; })
      .catch(() => caches.match("./index.html")));
    return;
  }
  // Icônes et manifest : la copie gardée, sinon internet.
  e.respondWith(caches.match(req).then(r => r || fetch(req)));
});
