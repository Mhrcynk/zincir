/* Eski adresin hizmet çalışanı. Sayfa saklamaz, açılan sayfayı yeni adrese bırakır. Eski simgeden açılmış bildirimler gelmeye devam etsin diye durur */
const YENI = '/gunebakan/';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) =>
  e.waitUntil(
    (async () => {
      await Promise.all(['zincir-1', 'zincir-2', 'zincir-3', 'zincir-4'].map((a) => caches.delete(a)));
      await self.clients.claim();
      // Saklanan eski sayfayla açılmış olan tazelenir, yenisi yönlendirir. Beklenmez, yoksa geçiş kilitlenir
      for (const c of await self.clients.matchAll({ type: 'window' })) if (new URL(c.url).pathname.startsWith('/zincir/')) c.navigate(c.url).catch(() => {});
    })(),
  ),
);
self.addEventListener('push', (e) => {
  let d = {};
  try {
    d = e.data.json();
  } catch (err) {
    // İçerik okunamasa da tarayıcı bir bildirim gösterilmesini bekler
  }
  e.waitUntil(
    self.registration.showNotification(d.title || 'Günebakan', {
      body: d.body || 'Bugünü işaretledin mi?',
      tag: d.tag,
      icon: `${YENI}icon-192.png?v=3`,
      badge: `${YENI}icon-192.png?v=3`,
      lang: 'tr',
      data: { url: d.url || YENI, actions: d.actions || [] },
      actions: (d.actions || []).map((a) => ({ action: a.action, title: a.title })),
    }),
  );
});
self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  const data = e.notification.data || {};
  const act = (data.actions || []).find((a) => a.action === e.action);
  const url = new URL((act && act.url) || data.url || YENI, self.location.origin);
  if (url.origin !== self.location.origin) return;
  url.pathname = url.pathname.replace(/^\/zincir(?=\/|$)/, '/gunebakan');
  e.waitUntil(self.clients.openWindow(url.href));
});
