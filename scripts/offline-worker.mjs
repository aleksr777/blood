/* global CACHE_NAME, FILE_HASHES */
const CACHE_PREFIX = 'blood-static-';
const APP_ROOT = self.registration.scope;
const COMPLETE_URL = new URL('__complete', APP_ROOT).href;
const VERSION_URL = new URL('version.json', APP_ROOT);
const SETTINGS_CACHE = 'blood-offline-settings';
const SELECTED_URL = new URL('__selected', APP_ROOT).href;

const getSelectedVersion = async () => {
  const cache = await caches.open(SETTINGS_CACHE);
  const response = await cache.match(SELECTED_URL);
  return response?.text();
};

const selectVersion = async (name) => {
  const cache = await caches.open(SETTINGS_CACHE);
  await cache.put(SELECTED_URL, new Response(name));
};

const fetchWithTimeout = async (url, timeout, readResponse) => {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeout);
  try {
    const response = await fetch(url, { cache: 'no-store', signal: controller.signal });
    return await readResponse(response);
  } finally {
    clearTimeout(timer);
  }
};

const validFiles = (files) =>
  files &&
  typeof files === 'object' &&
  !Array.isArray(files) &&
  Object.prototype.hasOwnProperty.call(files, './') &&
  Object.entries(files).every(
    ([path, hash]) =>
      (path === './' ||
        (/^[a-zA-Z0-9][a-zA-Z0-9._/-]*$/.test(path) &&
          path.split('/').every((part) => part !== '.' && part !== '..' && part !== ''))) &&
      typeof hash === 'string' &&
      /^[a-f0-9]{64}$/.test(hash),
  );

const getServerVersion = async () => {
  const url = new URL(VERSION_URL);
  url.searchParams.set('check', Date.now().toString());
  const manifest = await fetchWithTimeout(url.href, 5000, (response) => {
    if (!response.ok) throw new Error('Version check failed');
    return response.json();
  });
  if (!/^[a-f0-9]{16}$/.test(manifest?.version) || !validFiles(manifest.files))
    throw new Error('Invalid version manifest');
  return manifest;
};

const getCompleteCache = async (name, files) => {
  if (!(await caches.keys()).includes(name)) return undefined;
  const cache = await caches.open(name);
  if (!(await cache.match(COMPLETE_URL))) return undefined;
  const entries = await Promise.all(
    Object.keys(files).map((path) => cache.match(new URL(path, APP_ROOT).href)),
  );
  return entries.every(Boolean) ? cache : undefined;
};

const downloadFile = async (path, expectedHash, version, timeout) => {
  const url = new URL(path, APP_ROOT);
  url.searchParams.set('build', version);
  const { response, bytes } = await fetchWithTimeout(url.href, timeout, async (result) => {
    if (!result.ok) throw new Error(`Could not download ${path}`);
    return { response: result, bytes: await result.clone().arrayBuffer() };
  });
  const digest = await crypto.subtle.digest('SHA-256', bytes);
  const actualHash = Array.from(new Uint8Array(digest), (byte) =>
    byte.toString(16).padStart(2, '0'),
  ).join('');
  if (actualHash !== expectedHash) throw new Error(`Unexpected content for ${path}`);
  return [new URL(path, APP_ROOT).href, response];
};

const prepareCache = async (version, files, timeout = 15000) => {
  const name = `${CACHE_PREFIX}${version}`;
  const existing = await getCompleteCache(name, files);
  if (existing) return existing;
  // Download and verify everything before exposing a new page from this cache.
  const downloaded = await Promise.all(
    Object.entries(files).map(([path, hash]) => downloadFile(path, hash, version, timeout)),
  );
  const cache = await caches.open(name);
  try {
    for (const [url, response] of downloaded.filter(([url]) => url !== APP_ROOT))
      await cache.put(url, response);
    const page = downloaded.find(([url]) => url === APP_ROOT);
    await cache.put(page[0], page[1]);
    await cache.put(COMPLETE_URL, new Response(version));
    return cache;
  } catch (error) {
    await caches.delete(name);
    throw error;
  }
};

const findCachedResponse = async (request) => {
  const names = (await caches.keys()).filter((name) => name.startsWith(CACHE_PREFIX)).reverse();
  const selected = await getSelectedVersion();
  if (names.includes(selected)) names.unshift(names.splice(names.indexOf(selected), 1)[0]);
  for (const name of names) {
    const cache = await caches.open(name);
    const cached = await cache.match(request, { ignoreSearch: true });
    if (cached) return cached;
    if (request.mode === 'navigate') {
      const page = await cache.match(APP_ROOT);
      if (page) return page;
    }
  }
  return undefined;
};

const loadNavigation = async (request) => {
  try {
    const manifest = await getServerVersion();
    const cache = await prepareCache(manifest.version, manifest.files);
    const response = await cache.match(APP_ROOT);
    await selectVersion(`${CACHE_PREFIX}${manifest.version}`);
    return { response, updated: `${CACHE_PREFIX}${manifest.version}` !== CACHE_NAME };
  } catch {
    const cached = await findCachedResponse(request);
    if (cached) return { response: cached, updated: false };
    return { response: await fetch(request, { cache: 'no-store' }), updated: false };
  }
};

self.addEventListener('install', (event) => {
  event.waitUntil(
    prepareCache(CACHE_NAME.slice(CACHE_PREFIX.length), FILE_HASHES, 60000).then(() =>
      self.skipWaiting(),
    ),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then(async (names) => {
      const versions = names.filter((name) => name.startsWith(CACHE_PREFIX));
      const selected = await getSelectedVersion();
      if (!selected) await selectVersion(CACHE_NAME);
      const previous = versions.filter((name) => name !== CACHE_NAME && name !== selected);
      const keep = new Set([CACHE_NAME, selected, previous[previous.length - 1]]);
      await Promise.all(
        versions.filter((name) => !keep.has(name)).map((name) => caches.delete(name)),
      );
      await self.clients.claim();
    }),
  );
});

self.addEventListener('message', (event) => {
  if (event.data?.type !== 'PREPARE_OFFLINE' || !event.ports?.[0]) return;
  const port = event.ports[0];
  event.waitUntil(
    prepareCache(CACHE_NAME.slice(CACHE_PREFIX.length), FILE_HASHES, 60000).then(
      () => port.postMessage({ ready: true }),
      () => port.postMessage({ ready: false }),
    ),
  );
});

self.addEventListener('fetch', (event) => {
  const request = event.request;
  const url = new URL(request.url);
  if (
    request.method !== 'GET' ||
    url.origin !== self.location.origin ||
    !url.href.startsWith(APP_ROOT)
  )
    return;

  if (request.mode === 'navigate') {
    const navigation = loadNavigation(request);
    event.respondWith(navigation.then(({ response }) => response));
    event.waitUntil(
      navigation
        .then(({ updated }) => updated && self.registration.update())
        .catch(() => undefined),
    );
    return;
  }

  event.respondWith(
    findCachedResponse(request).then((cached) => cached ?? fetch(request, { cache: 'no-store' })),
  );
});
