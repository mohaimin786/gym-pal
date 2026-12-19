/*
  Forkbell's service worker. It keeps a copy of the app on the device, so the app opens quickly, works in a gym
  with no signal, and runs as an installed app. Pages still come from the network first, so every visit with
  a connection shows the latest version.
  The build (vite.config.ts) fills in VERSION and FILES, the app's built files, so each deploy installs a
  fresh copy. Requests to other sites (Google sign-in, Firebase) are never touched.
*/
const VERSION = 'dev';
const FILES = [];

const PREFIX = 'gympal-';
const CACHE = `${PREFIX}${VERSION}`;
const OTHER = `${PREFIX}other`; // the home page, pictures and other files saved as they are used
const SHELL = '/app/';
const STAMP = '/.gympal-installed';
const WAIT = 3500; // how long to wait for a slow network before showing the saved copy
const SAVED = new Set(FILES);

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    // a file that fails to load does not stop the install: it is fetched again when it is needed
    await Promise.all([SHELL, ...FILES].map((url) => cache.add(new Request(url, { cache: 'reload' })).catch(() => {})));
    await cache.put(STAMP, new Response(String(Date.now())));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    // keep the newest older copy as well, for a page still open on it, and delete the rest
    const old = (await caches.keys()).filter((n) => n.startsWith(PREFIX) && n !== CACHE && n !== OTHER);
    const dated = await Promise.all(old.map(async (n) => {
      const r = await (await caches.open(n)).match(STAMP);
      return [n, r ? Number(await r.text()) : 0];
    }));
    dated.sort((a, b) => b[1] - a[1]);
    await Promise.all(dated.slice(1).map(([n]) => caches.delete(n)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET' || req.headers.has('range')) return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname === '/sw.js' || url.pathname.endsWith('.apk') || url.pathname.startsWith('/.well-known/')) return;
  if (req.destination === 'video' || req.destination === 'audio') return;

  if (req.mode === 'navigate') {
    // every app page is the same file, saved once as /app/
    const inApp = url.pathname === '/app' || url.pathname.startsWith('/app/');
    event.respondWith(networkFirst(event, inApp ? SHELL : url.pathname, inApp ? CACHE : OTHER));
  } else if (url.pathname.startsWith('/_app/') || SAVED.has(url.pathname)) {
    // this build's own files, saved at install; those in /_app/ have a fingerprint in their names and never change
    event.respondWith(cacheFirst(req));
  } else {
    event.respondWith(networkFirst(event, url.pathname + url.search, OTHER));
  }
});

// a host may add Vary: Origin or Accept-Encoding; the saved copy is the same file either way
const ANY = { ignoreVary: true };
const usable = (res) => res && res.ok && res.type === 'basic' && !res.redirected;

/** the saved copy: from the given cache first (caches.match alone would find the oldest copy first, which can be
    an earlier version's), then from any other, such as the copy kept for a page still open on the last version */
async function saved(key, cacheName) {
  return (await (await caches.open(cacheName)).match(key, ANY)) || caches.match(key, ANY);
}

async function networkFirst(event, key, cacheName) {
  const net = fetch(event.request).then(async (res) => {
    if (usable(res)) await (await caches.open(cacheName)).put(key, res.clone());
    return res;
  });
  event.waitUntil(net.catch(() => {}));
  try {
    const first = await Promise.race([net, new Promise((r) => setTimeout(r, WAIT))]);
    if (first) return first;
    return (await saved(key, cacheName)) || (await net);
  } catch {
    return (await saved(key, cacheName)) || Response.error();
  }
}

async function cacheFirst(req) {
  const hit = await saved(req, CACHE);
  if (hit) return hit;
  const res = await fetch(req);
  if (usable(res)) await (await caches.open(CACHE)).put(req, res.clone());
  return res;
}
