/* Service worker: cache app shell để chạy offline. Đổi VERSION khi cần ép cập nhật. */
const VERSION = 'ebh-v85';
const SHELL = ['./', 'index.html', 'manifest.json', 'css/style.css?v=85',
  'js/utils.js?v=85', 'js/epub.js?v=85', 'js/epub.worker.js', 'js/library.js?v=85', 'js/offline-tts.js?v=85', 'js/reader.js?v=85', 'js/backup.js?v=85', 'js/supabase.js?v=85',
  'icons/icon-180.png', 'icons/icon-192.png', 'icons/icon-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});

// Cache-first cho app shell tĩnh, fallback sang mạng; điều hướng fallback về index.html
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET') return;
  const url = new URL(r.url);
  if (url.origin !== location.origin) {
    if (url.hostname === 'cdn.jsdelivr.net' && /onnxruntime-web|piper-wasm/.test(url.pathname)) {
      e.respondWith(
        caches.open('ebh-tts-runtime').then(c => c.match(r).then(cached => cached || fetch(r).then(res => {
          if (res.ok) c.put(r, res.clone());
          return res;
        })))
      );
    }
    return;
  }

  if (r.destination === 'image') {
    e.respondWith(
      caches.match(r).then(cached => {
        if (cached) {
          fetch(r).then(res => {
            if (res.ok) {
              const copy = res.clone();
              caches.open(VERSION).then(c => c.put(r, copy));
            }
          }).catch(()=>{});
          return cached;
        }
        return fetch(r).then(res => {
          if (res.ok) {
            const copy = res.clone();
            caches.open(VERSION).then(c => c.put(r, copy));
          }
          return res;
        });
      })
    );
    return;
  }

  e.respondWith(
    fetch(r).then(res => {
      if (res.ok) {
        const copy = res.clone();
        caches.open(VERSION).then(c => c.put(r, copy));
      }
      return res;
    }).catch(() => caches.match(r).then(m => m || (r.mode === 'navigate' ? caches.match('index.html') : Response.error())))
  );
});
