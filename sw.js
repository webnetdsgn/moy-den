/* Ступень: сначала сеть, а если она медленная (больше 3 секунд) или пропала, открываем сохранённую копию */
const CACHE = "stupen-v1";
self.addEventListener("install", e => { self.skipWaiting(); e.waitUntil(caches.open(CACHE).then(c => c.addAll(["./","index.html","manifest.json","icon-192.png","icon-180.png"]).catch(()=>{}))); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== CACHE).map(x => caches.delete(x)))).then(() => self.clients.claim())); });
self.addEventListener("fetch", e => {
  const r = e.request;
  if (r.method !== "GET" || new URL(r.url).origin !== location.origin) return;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const net = fetch(r).then(res => { if (res.ok) cache.put(r, res.clone()); return res; });
    const slow = new Promise(res => setTimeout(() => res(null), 3000));
    try { const first = await Promise.race([net, slow]); if (first) return first; } catch(err){}
    return (await cache.match(r, {ignoreSearch:true})) || net;
  })());
});
