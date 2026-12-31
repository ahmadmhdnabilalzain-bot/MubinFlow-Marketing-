import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

// LEDGER 4mk: no seat names gemini-4-carbon; only the price tables
// keep its rows (history).
const NAME = 'gemini-4-carbon';
const ALLOWED = new Set(['tools/lib/usage-prices.json',
  'packages/media-gen/src/prices-google-text.ts',
  'packages/viewer-av/src/source.ts', 'org/rules-register.json']);
const SKIP = new Set(['node_modules', '.cache', 'dist', '.git', '.next']);

function walk(dir, out) {
  if (!fs.existsSync(dir)) return out;
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (SKIP.has(e.name)) continue;
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, out);
    else out.push(p);
  }
  return out;
}

export function carbonFiles(root = '.') {
  const dirs = ['tools', 'org', 'agents', 'apps'];
  for (const p of fs.readdirSync(path.join(root, 'packages'))) {
    dirs.push(path.join('packages', p, 'src'));
  }
  return dirs.flatMap((d) => walk(path.join(root, d), []))
    .map((f) => path.relative(root, f))
    .filter((f) => !/\.test\.(mjs|ts)$/.test(f) && !ALLOWED.has(f))
    .filter((f) => fs.readFileSync(f, 'utf8').includes(NAME));
}

test('no seat or code names gemini-4-carbon (4mk)', () => {
  assert.deepEqual(carbonFiles(), []);
});
