/** Offline: guarda o aplicativo e a última previsão vista. A rede vem sempre primeiro, menos nos arquivos com hash. */
const CAIXA = "ritmo-6";
const B = new URL("./", self.location).pathname; // pasta do site, "/ocean/"
self.addEventListener("install", (e) => { e.waitUntil(caches.open(CAIXA).then((c) => c.addAll([B, `${B}dados/brasil.json`, `${B}dados/campo.json`])).then(() => self.skipWaiting())); });
self.addEventListener("activate", (e) => { e.waitUntil(caches.keys().then((k) => Promise.all(k.filter((n) => n.startsWith("ritmo-") && n !== CAIXA).map((n) => caches.delete(n)))).then(() => self.clients.claim())); });

async function redePrimeiro(req, reserva) {
  const c = await caches.open(CAIXA);
  try {
    const r = await fetch(req);
    if (r.ok) c.put(req, r.clone());
    return r;
  } catch (erro) {
    const g = (await c.match(req)) ?? (reserva && (await c.match(reserva)));
    if (g) return g;
    throw erro;
  }
}
self.addEventListener("fetch", (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.origin !== location.origin || !`${u.pathname}/`.startsWith(B)) return;
  if (u.pathname.startsWith(`${B}assets/`)) {
    e.respondWith(caches.open(CAIXA).then(async (c) => (await c.match(e.request)) ?? fetch(e.request).then((r) => { if (r.ok) c.put(e.request, r.clone()); return r; })));
  } else if (e.request.mode === "navigate") e.respondWith(redePrimeiro(e.request, B));
  else if (u.pathname.startsWith(`${B}dados/`) || u.pathname === `${B}api/agora`) e.respondWith(redePrimeiro(e.request));
});
