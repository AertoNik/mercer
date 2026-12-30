'use strict'
const prefix = 'mercer-' + self.registration.scope + '-'
const cacheName = prefix + '3.0.3-journal'
const core = [
  './',
  './index.html',
  './manifest.webmanifest',
  './vendor/three.js',
  './css/main.css',
  './css/os.css',
  './css/collection.css',
  './css/market.css',
  './css/securities.css',
  './js/tape.js',
  './js/securities.js',
  './js/wall-street.js',
  './js/market-data.js',
  './js/market-photos.js',
  './assets/market/9.webp',
  './js/market-book.js',
  './js/passport.js',
  './css/passport.css',
  './css/report.css',
  './js/goals.js',
  './js/report.js',
  './js/market.js',
  ...['model', 'collection', 'standby', 'art', 'phone', 'sound', 'habit-icons', 'entry-art', 'organizer', 'finance', 'backup', 'inbox', 'main'].map(
    (k) => './js/' + k + '.js',
  ),
  ...['192.png', '512.png', 'mercer.svg', ...Array.from({ length: 9 }, (_, i) => i + '.svg')].map(
    (k) => './assets/icons/' + k,
  ),
  './assets/textures/grain.png',
  './assets/textures/tower.svg',
  './assets/textures/waves.svg',
  './assets/textures/walnut.png',
  './assets/textures/sky.svg',
  './assets/sounds/foley.js',
  ...['metro', 'executive', 'compact', 'onyx', 'titanium', 'prestige', 'revolve', 'platinum'].map(
    (id) => './assets/icons/unit-' + id + '.png',
  ),
  './models/metro.glb',
  './models/compact.glb',
  './models/executive.glb',
  './models/onyx.glb',
  './models/titanium.glb',
]
self.addEventListener('install', (e) =>
  e.waitUntil(
    caches.open(cacheName).then((cache) => cache.addAll(core.map((p) => new Request(p, { cache: 'reload' })))),
  ),
)
self.addEventListener('activate', (e) =>
  e.waitUntil(
    (async () => {
      for (const k of await caches.keys())
        if (k.startsWith(prefix) && k !== cacheName) {
          const old = await caches.open(k),
            cache = await caches.open(cacheName)
          for (const req of await old.keys())
            if ((req.url.endsWith('.glb') || /\/assets\/market\/\d+\.webp$/.test(req.url)) && !(await cache.match(req)))
              await cache.put(req, await old.match(req))
          await caches.delete(k)
        }
      await self.clients.claim()
    })(),
  ),
)
self.addEventListener('fetch', (e) => {
  const req = e.request
  if (req.method !== 'GET' || !req.url.startsWith(self.registration.scope)) return
  e.respondWith(
    (async () => {
      const cache = await caches.open(cacheName)
      // Numbered catalog photos are immutable. Keep visited pages available without revalidation.
      if (/\/assets\/market\/\d+\.webp$/.test(req.url)) {
        const photo = await cache.match(req)
        if (photo) return photo
      }
      try {
        const r = await fetch(req, { cache: 'no-cache' })
        // Stream the response while the copy is stored.
        if (r.ok && r.status === 200) e.waitUntil(cache.put(req, r.clone()).catch(() => {}))
        return r
      } catch {
        return (
          (await cache.match(req)) || (req.mode === 'navigate' && (await cache.match('./'))) || Response.error()
        )
      }
    })(),
  )
})
