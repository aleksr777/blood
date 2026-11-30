import { createHash } from 'node:crypto';
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const dist = join(root, 'dist');
const listFiles = (directory, prefix = '') =>
  readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const path = `${prefix}${entry.name}`;
    return entry.isDirectory() ? listFiles(join(directory, entry.name), `${path}/`) : [path];
  });

const files = listFiles(dist)
  .filter((file) => file !== 'sw.js' && file !== 'version.json')
  .sort();
const digest = createHash('sha256');
const hashes = {};
for (const file of files) {
  const content = readFileSync(join(dist, file));
  digest.update(file);
  digest.update(content);
  hashes[file === 'index.html' ? './' : file] = createHash('sha256').update(content).digest('hex');
}

const version = digest.digest('hex').slice(0, 16);
const cacheName = `blood-static-${version}`;
writeFileSync(join(dist, 'version.json'), JSON.stringify({ version, files: hashes }));
const worker = readFileSync(join(root, 'scripts/offline-worker.mjs'), 'utf8');
writeFileSync(
  join(dist, 'sw.js'),
  `const CACHE_NAME = ${JSON.stringify(cacheName)};\n` +
    `const FILE_HASHES = ${JSON.stringify(hashes)};\n` +
    worker,
);
console.log(`Prepared ${files.length} files for offline use (${cacheName}).`);
