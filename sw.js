// Runway Zero offline worker, written by scripts/pages/pwa.ts at build time. Do not edit.
const CACHE = "rz-offline-742d3fccee00";
const PAGES = ["/ground-school.html","/glossary.html"];
const FILES = ["/assets/analytics-D9ZfLQrH.js","/assets/barlow-condensed-latin-600-normal-DepVgxBB.woff2","/assets/barlow-condensed-latin-700-normal-v1xN8_Wq.woff2","/assets/barlow-condensed-latin-ext-600-normal-18ESti3H.woff2","/assets/barlow-condensed-latin-ext-700-normal-CwuXbfVR.woff2","/assets/barlow-condensed-vietnamese-600-normal-A5AYRdjN.woff2","/assets/barlow-condensed-vietnamese-700-normal-DYeBwlKR.woff2","/assets/barlow-latin-400-normal-qiz4-Cze.woff2","/assets/barlow-latin-500-normal-BPAOfeC8.woff2","/assets/barlow-latin-600-normal-DILqtrty.woff2","/assets/barlow-latin-700-normal-A9pxMQ4z.woff2","/assets/barlow-latin-ext-400-normal-HxX4XjxC.woff2","/assets/barlow-latin-ext-500-normal-DOaysfXq.woff2","/assets/barlow-latin-ext-600-normal-B8NK_A3D.woff2","/assets/barlow-latin-ext-700-normal-BLuWmldJ.woff2","/assets/barlow-vietnamese-400-normal-Dpl4UHAZ.woff2","/assets/barlow-vietnamese-500-normal-zTViEIzf.woff2","/assets/barlow-vietnamese-600-normal-DcjprdFV.woff2","/assets/barlow-vietnamese-700-normal-D6euyNzi.woff2","/assets/da42-ZxG1iuFV.js","/assets/glossary-CRBvAPcr.css","/assets/glossary-kW5ire9g.js","/assets/ground-BniROkKd.js","/assets/met-Cs5_JHis.js","/assets/nav-BWW9yS9p.js","/assets/pa28-ENEMw1EK.js","/assets/pwa-CjUqLueR.css","/assets/pwa-Dy4XSyM8.js","/assets/readback-B7-fbzLr.js","/assets/recent-DMdapN6t.js","/assets/regs-Bh-6Gy-u.js","/assets/rtr-NP4ivctA.js","/assets/style-R0yspK_I.css","/assets/summary-DqwXVyUe.js","/assets/terms-C-mpBqrW.js","/assets/tg-BrqkIjlI.js","/favicon.svg","/glossary.html","/ground-school.html","/icons/icon-192.png","/icons/icon-512.png","/icons/maskable-512.png","/manifest.webmanifest"];
const KEEP = new Set(FILES);

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith("rz-offline-") && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

// Pages: try the network first (so updates show), but fall back to the saved copy when offline
// or when the network is too slow to answer in 4 seconds.
function page(req, path) {
  return new Promise((resolve) => {
    let answered = false;
    const answer = (res) => {
      if (!answered && res) {
        answered = true;
        resolve(res);
      }
    };
    const timer = setTimeout(() => caches.match(path).then(answer), 4000);
    fetch(req)
      .then((res) => {
        if (res.ok) {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put(path, copy));
        }
        clearTimeout(timer);
        answer(res);
      })
      .catch(() => {
        clearTimeout(timer);
        caches.match(path).then((r) => answer(r || Response.error()));
      });
  });
}

self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  if (req.mode === "navigate") {
    if (PAGES.includes(url.pathname)) e.respondWith(page(req, url.pathname));
    return;
  }
  // Files of the offline pages: saved copy first, they never change under the same name.
  if (KEEP.has(url.pathname)) e.respondWith(caches.match(url.pathname, { ignoreSearch: true }).then((r) => r || fetch(req)));
});
