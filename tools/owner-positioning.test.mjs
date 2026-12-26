// The owner's own sentences about our products are kept, not loaded: no
// client order reads docs/owner-positioning.md.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { madeOrder } from './lib/made-order.mjs';
import { factsOf } from './lib/site-facts.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DOC = 'owner-positioning';
const SKIP = /^(node_modules|dist|coverage|tests?|e2e|\..*)$/;
const CODE = /\.(mjs|js|ts|tsx|json|ya?ml|sh)$/;
// the register lists every file of the repository and loads none
const LISTS = new Set(['org/rules-register.json']);

/** Every file under a folder; installed packages and links are not ours. */
const walk = (root, dir) => fs.readdirSync(path.join(root, dir),
  { withFileTypes: true }).flatMap((e) => {
  if (SKIP.test(e.name)) return [];
  const at = `${dir}/${e.name}`;
  if (e.isDirectory()) return walk(root, at);
  return e.isFile() ? [at] : [];
});

/** The files a client's order could run or load that name the document. */
const loaders = (root, roots) => roots.flatMap((top) => walk(root, top))
  .filter((f) => CODE.test(f) && !/\.test\./.test(f) && !LISTS.has(f)
    && fs.readFileSync(path.join(root, f), 'utf8').includes(DOC));

test('no code, setting or pack of a client road names the document', () => {
  assert.ok(fs.existsSync(path.join(ROOT, 'docs', `${DOC}.md`)));
  assert.deepEqual(loaders(ROOT, ['tools', 'apps', 'packages', 'org',
    'skills']), []);
});

test('a planted reader is found', () => {
  const dir = madeOrder().dir;
  fs.mkdirSync(path.join(dir, 'tools'));
  fs.writeFileSync(path.join(dir, 'tools/read.mjs'), `'docs/${DOC}.md';\n`);
  assert.deepEqual(loaders(dir, ['tools']), ['tools/read.mjs']);
});

test('a client site is told none of its sentences', () => {
  const said = fs.readFileSync(path.join(ROOT, 'docs', `${DOC}.md`), 'utf8')
    .split('\n').filter((l) => l.startsWith('- ')).map((l) => l.slice(2))
    .filter((l) => l.length > 40);
  assert.ok(said.length > 10);
  const told = JSON.stringify(factsOf(madeOrder().order));
  assert.deepEqual(said.filter((l) => told.includes(l)), []);
});
