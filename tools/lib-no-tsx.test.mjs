// The web app's bundler and the packages cannot take a TypeScript loader
// in: no file of tools/lib that they reach imports tsx.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const LIB = path.join(ROOT, 'tools', 'lib') + path.sep;
// `scripts` are run by hand with node, never bundled
const SKIP = new Set(['node_modules', '.next', 'tests', 'dist', 'scripts']);
const NAMED = /(?:\bfrom\s+|\bimport\s*\(\s*|^import\s+)['"]([^'"\n]+)['"]/gm;

const sources = (dir) => fs.readdirSync(dir, { withFileTypes: true })
  .flatMap((e) => {
    if (SKIP.has(e.name)) return [];
    const at = path.join(dir, e.name);
    if (e.isDirectory()) return sources(at);
    return /\.(tsx?|mjs)$/.test(e.name) ? [at] : [];
  });

const imported = (file) => [...fs.readFileSync(file, 'utf8')
  .matchAll(NAMED)].map((m) => m[1]);

const libOf = (file, name) => {
  const at = name.startsWith('.') && path.resolve(path.dirname(file), name);
  return at && at.startsWith(LIB) && fs.existsSync(at) ? at : undefined;
};

const roots = () => [path.join(ROOT, 'apps', 'web'),
  ...fs.readdirSync(path.join(ROOT, 'packages'))
    .map((p) => path.join(ROOT, 'packages', p, 'src'))]
  .filter((dir) => fs.existsSync(dir)).flatMap(sources);

/** Each lib file the app and the packages reach, with who imports it. */
function reached() {
  const seen = new Map();
  const queue = roots();
  for (let i = 0; i < queue.length; i += 1) {
    for (const name of imported(queue[i])) {
      const at = libOf(queue[i], name);
      if (!at || seen.has(at)) continue;
      seen.set(at, queue[i]);
      queue.push(at);
    }
  }
  return seen;
}

test('no lib file the web app or a package reaches imports tsx', () => {
  const seen = reached();
  assert.ok(seen.size > 0, 'the walk reached nothing');
  const chain = (f) => (seen.has(f) ? [...chain(seen.get(f)), f] : [f]);
  const bad = [...seen.keys()].filter((f) => imported(f)
    .some((n) => n === 'tsx' || n.startsWith('tsx/')))
    .map((f) => chain(f).map((x) => path.relative(ROOT, x)).join(' > '));
  assert.deepEqual(bad, []);
});
