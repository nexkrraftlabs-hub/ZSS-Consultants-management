/* Network first, cache as fallback, so the demo opens offline after one visit. */
const C = 'zss-v1', FILES = ['./', 'css/app.css', 'js/data.js', 'js/core.js', 'js/work.js', 'js/office.js', 'vendor/bootstrap.min.css', 'vendor/bootstrap-icons.min.css', 'vendor/bootstrap.bundle.min.js', 'icons/icon-192.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(C).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== C).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => { if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return; e.respondWith(fetch(e.request).then(r => { if (r.ok) { const k = r.clone(); caches.open(C).then(c => c.put(e.request, k)); } return r; }).catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || Response.error()))); });
/* The real system will also send server push here. */
self.addEventListener('push', e => { const d = e.data ? e.data.json() : {}; e.waitUntil(self.registration.showNotification(d.title || 'ZSS Consultants', { body: d.body, icon: 'icons/icon-192.png', data: { link: d.link } })); });
self.addEventListener('notificationclick', e => { e.notification.close(); const u = new URL('./#/' + (e.notification.data?.link || ''), self.registration.scope).href; e.waitUntil(self.clients.matchAll({ type: 'window' }).then(l => l[0] ? l[0].focus().then(w => w.navigate(u)) : self.clients.openWindow(u))); });
