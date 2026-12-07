/* global __PRECACHE_URLS__, __CACHE_VERSION__ */
/**
 * Rentfolio service worker.
 *
 * Template processed by `src/integrations/serviceWorker.ts` at build time, which replaces
 * `__PRECACHE_URLS__` and `__CACHE_VERSION__` and writes the result to `dist/sw.js`.
 *
 * Strategies:
 * - Pages (navigations and ClientRouter fetches): network first with a timeout, falling back to
 *   the precache and finally to the offline page.
 * - Hashed assets (`_astro/`): cache first (they are immutable).
 * - Everything else in scope: stale-while-revalidate.
 *
 * A new version waits until the page asks it to take over (`SKIP_WAITING`), so a session never
 * mixes HTML and assets from different deployments.
 */

/** @type {string[]} */
const PRECACHE_URLS = __PRECACHE_URLS__;
/** @type {string} */
const CACHE_VERSION = __CACHE_VERSION__;

const CACHE_PREFIX = 'rentfolio-';
const PRECACHE = `${CACHE_PREFIX}precache-${CACHE_VERSION}`;
const RUNTIME = `${CACHE_PREFIX}runtime-${CACHE_VERSION}`;
const SCOPE_PATH = new URL(self.registration.scope).pathname;
const OFFLINE_URL = `${SCOPE_PATH}offline/`;
const NETWORK_TIMEOUT_MS = 4000;

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(PRECACHE)
      // `cache: 'reload'` bypasses the HTTP cache so the precache never stores stale files.
      .then((cache) =>
        cache.addAll(PRECACHE_URLS.map((url) => new Request(url, { cache: 'reload' }))),
      ),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();
      await Promise.all(
        keys
          .filter((key) => key.startsWith(CACHE_PREFIX) && key !== PRECACHE && key !== RUNTIME)
          .map((key) => caches.delete(key)),
      );
      if (self.registration.navigationPreload) await self.registration.navigationPreload.enable();
      await self.clients.claim();
    })(),
  );
});

self.addEventListener('message', (event) => {
  if (event.data?.type === 'SKIP_WAITING') self.skipWaiting();
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin || !url.pathname.startsWith(SCOPE_PATH)) return;
  if (url.pathname === `${SCOPE_PATH}sw.js`) return;

  if (isPageRequest(request)) {
    event.respondWith(networkFirst(event));
  } else if (url.pathname.startsWith(`${SCOPE_PATH}_astro/`)) {
    event.respondWith(cacheFirst(request));
  } else {
    event.respondWith(staleWhileRevalidate(event));
  }
});

/** @param {Request} request */
function isPageRequest(request) {
  return request.mode === 'navigate' || (request.headers.get('accept') ?? '').includes('text/html');
}

/**
 * Looks a page up in the precache. Query strings are ignored (the calculator stores its state in
 * the URL) and `/path` is also tried as `/path/`.
 *
 * @param {Request} request
 */
async function matchPage(request) {
  const cache = await caches.open(PRECACHE);
  const options = { ignoreSearch: true };
  const match = await cache.match(request, options);
  if (match) return match;
  const url = new URL(request.url);
  if (url.pathname.endsWith('/') || /\.[a-z0-9]+$/i.test(url.pathname)) return undefined;
  return cache.match(`${url.pathname}/`, options);
}

/** @param {FetchEvent} event */
async function networkFirst(event) {
  const { request } = event;
  const network = (async () => (await event.preloadResponse) ?? fetch(request))();
  // Avoid unhandled rejections when the timeout wins the race.
  network.catch(() => undefined);

  const cached = await matchPage(request);
  try {
    if (!cached) return await network;
    return await Promise.race([
      network,
      new Promise((resolve) => setTimeout(() => resolve(cached), NETWORK_TIMEOUT_MS)),
    ]);
  } catch {
    return cached ?? (await caches.match(OFFLINE_URL)) ?? Response.error();
  }
}

/** @param {Request} request */
async function cacheFirst(request) {
  const cached = await caches.match(request);
  if (cached) return cached;
  const response = await fetch(request);
  if (response.ok) {
    const cache = await caches.open(RUNTIME);
    await cache.put(request, response.clone());
  }
  return response;
}

/** @param {FetchEvent} event */
async function staleWhileRevalidate(event) {
  const { request } = event;
  const cached = await caches.match(request, { ignoreSearch: true });
  const update = fetch(request).then(async (response) => {
    if (response.ok) {
      const cache = await caches.open(RUNTIME);
      await cache.put(request, response.clone());
    }
    return response;
  });
  if (cached) {
    event.waitUntil(update.catch(() => undefined));
    return cached;
  }
  return update;
}
