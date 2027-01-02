// Service worker for the home-screen app.
// Network first, always: every visit asks the server for the current files (revalidating any browser copy),
// so the app shows the same daily data as the website. The saved copy is used only when the phone is offline.
const CACHE = "port-tracker-offline";
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", e => e.waitUntil(self.clients.claim()));
self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET" || new URL(req.url).origin !== self.location.origin) return;  // map tiles etc. go straight through
  e.respondWith(
    fetch(req, { cache: "no-cache" }).then(res => {
      if (res.ok && res.type === "basic") { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
      return res;
    }).catch(() => caches.match(req).then(hit => hit || (req.mode === "navigate" ? caches.match("./") : undefined))
      .then(hit => hit || Response.error()))
  );
});
