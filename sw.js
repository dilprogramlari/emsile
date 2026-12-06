const SURUM = "emsile-202612070045";
const SES = "emsile-ses-2"; // sesler değişince artırın; telefonlardaki eski sesler silinir
const KABUK = ["./", "index.html", "stil.css?v=202612070045", "uygulama.js?v=202612070045", "veri.js?v=202612070045", "ses_zaman.js?v=202612070045", "fontlar/Amiri-Arapca.woff2", "fontlar/Amiri-Arapca-Kalin.woff2", "ikon.svg", "ikon-180.png", "ikon-192.png", "ikon-512.png", "manifest.webmanifest"];
self.addEventListener("install", e => { e.waitUntil(caches.open(SURUM).then(c => Promise.allSettled(KABUK.map(u => c.add(u))))); self.skipWaiting(); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith("emsile-") && x !== SURUM && x !== SES).map(x => caches.delete(x))))); self.clients.claim(); });
self.addEventListener("fetch", e => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.origin !== location.origin) return;
  if (u.pathname.includes("/ses/")) {
    // ses: önce önbellek, yoksa indir ve sakla (internetsiz dinleme).
    // Kelimeye atlayabilmek için (özellikle iPhone Safari) Range isteğine 206 parça yanıtı verilir.
    e.respondWith((async () => {
      const c = await caches.open(SES);
      const anahtar = u.origin + u.pathname;
      let r = await c.match(anahtar);
      if (!r) {
        try { const n = await fetch(anahtar); if (n.ok && n.status === 200) { await c.put(anahtar, n.clone()); r = n; } else return n; }
        catch (x) { return fetch(e.request); }
      }
      const aralik = e.request.headers.get("range");
      if (!aralik) return r;
      const veri = await r.arrayBuffer(), m = /bytes=(\d*)-(\d*)/.exec(aralik) || [];
      let bas = m[1] ? +m[1] : 0, son = m[2] ? +m[2] : veri.byteLength - 1;
      if (!m[1] && m[2]) { bas = veri.byteLength - +m[2]; son = veri.byteLength - 1; }
      son = Math.min(son, veri.byteLength - 1);
      return new Response(veri.slice(bas, son + 1), { status: 206, headers: {
        "Content-Type": "audio/mpeg", "Content-Range": `bytes ${bas}-${son}/${veri.byteLength}`,
        "Content-Length": String(son - bas + 1), "Accept-Ranges": "bytes" } });
    })());
    return;
  }
  e.respondWith(fetch(e.request).then(r => { if (r.ok) caches.open(SURUM).then(c => c.put(e.request, r.clone())); return r; }).catch(() => caches.match(e.request, { ignoreSearch: true })));
});
