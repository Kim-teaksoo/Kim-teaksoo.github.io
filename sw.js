/* 탄탄 주택 체크리스트 — service worker
   셸을 캐시해 오프라인에서도 열리고, fetch는 Network-first라 온라인일 때 항상 최신 화면을 보여준다. */
const CACHE = 'tantan-shell-v11';
const SHELL = [
  '/',
  '/index.html',
  '/manifest.json',
  '/cover.png',
  '/logo-shield.png',
  '/mascot-beaver.png',
  '/icon-192.png',
  '/icon-512.png',
  '/img/process-overview.jpg',
  '/img/process-overview.webp',
  '/privacy.html'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE).then((cache) => cache.addAll(SHELL)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  event.respondWith(
    fetch(req)
      .then((res) => {
        if (res && res.ok && res.type === 'basic') {
          const copy = res.clone();
          caches.open(CACHE).then((cache) => cache.put(req, copy)).catch(() => {});
        }
        return res;
      })
      .catch(async () => {
        const cached = await caches.match(req);
        if (cached) return cached;
        if (req.mode === 'navigate') {
          const shell = await caches.match('/index.html');
          if (shell) return shell;
        }
        return new Response('', { status: 503, statusText: 'offline' });
      })
  );
});
