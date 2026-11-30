import { afterEach, expect, it, vi } from 'vitest';

class ReplyChannel {
  port1 = { onmessage: null as null | ((event: { data: { ready: boolean } }) => void), close() {} };
  port2 = {
    reply: (ready: boolean) => this.port1.onmessage?.({ data: { ready } }),
  };
}

afterEach(() => vi.unstubAllGlobals());

it('recognizes an already cached page without requesting a new download', async () => {
  vi.stubGlobal('window', { location: { origin: 'https://example.test' } });
  vi.stubGlobal('caches', {
    keys: async () => ['blood-static-current'],
    open: async () => ({ match: async () => new Response('cached page') }),
  });
  const { ensureOfflineReady } = await import('./offline-readiness');
  const postMessage = vi.fn();

  expect(
    await ensureOfflineReady({ active: { postMessage } } as unknown as ServiceWorkerRegistration),
  ).toBe(true);
  expect(postMessage).not.toHaveBeenCalled();
});

it('repairs a missing page through the active service worker before reporting readiness', async () => {
  vi.stubGlobal('window', {
    location: { origin: 'https://example.test' },
    setTimeout,
    clearTimeout,
  });
  vi.stubGlobal('caches', { keys: async () => [] });
  vi.stubGlobal('MessageChannel', ReplyChannel);
  const { ensureOfflineReady } = await import('./offline-readiness');
  const postMessage = vi.fn((_message: unknown, ports: ReplyChannel['port2'][]) => {
    ports[0].reply(true);
  });

  expect(
    await ensureOfflineReady({ active: { postMessage } } as unknown as ServiceWorkerRegistration),
  ).toBe(true);
  expect(postMessage).toHaveBeenCalledWith({ type: 'PREPARE_OFFLINE' }, [expect.anything()]);
});
