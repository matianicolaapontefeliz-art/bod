/* Asistente Bod en el teléfono: guarda la pantalla del chat para que abra rápido.
   Siempre intenta la versión nueva primero (así las actualizaciones llegan solas). Nunca guarda las conversaciones. */
const CACHE = 'bod-app-__VERSION__';
const ARCHIVOS = ['./', 'version.json', 'manifest.webmanifest', 'iconos/bod-192.png', 'iconos/bod-512.png', 'iconos/apple-180.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(ARCHIVOS))); self.skipWaiting(); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin || !u.pathname.startsWith('/app/')) return;
  e.respondWith(fetch(e.request).then(r => { if (r.ok) { const copia = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copia)); } return r; })
    .catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || caches.match('./'))));
});
