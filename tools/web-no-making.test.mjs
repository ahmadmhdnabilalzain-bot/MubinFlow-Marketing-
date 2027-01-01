// The web app reads the order's words for a ruling: what that module takes
// from tools/ must bring no making tool with it, or the app does not build.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const MAKING = /^tools\/lib\/(order-context|visual-flow|make-)[^/]*\.mjs$/;
const NAMED = /(?:from\s+|\bimport\s*\(\s*|^import\s+)['"](\.[^'"\n]+)['"]/gm;

const name = (f) => path.relative(ROOT, f).split(path.sep).join('/');
const namedIn = (f) => [...fs.readFileSync(f, 'utf8').matchAll(NAMED)]
  .map((m) => path.resolve(path.dirname(f), m[1]))
  .filter((to) => fs.existsSync(to) && fs.statSync(to).isFile());

test('the order words reach no making tool', () => {
  const entry = path.join(ROOT, 'packages/host-prod/src/order-words.ts');
  const seen = new Set(namedIn(entry));
  // the held order is the one thing taken: an empty walk proves nothing
  assert.ok([...seen].map(name).includes('tools/lib/order-words-held.mjs'),
    [...seen].map(name).join());
  for (const f of seen) namedIn(f).forEach((to) => seen.add(to));
  assert.deepEqual([...seen].map(name).filter((f) => MAKING.test(f)), []);
});
