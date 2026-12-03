// Service worker do painel CCIH Araucária: busca sempre a versão mais nova na rede
// e só usa a cópia guardada quando estiver sem internet.
const CACHE = 'ccih-araucaria-v2';
self.addEventListener('install', e => { self.skipWaiting(); });
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))));
  self.clients.claim();
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== self.location.origin) return;
  e.respondWith(
    fetch(e.request).then(r => {
      if (r && r.status === 200) { const rc = r.clone(); caches.open(CACHE).then(c => c.put(e.request, rc)); }
      return r;
    }).catch(() => caches.match(e.request).then(m => m || caches.match('./')))
  );
});
