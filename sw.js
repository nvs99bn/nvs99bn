// Cache only same-origin public assets. Forms, API responses and questions stay out.
const prefix = 'vsean-' + self.registration.scope;
const version = prefix + '-21';
const base = new URL(self.registration.scope);
const essentials = [
  './',
  'favicon.ico',
  'assets/dawn/app-192.png',
  'checkout-retries',
  'eventbridge-billing',
  'hr-payroll',
  'internal-chat',
  'manufacturing',
  'mcp-permissions',
  'platform-sync',
  'ticket-workflow',
  'vietnamese-search',
  'assets/fonts/be-vietnam-pro-latin-400-normal.woff2',
  'assets/fonts/be-vietnam-pro-latin-600-normal.woff2',
  'assets/fonts/be-vietnam-pro-vietnamese-400-normal.woff2',
  'assets/fonts/be-vietnam-pro-vietnamese-600-normal.woff2',
  'assets/fonts/manrope-latin-670-normal.woff2',
  'assets/fonts/manrope-latin-760-normal.woff2',
  'assets/fonts/manrope-vietnamese-670-normal.woff2',
  'assets/fonts/manrope-vietnamese-760-normal.woff2',
  'assets/fonts/manrope-latin-wght-normal.woff2',
  'assets/fonts/manrope-vietnamese-wght-normal.woff2',
  'assets/dawn/light-signature.gif',
  'assets/dawn/light-wordmark.svg',
  'assets/dawn/light-mark.svg',
  'assets/dawn/dark-signature.gif',
  'assets/dawn/dark-wordmark.svg',
  'assets/dawn/dark-mark.svg',
  'overview',
  'card',
  'card.css',
  'card.js?v=3',
  'portfolio.js?v=9',
  'VSean-QR.png',
  'VSean.vcf',
  'theme.js?v=19',
  'overview.js?v=3',
  'overview.css?v=3',
  'portfolio.js?v=7',
  'work.json',
  'dawn.js?v=6',
  'dawn.css?v=6',
  'type.css?v=2',
  'language.js?v=8',
  'language.js?v=9',
  'vi.js?v=8',
  'icons.css',
  'studio-loader.js',
  'sculpture.js',
  'desk.js',
  'lab.js',
  'message.js?v=8',
  'journey.js',
  'VSean-CV.pdf',
  'assets/dawn/desk.webp',
  'notes.css',
  'site.webmanifest',
];
self.addEventListener('install', (event) =>
  event.waitUntil(
    (async () => {
      const cache = await caches.open(version);
      await cache.addAll(
        essentials.map((path) => new Request(new URL(path, base), { cache: 'reload' })),
      );
      await self.skipWaiting();
    })(),
  ),
);
self.addEventListener('activate', (event) =>
  event.waitUntil(
    (async () => {
      for (const name of await caches.keys())
        if (name.startsWith(prefix) && name !== version) await caches.delete(name);
      await self.clients.claim();
    })(),
  ),
);
self.addEventListener('fetch', (event) => {
  const req = event.request,
    url = new URL(req.url);
  if (
    req.method !== 'GET' ||
    !url.href.startsWith(base.href) ||
    url.pathname.slice(base.pathname.length).startsWith('api/') ||
    req.headers.has('range')
  )
    return;
  event.respondWith(
    (async () => {
      const cache = await caches.open(version);
      try {
        const overview = /^overview(?:\.html|\.css|\.js)?$/.test(
          url.pathname.slice(base.pathname.length),
        );
        const res = await fetch(req, overview ? { cache: 'no-cache' } : undefined);
        if (
          (!url.search || /^\?v=\d+$/.test(url.search)) &&
          res.ok &&
          !res.redirected &&
          !res.headers.get('Cache-Control')?.includes('no-store')
        ) {
          try {
            await cache.put(req, res.clone());
          } catch {}
        }
        return res;
      } catch {
        const hit = (await cache.match(req)) || (await cache.match(req, { ignoreSearch: true }));
        if (hit) return hit;
        if (req.mode === 'navigate') return (await cache.match('./')) || Response.error();
        return Response.error();
      }
    })(),
  );
});
