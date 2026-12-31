// Shows Cam's notifications. Pushes arrive empty; this fetches what they say.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
async function show() {
  let notes = [];
  try {
    const saved = await (await caches.open('trip')).match('push-config');
    const c = await saved.json();
    const headers = { 'Content-Type': 'application/json', apikey: c.k };
    if (c.k.startsWith('eyJ')) headers.Authorization = 'Bearer ' + c.k;
    const r = await fetch(c.u + '/rest/v1/rpc/trip_pull', { method: 'POST', headers, body: JSON.stringify({ p_endpoint: c.e }) });
    if (r.ok) notes = await r.json() || [];
  } catch {}
  if (!notes.length) notes = [{ id: 'latest', title: "Cam's Disney Trip", body: 'Something happened. Tap to see.' }];
  for (const n of notes) await self.registration.showNotification(n.title, { body: n.body, tag: String(n.id), icon: 'icon.png', badge: 'icon.png' });
}
self.addEventListener('push', e => e.waitUntil(show()));
self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil((async () => {
    const open = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    if (open.length) return open[0].focus();
    return self.clients.openWindow('./');
  })());
});
