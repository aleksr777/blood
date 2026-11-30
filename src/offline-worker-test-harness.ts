import { createHash, webcrypto } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

const root = 'https://example.test/blood/';
const hash = (value: string) => createHash('sha256').update(value).digest('hex');
const source = readFileSync(new URL('../scripts/offline-worker.mjs', import.meta.url), 'utf8');

type RequestStub = { url: string; method: string; mode: string };
type WorkerEvent = {
  request?: RequestStub;
  data?: { type: string };
  ports?: Array<{ postMessage: (value: { ready: boolean }) => void }>;
};

type CacheStub = {
  match: (key: string | RequestStub) => Promise<Response | undefined>;
  put: (key: string, response: Response) => Promise<void>;
};

export const createWorkerHarness = () => {
  const listeners = new Map<string, (event: unknown) => void>();
  const storage = new Map<string, Map<string, Response>>();
  const requests: string[] = [];
  const files = new Map<string, string>();
  const overrides = new Map<string, string>();
  let online = true;
  let manifest: { version: string; files: Record<string, string> };
  let updates = 0;

  const publish = (contents: Record<string, string>) => {
    files.clear();
    for (const [path, content] of Object.entries(contents)) files.set(path, content);
    const hashes = Object.fromEntries([...files].map(([path, content]) => [path, hash(content)]));
    manifest = { version: hash(JSON.stringify(hashes)).slice(0, 16), files: hashes };
    return manifest;
  };
  const initial = publish({ './': 'old page', 'assets/app.js': 'old code' });
  const cacheStorage = {
    keys: async () => [...storage.keys()],
    delete: async (name: string) => storage.delete(name),
    open: async (name: string): Promise<CacheStub> => {
      if (!storage.has(name)) storage.set(name, new Map());
      const entries = storage.get(name)!;
      return {
        match: async (key) =>
          entries.get((typeof key === 'string' ? key : key.url).split('?')[0])?.clone(),
        put: async (key, response) => {
          entries.set(key, response.clone());
        },
      };
    },
  };
  runInNewContext(
    `const CACHE_NAME = 'blood-static-${initial.version}'; const FILE_HASHES = ${JSON.stringify(initial.files)};\n${source}`,
    {
      URL,
      Response,
      AbortController,
      setTimeout,
      clearTimeout,
      crypto: webcrypto,
      caches: cacheStorage,
      fetch: async (input: string | RequestStub) => {
        const url = typeof input === 'string' ? input : input.url;
        requests.push(url);
        if (!online) throw new Error('Network is disconnected');
        const path = url.split('?')[0].slice(root.length) || './';
        if (path === 'version.json') return new Response(JSON.stringify(manifest));
        const content = overrides.get(path) ?? files.get(path);
        return new Response(content ?? 'missing', { status: content === undefined ? 404 : 200 });
      },
      self: {
        registration: {
          scope: root,
          update: async () => {
            updates += 1;
          },
        },
        location: { origin: 'https://example.test' },
        clients: { claim: async () => undefined },
        skipWaiting: async () => undefined,
        addEventListener: (name: string, listener: (event: unknown) => void) => {
          listeners.set(name, listener);
        },
      },
    },
  );

  const run = async (name: string, event: WorkerEvent = {}) => {
    let response: Promise<Response> | undefined;
    const pending: Promise<unknown>[] = [];
    listeners.get(name)?.({
      ...event,
      waitUntil: (promise: Promise<unknown>) => pending.push(promise),
      respondWith: (promise: Promise<Response>) => {
        response = promise;
      },
    });
    const result = await response;
    await Promise.all(pending);
    return result;
  };
  const request = (path: string, mode = 'navigate') => ({
    request: { url: new URL(path, root).href, method: 'GET', mode },
  });
  return {
    run,
    request,
    publish,
    requests,
    storage,
    overrides,
    setOnline: (value: boolean) => {
      online = value;
    },
    get updates() {
      return updates;
    },
    get initialVersion() {
      return initial.version;
    },
  };
};
