// 우당탕 썰매단 (vite.config.ts homeScreenApp이 만든 파일)
const CACHE = 'sled-d9196d6933d8';
const KEEP = ["./index.html","./icons/favicon-32.png","./icons/favicon-48.png","./icons/apple-touch-icon-180.png","./icons/icon-192.png","./icons/icon-512.png","./icons/icon-maskable-512.png","./manifest.webmanifest"];
const PAGE = './index.html';
self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(KEEP.map((u) => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith('sled-') && k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
async function page(e) {
  const c = await caches.open(CACHE);
  const saved = await c.match(PAGE);
  const net = fetch(PAGE, { cache: 'no-cache' }).then(async (r) => {
    if (r.ok) await c.put(PAGE, r.clone());
    return r;
  });
  if (!saved) return net;
  e.waitUntil(net.catch(() => undefined));
  const late = new Promise((r) => setTimeout(() => r(saved), 2500));
  return Promise.race([net.then((r) => (r.ok ? r : saved)), late]).catch(() => saved);
}
self.addEventListener('fetch', (e) => {
  const q = e.request;
  const u = new URL(q.url);
  if (q.method !== 'GET' || !u.href.startsWith(self.registration.scope) || u.pathname.endsWith('/version.txt')) return;
  if (q.mode === 'navigate') {
    const own = u.href.slice(self.registration.scope.length).split(/[?#]/)[0];
    if (own === '' || own === 'index.html') e.respondWith(page(e));
    return;
  }
  e.respondWith(caches.match(q, { ignoreSearch: true }).then((hit) => hit || fetch(q)));
});
