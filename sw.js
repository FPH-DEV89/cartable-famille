// reseau d'abord (toujours a jour), cache en secours hors ligne
const C = "cartable-v10";
const PRECACHE = [
  "./", "index.html", "app.js", "manifest.json", "icon.svg", "icon-180.png",
  "theme-village.css", "theme-foret.css", "theme-papier.css", "theme-espace.css",
  "assets/img1.jpg", "assets/img2.jpg", "assets/img3.jpg", "assets/img4.jpg",
  "assets/img5.jpg", "assets/img6.jpg", "assets/img7.jpg", "assets/img8.jpg",
  "assets/img9.jpg", "assets/img10.jpg", "assets/img11.jpg", "assets/img12.jpg",
  "assets/img13.jpg", "assets/img14.jpg", "assets/img15.jpg", "assets/img16.jpg"
];
self.oninstall = e => { e.waitUntil(caches.open(C).then(c => c.addAll(PRECACHE))); self.skipWaiting(); };
self.onactivate = e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== C).map(x => caches.delete(x)))).then(() => clients.claim()));
self.onfetch = e => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.origin !== location.origin) return;
  e.respondWith(fetch(e.request, { cache: "no-cache" }).then(r => { if (r.ok) { const c = r.clone(); caches.open(C).then(x => x.put(e.request, c)); } return r; })
    .catch(() => caches.match(e.request, { ignoreSearch: true })));
};
