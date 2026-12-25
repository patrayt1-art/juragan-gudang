const CACHE = "juragan-gudang-v4";
const ASSETS = [
  "./",
  "./index.html",
  "./manifest.json",
  "./icon.svg",
  "./css/base.css",
  "./css/komponen.css",
  "./css/qol.css",
  "./js/data.js",
  "./js/save.js",
  "./js/state.js",
  "./js/utils.js",
  "./js/ui.js",
  "./js/fx.js",
  "./js/gacha.js",
  "./js/lelang.js",
  "./js/toko.js",
  "./js/museum.js",
  "./js/misi.js",
  "./js/render.js",
  "./js/actions.js",
  "./js/events.js",
  "./js/main.js",
];

self.addEventListener("install", (e) => {
  e.waitUntil(
    caches.open(CACHE).then((c) => c.addAll(ASSETS)).then(() => self.skipWaiting()),
  );
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))),
      )
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET") return;
  e.respondWith(
    caches.match(e.request).then(
      (hit) =>
        hit ||
        fetch(e.request)
          .then((res) => {
            if (res && res.ok && new URL(e.request.url).origin === location.origin) {
              const cp = res.clone();
              caches.open(CACHE).then((c) => c.put(e.request, cp));
            }
            return res;
          })
          .catch(() => caches.match("./index.html")),
    ),
  );
});
