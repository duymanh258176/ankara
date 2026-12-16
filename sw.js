// Push notifications (Firebase Cloud Messaging payload, shown by our own handler)
self.addEventListener('push', function (e) {
  var d = {}; try { d = e.data ? e.data.json() : {}; } catch (x) { d = { notification: { body: e.data && e.data.text() } }; }
  var n = d.notification || (d.data && d.data.notification) || {};
  var link = (d.fcmOptions && d.fcmOptions.link) || (n.click_action) || self.registration.scope;
  e.waitUntil(self.registration.showNotification(n.title || 'Ankara Hair', {
    body: n.body || '', icon: n.icon || 'icon-192.png', badge: 'icon-192.png', tag: n.tag || undefined, data: { link: link }
  }));
});
self.addEventListener('notificationclick', function (e) {
  e.notification.close();
  var link = (e.notification.data && e.notification.data.link) || self.registration.scope;
  var tag = String(e.notification.tag || ''), view = tag.indexOf('chat') === 0 ? 'chat' : tag.indexOf('sample') === 0 ? 'samples' : tag.indexOf('kpi') === 0 ? 'kpi' : '';
  if (view) link = self.registration.scope + '#' + view;
  e.waitUntil(clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (list) {
    for (var i = 0; i < list.length; i++) { if ('focus' in list[i]) { if (view) list[i].postMessage({ go: view }); return list[i].focus(); } }
    return clients.openWindow(link);
  }));
});
// Ankara Hair service worker – version 32
var CACHE = 'ankara-v35';
var SHELL = ['./', 'index.html', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'apple-touch-icon.png'];
self.addEventListener('install', function (e) { e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(SHELL); })); self.skipWaiting(); });
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (ks) { return Promise.all(ks.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); })); }));
  self.clients.claim();
});
// App shell: network first (always get the newest version), cache as fallback when offline.
self.addEventListener('fetch', function (e) {
  var u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== self.location.origin) return;
  e.respondWith(fetch(e.request).then(function (r) {
    var copy = r.clone(); caches.open(CACHE).then(function (c) { c.put(e.request, copy); }); return r;
  }).catch(function () { return caches.match(e.request).then(function (m) { return m || caches.match('index.html'); }); }));
});
