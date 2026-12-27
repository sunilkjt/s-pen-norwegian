"use strict";
/* S Pen Norwegian — offline app shell (v11 local).
   Registered only on http/https (see app.js guard); file:// never
   touches this. Cache-first for the app shell so lessons, writing
   and games keep working offline after the first online visit.
   Progress itself lives in localStorage, never in this cache. */
const CACHE = "spen-norwegian-v11";
const SHELL = [
  ".",
  "index.html",
  "styles.css",
  "data.js",
  "illustrations.js",
  "content.js",
  "basic.js",
  "games.js",
  "app.js",
  "manifest.webmanifest",
  "icon.svg",
  "splash.svg"
];

self.addEventListener("install", event => {
  event.waitUntil(
    caches.open(CACHE)
      .then(cache => Promise.allSettled(SHELL.map(u => cache.add(u)))) // one missing file must not kill offline
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", event => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return; // never cache other origins
  event.respondWith(
    caches.match(req, { ignoreSearch: true }).then(hit => {
      const network = fetch(req).then(res => {
        if (res && res.ok) {
          const copy = res.clone();
          caches.open(CACHE).then(cache => cache.put(req, copy)).catch(() => {});
        }
        return res;
      }).catch(() => hit);
      // Cache-first for speed/offline, refreshed in the background.
      return hit || network;
    })
  );
});
