// What the app's server bundle pulls in. `next build` fails on a loader
// such as tsx wherever in the graph it sits, and the build is slow; this
// walks the same imports in a second.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';

const ROOT = path.resolve(import.meta.dirname, '..');
const APP = path.join(ROOT, 'apps/web/src');
const CODE = /\.(ts|tsx|mts|js|mjs|jsx)$/;
const TRIES = ['', '.ts', '.tsx', '.mjs', '.js', '/index.ts', '/index.tsx'];

const file = (base) => TRIES.map((t) => base + t).find((f) =>
  fs.existsSync(f) && fs.statSync(f).isFile());

const PACKAGES = new Map(fs.readdirSync(path.join(ROOT, 'packages'))
  .flatMap((d) => {
    const dir = path.join(ROOT, 'packages', d);
    const json = path.join(dir, 'package.json');
    if (!fs.existsSync(json)) return [];
    const p = JSON.parse(fs.readFileSync(json, 'utf8'));
    return [[p.name, { dir, exports: p.exports ?? {} }]];
  }));

function resolve(spec, from) {
  if (spec.startsWith('.')) return file(path.join(path.dirname(from), spec));
  if (spec.startsWith('@/')) return file(path.join(APP, spec.slice(2)));
  const [scope, name, ...rest] = spec.split('/');
  const p = PACKAGES.get(`${scope}/${name}`);
  if (!p) return undefined;
  const key = rest.length ? `./${rest.join('/')}` : '.';
  const to = p.exports[key] ?? (key === '.' ? './src/index.ts' : key);
  return file(path.join(p.dir, typeof to === 'string' ? to
    : to.import ?? to.default));
}

// a comment that starts a line, or ends one after a space
const COMMENTS = /^\s*\/\*[\s\S]*?\*\/|(^|\s)\/\/.*$/gm;
const STATIC = new RegExp(String.raw`^\s*(?:import|export)\s+(?!type\s)`
  + String.raw`(?:[\w*{}\s,$]+?\s+from\s+)?['"]([^'"\n]+)['"]`, 'gm');
// `typeof import()` is a type: nothing of it is bundled
const CALL = /(?<!typeof )(?<![\w.$'"`/])import\(\s*['"]([^'"\n]+)['"]/g;
/** Loaders that compile as they run: a bundler cannot take them. A tool
 * that needs one loads it at its own entry, never in a shared file. */
const LOADER = /^(tsx|jiti|ts-node|esbuild-register)(\/|$)/;
/** The same names taken by a road a bundler cannot follow. */
const HIDDEN = /createRequire|getBuiltinModule/;
const NAMED = /['"`](?:tsx|jiti|ts-node|esbuild-register)(?:\/[\w/.-]*)?['"`]/;

/** A tools module the bundle reaches has no folder of its own at load:
 * `next build` fails on it. */
const TOOL = /[\\/]tools[\\/].*\.mjs$/;
const AT_LOAD = /^(?:export\s+)?const\s[^;{]*?import\.meta\.dirname/m;
// a folder URL made into a path, wherever it stands: no folder resolves
// (seen failing `next build`; `.pathname` of one builds)
const FOLDER_URL = new RegExp(String.raw`fileURLToPath\(\s*new URL\(\s*['"]`
  + String.raw`(?:[./]+|[^'"]*\/)['"]\s*,\s*import\.meta\.url`);

function importsOf(f) {
  const text = fs.readFileSync(f, 'utf8').replace(COMMENTS, '$1');
  const specs = [STATIC, CALL].flatMap((re) =>
    [...text.matchAll(re)].map((m) => m[1]));
  if (HIDDEN.test(text) && NAMED.test(text)) specs.push('tsx (hidden)');
  return specs;
}

const walkApp = (from = APP) => walkFrom(
  fs.readdirSync(from, { recursive: true })
    .filter((f) => CODE.test(f) && !/\.test\./.test(f))
    .map((f) => path.join(from, f)));

function walkFrom(todo) {
  const via = new Map(todo.map((f) => [f, null]));
  const bad = [];
  const road = (f) => (via.get(f) ? [...road(via.get(f)), f] : [f])
    .map((x) => path.relative(ROOT, x));
  for (const f of todo) {
    for (const s of importsOf(f)) {
      if (LOADER.test(s) || s === 'tsx (hidden)') {
        bad.push(`${s}: ${road(f).join(' > ')}`);
      }
      const to = resolve(s, f);
      if (to && CODE.test(to) && !via.has(to)) {
        via.set(to, f);
        todo.push(to);
      }
    }
  }
  const atLoad = [...via.keys()].filter((f) => {
    if (!TOOL.test(f)) return false;
    const text = fs.readFileSync(f, 'utf8').replace(COMMENTS, '$1');
    return AT_LOAD.test(text) || FOLDER_URL.test(text);
  }).map((f) => road(f).join(' > '));
  return { bad, atLoad, seen: via.size,
    roadTo: (f) => via.has(path.join(ROOT, f))
      && road(path.join(ROOT, f)).join(' > ') };
}

test('the app\'s server graph holds no run-time loader', () => {
  const { bad, seen } = walkApp();
  assert.ok(seen > 300, `only ${seen} files were walked`);
  assert.deepEqual(bad, []);
});

test('no bundled tools module asks its folder as next build cannot', () => {
  // from the routes: what is only loaded by file address is not bundled
  assert.deepEqual(walkApp(path.join(APP, 'app')).atLoad, []);
});

// the picture workshop's screens are no part of a server page (seen
// failing `next build`): a talk loads the paid door by file address
test('a talk in the app does not bring the paid door with it', () => {
  const { roadTo } = walkFrom([path.join(ROOT,
    'tools/lib/talk-due.mjs')]);
  assert.equal(roadTo('tools/lib/claude-ask.mjs'), false);
  assert.equal(roadTo('tools/media-review.mjs'), false);
  assert.ok(roadTo('tools/lib/talk-points.mjs'));
});
