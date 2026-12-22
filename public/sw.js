// Her dağıtımda güncel HTML. Eski RE.duvar önbelleklerini temizle.
const CACHE_NAME = 'reduvar-pwa-v15';
self.addEventListener('install', event => {
  event.waitUntil(self.skipWaiting());
});
self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k.startsWith('reduvar-') && k !== CACHE_NAME).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});
self.addEventListener('message', event => {
  if (event.data?.type === 'SKIP_WAITING') self.skipWaiting();
});

// Giriş, şifre yenileme ve gezinme HTML'i hiçbir zaman önbellekten sunulmaz.
self.addEventListener('fetch', event => {
  const url = new URL(event.request.url);
  if (event.request.method !== 'GET' || url.origin !== self.location.origin) return;

  if (event.request.mode === 'navigate') {
    event.respondWith(fetch(event.request, {cache:'no-store'}));
    return;
  }

  // Yalnızca sürüm adı içeren Vite dosyaları önbelleğe alınır.
  if (url.search || !/^\/assets\/[^/]+-[A-Za-z0-9_-]{8,}\.[A-Za-z0-9]+$/.test(url.pathname)) return;
  event.respondWith((async () => {
    try {
      const cache = await caches.open(CACHE_NAME);
      const hit = await cache.match(event.request);
      if (hit) return hit;
      const response = await fetch(event.request);
      if (response.ok) {
        try { await cache.put(event.request, response.clone()); } catch {}
      }
      return response;
    } catch {
      return fetch(event.request);
    }
  })());
});

// Mevcut koro duyuru bildirimleri korunur.
self.addEventListener('push', event => {
  let data = {};
  if (event.data) {
    try { data = event.data.json() || {}; }
    catch { data = {body:event.data.text()}; }
  }
  event.waitUntil(self.registration.showNotification(data.title || 'RE.duvar Duyuru', {
    body: data.body || 'Koronuzdan yeni bir duyuru var.',
    icon: '/icons/icon-192.png',
    badge: '/icons/icon-192.png',
    data: {url: data.url || '/'}
  }));
});

self.addEventListener('notificationclick', event => {
  event.notification.close();
  const targetUrl = event.notification.data?.url || '/';
  event.waitUntil(clients.matchAll({type:'window',includeUncontrolled:true}).then(clientList => {
    for (const client of clientList) {
      if ('focus' in client) return client.focus();
    }
    return clients.openWindow(targetUrl);
  }));
});
