/* Kids Learning Park service worker (web version only).
   Core shell (HTML/JS/manifest/icon) is precached so the app opens
   offline; bundled narration mp3s are cached on first use (there are
   ~1600, far too many to precache). Cross-origin requests (GDL,
   Wikipedia, online TTS) always go to the network.
   Bump CACHE when the shell changes; web-build.sh stamps it. */
var CACHE = "ktv-web-2f923c8b59d1";
var CORE = ["./", "index.html", "art.js", "phonics.js", "narration.js",
  "maths.js", "thinking.js", "books.js", "why.js", "adventure.js",
  "home.js", "mybooks.js", "epub-web.js", "manifest.webmanifest", "icon.svg"];
self.addEventListener("install", function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) {
    return c.addAll(CORE);
  }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener("activate", function (e) {
  /* Only Cache Storage is pruned. My Books live in IndexedDB and
     are never touched by service-worker updates. */
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k !== CACHE; })
      .map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener("fetch", function (e) {
  var url = new URL(e.request.url);
  if (e.request.method !== "GET" || url.origin !== self.location.origin) return;
  var isAudio = /\.mp3$/i.test(url.pathname);
  e.respondWith(caches.open(CACHE).then(function (cache) {
    return cache.match(e.request, { ignoreSearch: true }).then(function (hit) {
      var net = fetch(e.request).then(function (res) {
        if (res && res.ok) cache.put(e.request, res.clone());
        return res;
      }).catch(function () { return hit; });
      /* Audio: cache-first (immutable clips). Shell: stale-while-
         revalidate so updates land on the next visit. */
      return isAudio && hit ? hit : (hit || net);
    });
  }));
});
