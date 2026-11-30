const appRoot = new URL(import.meta.env.BASE_URL, window.location.origin).href;

const hasCachedPage = async () => {
  const names = (await caches.keys()).filter((name) => name.startsWith('blood-static-'));
  for (const name of names) {
    const cache = await caches.open(name);
    if (await cache.match(appRoot)) return true;
  }
  return false;
};

const repairCache = (worker: ServiceWorker) =>
  new Promise<boolean>((resolve) => {
    const channel = new MessageChannel();
    const finish = (ready: boolean) => {
      window.clearTimeout(timer);
      channel.port1.close();
      resolve(ready);
    };
    const timer = window.setTimeout(() => finish(false), 70000);
    channel.port1.onmessage = (event: MessageEvent<{ ready?: boolean }>) =>
      finish(event.data?.ready === true);
    try {
      worker.postMessage({ type: 'PREPARE_OFFLINE' }, [channel.port2]);
    } catch {
      finish(false);
    }
  });

export const ensureOfflineReady = async (registration: ServiceWorkerRegistration) => {
  if (await hasCachedPage()) return true;
  return registration.active ? repairCache(registration.active) : false;
};
