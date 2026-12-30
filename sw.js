// Garde une copie de l'appli sur le téléphone pour l'ouvrir sans réseau.
// Toujours la version en ligne d'abord ; la copie ne sert que si le réseau manque.
const COPIE = "nos-points", FICHIERS = ["./", "icone.png"];
self.addEventListener("install", e => {
  self.skipWaiting();
  e.waitUntil(caches.open(COPIE).then(c => c.addAll(FICHIERS)));
});
self.addEventListener("activate", e => e.waitUntil(self.clients.claim()));
self.addEventListener("fetch", e => {
  const u = new URL(e.request.url), base = new URL("./", self.location);
  const page = e.request.mode === "navigate", icone = u.pathname === base.pathname + "icone.png";
  // Les points (Firebase) ne passent jamais par ici.
  if (e.request.method !== "GET" || u.origin !== base.origin || !(page || icone)) return;
  const cle = page ? "./" : "icone.png";
  e.respondWith((async () => {
    const c = await caches.open(COPIE), coupe = new AbortController(), t = setTimeout(() => coupe.abort(), 4000);
    try {
      const r = await fetch(u.href, { signal: coupe.signal });
      if (r.ok) await c.put(cle, r.clone());
      return r;
    } catch { return (await c.match(cle)) || Response.error(); }
    finally { clearTimeout(t); }
  })());
});
