
// SW.JS - DPW HIDAYATULLAH DKI JAKARTA
// Jadwal Adzan DKI Jakarta - 14 Desember 2026 / 05 Rajab 1448 H
const CACHE_NAME = 'hidayatullah-dki-v3';
const urlsToCache = [
  '/DPW-Hidayatullah-DKI-Jakarta/',
  '/DPW-Hidayatullah-DKI-Jakarta/index.html',
  '/DPW-Hidayatullah-DKI-Jakarta/manifest.json',
  '/DPW-Hidayatullah-DKI-Jakarta/logo.png',
  '/DPW-Hidayatullah-DKI-Jakarta/icon-192.png',
  '/DPW-Hidayatullah-DKI-Jakarta/icon-512.png',
  'https://cdn.tailwindcss.com',
  'https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@500;600;700;800&family=Amiri:wght@400;700&display=swap'
];

// 1. INSTALL - Simpan file ke cache
self.addEventListener('install', event => {
  console.log('[SW] Install - DPW Hidayatullah DKI Jakarta');
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => {
        console.log('[SW] Cache dibuka, menyimpan file...');
        return cache.addAll(urlsToCache);
      })
      .then(() => self.skipWaiting())
  );
});

// 2. ACTIVATE - Hapus cache lama
self.addEventListener('activate', event => {
  console.log('[SW] Activate - Hapus cache lama');
  event.waitUntil(
    caches.keys().then(cacheNames => {
      return Promise.all(
        cacheNames.map(cacheName => {
          if (cacheName !== CACHE_NAME) {
            console.log('[SW] Hapus cache lama:', cacheName);
            return caches.delete(cacheName);
          }
        })
      );
    }).then(() => self.clients.claim())
  );
});

// 3. FETCH - Layani dari cache dulu, kalau tidak ada baru dari internet
self.addEventListener('fetch', event => {
  // Jangan cache API jadwal sholat, biar selalu update terbaru
  if (event.request.url.includes('api.aladhan.com') || event.request.url.includes('cdn.islamic.network')) {
    event.respondWith(fetch(event.request));
    return;
  }

  event.respondWith(
    caches.match(event.request)
      .then(response => {
        // Kalau ada di cache, pakai cache (biar cepat & offline)
        if (response) {
          return response;
        }
        // Kalau tidak ada, ambil dari internet lalu simpan ke cache
        return fetch(event.request).then(fetchResponse => {
          // Hanya cache request GET yang sukses
          if (!fetchResponse || fetchResponse.status !== 200 || fetchResponse.type !== 'basic') {
            return fetchResponse;
          }
          let responseToCache = fetchResponse.clone();
          caches.open(CACHE_NAME).then(cache => {
            cache.put(event.request, responseToCache);
          });
          return fetchResponse;
        }).catch(() => {
          // Kalau offline & tidak ada di cache, tampilkan index.html
          if (event.request.mode === 'navigate') {
            return caches.match('/DPW-Hidayatullah-DKI-Jakarta/index.html');
          }
        });
      })
  );
});

// 4. NOTIFIKASI ADZAN (PUSH) - Siap dipakai nanti
self.addEventListener('push', event => {
  const data = event.data ? event.data.text() : 'Waktu Sholat Telah Tiba - DPW Hidayatullah DKI Jakarta';
  const options = {
    body: data,
    icon: '/DPW-Hidayatullah-DKI-Jakarta/icon-192.png',
    badge: '/DPW-Hidayatullah-DKI-Jakarta/icon-192.png',
    vibrate: [200, 100, 200],
    data: { url: '/DPW-Hidayatullah-DKI-Jakarta/' }
  };
  event.waitUntil(
    self.registration.showNotification('DPW Hidayatullah DKI Jakarta 🕌', options)
  );
});

// 5. KLIK NOTIFIKASI - Buka aplikasi
self.addEventListener('notificationclick', event => {
  event.notification.close();
  event.waitUntil(
    clients.openWindow('/DPW-Hidayatullah-DKI-Jakarta/')
  );
});