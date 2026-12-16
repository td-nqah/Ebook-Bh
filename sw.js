/* Service worker: cache app shell để chạy offline. Đổi VERSION khi cần ép cập nhật. */
const VERSION = 'ebh-v111';
const SHELL = ['./', 'index.html', 'manifest.json', 'css/style.css?v=111',
  'js/utils.js?v=111', 'js/epub.js?v=111', 'js/epub.worker.js', 'js/library.js?v=111', 'js/offline-tts.js?v=111', 'js/reader.js?v=111', 'js/backup.js?v=111', 'js/supabase.js?v=111',
  'icons/icon-180.png?v=4', 'icons/icon-192.png?v=4', 'icons/icon-512.png?v=4'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(
    ks.filter(k => k !== VERSION && k !== 'ebh-tts-runtime' && k !== 'ebh-fonts').map(k => caches.delete(k))
  )).then(() => self.clients.claim()));
});

// Cache-first cho app shell tĩnh, fallback sang mạng; điều hướng fallback về index.html
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET') return;
  const url = new URL(r.url);
  if (url.origin !== location.origin) {
    if (url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com') {
      e.respondWith(
        caches.open('ebh-fonts').then(c => c.match(r).then(cached => cached || fetch(r).then(res => {
          if (res.ok) c.put(r, res.clone());
          return res;
        }).catch(() => Response.error())))
      );
      return;
    }
    const isTtsRuntime = url.hostname === 'cdn.jsdelivr.net' && /onnxruntime-web|piper-wasm/.test(url.pathname);
    const isOfflineVendor = (url.hostname === 'cdnjs.cloudflare.com' && /jszip\.min\.js/.test(url.pathname))
      || (url.hostname === 'cdn.jsdelivr.net' && /@supabase\/supabase-js/.test(url.pathname));
    if (isTtsRuntime || isOfflineVendor) {
      e.respondWith(
        caches.open(isTtsRuntime ? 'ebh-tts-runtime' : VERSION).then(c => c.match(r).then(cached => cached || fetch(r).then(res => {
          if (res.ok) c.put(r, res.clone());
          return res;
        }).catch(() => Response.error())))
      );
    }
    return;
  }

  if (url.pathname.startsWith('/api/')) return;

  if (r.destination === 'image') {
    e.respondWith(
      caches.match(r).then(cached => {
        if (cached) {
          fetch(r).then(res => {
            if (res.ok) {
              const copy = res.clone();
              caches.open(VERSION).then(c => c.put(r, copy));
            }
          }).catch(() => {});
          return cached;
        }
        return fetch(r).then(res => {
          if (res.ok) {
            const copy = res.clone();
            caches.open(VERSION).then(c => c.put(r, copy));
          }
          return res;
        }).catch(() => Response.error());
      })
    );
    return;
  }

  if (r.mode === 'navigate') {
    e.respondWith(
      caches.match(r).then(cached => {
        const net = fetch(r).then(res => {
          if (res.ok) {
            const copy = res.clone();
            caches.open(VERSION).then(c => c.put(r, copy));
          }
          return res;
        }).catch(() => cached || caches.match('index.html').then(m => m || Response.error()));
        return cached || net;
      })
    );
    return;
  }

  if (url.searchParams.get('v') === '111') {
    e.respondWith(
      caches.match(r).then(cached => cached || fetch(r).then(res => {
        if (res.ok) {
          const copy = res.clone();
          caches.open(VERSION).then(c => c.put(r, copy));
        }
        return res;
      }).catch(() => Response.error()))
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
    }).catch(() => caches.match(r).then(m => m || Response.error()))
  );
});
