// Prosty tryb offline: najpierw cache, w tle odświeżanie.
const CACHE = 'readme-md-1797720276716';
const FILES = ["assets/a5.css","assets/app.js","assets/favicon.svg","assets/fonts/dm-sans-latin-400-normal.woff2","assets/fonts/dm-sans-latin-500-normal.woff2","assets/fonts/dm-sans-latin-700-normal.woff2","assets/fonts/dm-sans-latin-ext-400-normal.woff2","assets/fonts/dm-sans-latin-ext-500-normal.woff2","assets/fonts/dm-sans-latin-ext-700-normal.woff2","assets/fonts/fraunces-latin-ext-wght-normal.woff2","assets/fonts/fraunces-latin-wght-normal.woff2","assets/fonts/jetbrains-mono-latin-500-normal.woff2","assets/fonts/jetbrains-mono-latin-800-normal.woff2","assets/fonts/jetbrains-mono-latin-ext-500-normal.woff2","assets/fonts/jetbrains-mono-latin-ext-800-normal.woff2","assets/fonts.css","assets/icon-192.png","assets/icon-512.png","assets/style.css","img/chilaquiles.jpg","img/dakgalbi.jpg","img/dubu-jorim.jpg","img/fasolka-z-tofu-i-chili.jpg","img/makaron-dan-dan.jpg","img/ramen-z-tofu-i-wakame.jpg","img/salatka-z-wakame.jpg","img/tteokbokki.jpg","img/wontony-w-oleju-chili.jpg","img/zupa-miso.jpg","img/zupa-z-wodorostow.jpg","./","manifest.webmanifest","przepis/chilaquiles/","przepis/dakgalbi/","przepis/dubu-jorim/","przepis/fasolka-z-tofu-i-chili/","przepis/makaron-dan-dan/","przepis/ramen-z-tofu-i-wakame/","przepis/salatka-z-wakame/","przepis/tteokbokki/","przepis/wontony-w-oleju-chili/","przepis/zupa-miso/","przepis/zupa-z-wodorostow/"];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
// Najpierw sieć (zawsze świeża wersja), a bez internetu zapisana kopia.
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(fetch(e.request).then(res => { const copy = res.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); return res; })
    .catch(() => caches.match(e.request, { ignoreSearch: true })));
});
