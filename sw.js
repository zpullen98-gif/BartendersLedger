/* The Bartender's Ledger — service worker.
   Bump CACHE on every deploy; that string is the whole update mechanism. */
const CACHE = 'ledger-v119';
/* Optional pictures have their own exact inventory and bounded cache. */
importScripts('./js/data-teaching-images.js', './js/data-fall-menu-art.js', './js/teaching-images.js');

const ASSETS = [
  './',
  './index.html',
  './js/oot-service.js',
  './css/service-day.css',
  './css/method-studies.css',
  './css/teaching-viewer.css',
  './css/fall-menu.css',
  './css/bar-compass.css',
  './js/data-bar-compass.js',
  './js/ui-bar-compass.js',
  './css/brew.css',
  './js/data-brew.js',
  './js/ui-brew.js',
  './css/backbar.css',
  './js/data-backbar.js',
  './js/ui-backbar.js',
  './js/quiz-learning.js',
  './css/quiz-learning.css',
  './css/casks.css',
  './js/data-casks.js',
  './js/ui-casks.js',
  './css/caskstyles.css',
  './js/data-caskstyles.js',
  './js/ui-caskstyles.js',
  './css/caskhouses.css',
  './js/data-caskhouses.js',
  './js/ui-caskhouses.js',
  './js/data-fall-menu.js',
  './js/data-fall-menu-art.js',
  './js/ui-fall-menu.js',
  './js/data-method-studies.js',
  './js/ui-method-studies.js',
  './img/studies/stir-rinse-v1.svg',
  './img/studies/shake-texture-v1.svg',
  './img/studies/coffee-cream-v1.svg',
  './img/studies/build-bubbles-v1.svg',
  './img/studies/spirit-forward-v1.svg',
  './img/studies/sour-structure-v1.svg',
  './img/studies/long-sparkling-v1.svg',
  './img/studies/zero-proof-v1.svg',
  './manifest.webmanifest',
  './css/ledger.css',
  './css/house.css',
  './css/house-menu.css',
  './css/house-flow.css',
  './img/explorers-library.webp',
  './img/scene-courtyard-v1.webp',
  './img/scene-casks-v1.webp',
  './img/scene-study-v1.webp',
  './img/scene-library-v1.webp',
  './img/scene-observatory-v1.webp',
  './img/explorers-library-768-v1.webp',
  './js/data-teaching-images.js',
  './js/teaching-images.js',
  './fonts/cinzel-latin.woff2',
  './fonts/garamond-latin.woff2',
  './css/print.css',
  './js/data-core.js',
  './js/data-ingredients.js',
  './js/ingredients.js',
  './js/engine.js',
  './js/data-questions.js',
  './js/data-lore.js',
  './js/data-service.js',
  './js/data-ontap.js',
  './js/data-coffee.js',
  './js/data-coffee-films.js',
  './js/srs.js',
  './js/ui-study.js',
  './js/ui-practice.js',
  './js/ui-reference.js',
  './js/ui-prep.js',
  './js/ui-new.js',
  './js/ui-coffee.js',
  './js/menu-desk.js',
  './js/menu-drinks.js',
  './js/menu-read.js',
  './js/ui-menu.js',
  './js/ui-import.js',
  './js/data-levels.js',
  './js/levels.js',
  './js/ui-levels.js',
  './js/house-bar.js',
  './js/house-study.js',
  './js/oot-shift.js',
  './js/house-flow.js',
  './js/ui-nav.js',
  './js/app.js',
  './js/storage-alarm.js',
  './fonts/rye-400.woff2',
  './fonts/courier-prime-400.woff2',
  './fonts/courier-prime-700.woff2',
  './fonts/libre-franklin-var.woff2',
  './icons/icon.svg',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon-maskable-512.png',
  './icons/apple-touch-icon.png'
];

self.addEventListener('install', e => {
  /* cache:'reload' bypasses the HTTP cache so a new SW never precaches stale copies */
  e.waitUntil(caches.open(CACHE).then(c =>
    c.addAll(ASSETS.map(u => new Request(u, { cache: 'reload' })))));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      /* Cache Storage is per-ORIGIN, not per-scope. On zpullen98-gif.github.io every
         project page can see every other project's caches, so deleting everything
         that is not ours would wipe the offline shells of The Sommelier's Codex,
         First Light and Calendar For Life. Only ever reap our own prefix. */
      .then(keys => Promise.all(
        keys.filter(k => k.startsWith('ledger-') && k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('message', e => {
  if (e.data === 'SKIP_WAITING') self.skipWaiting();
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return; // external links pass through
  if (LedgerTeaching.handles(req)) {
    e.respondWith(LedgerTeaching.serve(req));
    return;
  }
  // Unknown teaching paths are network-only, never a query-insensitive shell
  // or sibling-cache lookup. Register a reviewed version to save it offline.
  if (LedgerTeaching.owns(req)) {
    e.respondWith(fetch(req));
    return;
  }
  e.respondWith(
    caches.match(req, { ignoreSearch: true }).then(hit =>
      hit || fetch(req).catch(() => (req.mode === 'navigate' ? caches.match('./index.html') : undefined))
    )
  );
});
