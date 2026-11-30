import { expect, it } from 'vitest';
import { createWorkerHarness } from './offline-worker-test-harness';

it('checks the server on every opening and uses cached files when the version is current', async () => {
  const worker = createWorkerHarness();
  await worker.run('install');
  await worker.run('activate');
  const before = worker.requests.length;

  expect(await (await worker.run('fetch', worker.request('./')))?.text()).toBe('old page');
  expect(worker.requests.slice(before)).toHaveLength(1);
  expect(worker.requests.at(-1)).toContain('/blood/version.json?check=');
  expect(await (await worker.run('fetch', worker.request('assets/app.js', 'cors')))?.text()).toBe(
    'old code',
  );
  expect(worker.requests.slice(before)).toHaveLength(1);
  expect(worker.updates).toBe(0);

  worker.setOnline(false);
  expect(await (await worker.run('fetch', worker.request('./')))?.text()).toBe('old page');
  expect(await (await worker.run('fetch', worker.request('assets/app.js', 'cors')))?.text()).toBe(
    'old code',
  );
});

it('downloads a complete new version before showing it and keeps it available offline', async () => {
  const worker = createWorkerHarness();
  await worker.run('install');
  const next = worker.publish({ './': 'new page', 'assets/app.js': 'new code' });

  expect(await (await worker.run('fetch', worker.request('./')))?.text()).toBe('new page');
  expect(worker.updates).toBe(1);
  expect(worker.storage.has(`blood-static-${next.version}`)).toBe(true);
  worker.setOnline(false);
  expect(await (await worker.run('fetch', worker.request('./')))?.text()).toBe('new page');
  expect(await (await worker.run('fetch', worker.request('assets/app.js', 'cors')))?.text()).toBe(
    'new code',
  );
});

it('keeps the complete old version if an update is incomplete or has unexpected content', async () => {
  const worker = createWorkerHarness();
  await worker.run('install');
  const next = worker.publish({ './': 'new page', 'assets/app.js': 'new code' });
  worker.overrides.set('assets/app.js', 'wrong code');

  expect(await (await worker.run('fetch', worker.request('./')))?.text()).toBe('old page');
  expect(worker.storage.has(`blood-static-${next.version}`)).toBe(false);
  expect(worker.updates).toBe(0);
  worker.overrides.clear();
  expect(await (await worker.run('fetch', worker.request('./')))?.text()).toBe('new page');
  expect(worker.updates).toBe(1);
});

it('selects the matching files when the server returns to an earlier version', async () => {
  const worker = createWorkerHarness();
  await worker.run('install');
  worker.publish({ './': 'new page', 'assets/app.js': 'new code' });
  expect(await (await worker.run('fetch', worker.request('./')))?.text()).toBe('new page');

  worker.publish({ './': 'old page', 'assets/app.js': 'old code' });
  expect(await (await worker.run('fetch', worker.request('./')))?.text()).toBe('old page');
  expect(await (await worker.run('fetch', worker.request('assets/app.js', 'cors')))?.text()).toBe(
    'old code',
  );
});

it('repairs a cleared offline cache while the service worker remains active', async () => {
  const worker = createWorkerHarness();
  await worker.run('install');
  worker.storage.delete(`blood-static-${worker.initialVersion}`);
  const replies: boolean[] = [];

  await worker.run('message', {
    data: { type: 'PREPARE_OFFLINE' },
    ports: [{ postMessage: ({ ready }) => replies.push(ready) }],
  });

  expect(replies).toEqual([true]);
  worker.setOnline(false);
  expect(await (await worker.run('fetch', worker.request('./')))?.text()).toBe('old page');
});
