/* Service worker: cache app shell để chạy offline. Đổi VERSION khi cần ép cập nhật. */
const VERSION = 'ebh-v33';
const SHELL = ['./', 'index.html', 'manifest.json', 'css/style.css',
  'js/utils.js', 'js/epub.js', 'js/epub.worker.js', 'js/library.js', 'js/reader.js', 'js/backup.js', 'js/supabase.js',
  'icons/logo.png', 'icons/icon-180.png', 'icons/icon-192.png', 'icons/icon-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
// Network-first (luôn lấy bản mới khi có mạng), rớt mạng thì dùng cache
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  e.respondWith(fetch(r).then(res => {
    const copy = res.clone(); caches.open(VERSION).then(c => c.put(r, copy)); return res;
  }).catch(() => caches.match(r).then(m => m || caches.match('index.html'))));
});
