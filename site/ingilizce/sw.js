/* Eski adresteki sayfa kalktı: sakladığını siler, çekilir, açık sayfa yeni adrese geçer */
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) =>
  e.waitUntil(
    (async () => {
      await Promise.all(['ingilizce-1', 'ingilizce-2'].map((ad) => caches.delete(ad)));
      await self.registration.unregister();
      for (const c of await self.clients.matchAll({ type: 'window', includeUncontrolled: true })) if (new URL(c.url).pathname.startsWith('/zincir/ingilizce/')) c.navigate(c.url).catch(() => {});
    })(),
  ),
);
