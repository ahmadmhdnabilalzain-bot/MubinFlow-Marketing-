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
const CALL = /(?<![\w.$'"`/])import\(\s*['"]([^'"\n]+)['"]/g;
/** Loaders that compile as they run: a bundler cannot take them. A tool
 * that needs one loads it at its own entry, never in a shared file. */
const LOADER = /^(tsx|jiti|ts-node|esbuild-register)(\/|$)/;
/** The same names taken by a road a bundler cannot follow. */
const HIDDEN = /createRequire|getBuiltinModule/;
const NAMED = /['"`](?:tsx|jiti|ts-node|esbuild-register)(?:\/[\w/.-]*)?['"`]/;

function importsOf(f) {
  const text = fs.readFileSync(f, 'utf8').replace(COMMENTS, '$1');
  const specs = [STATIC, CALL].flatMap((re) =>
    [...text.matchAll(re)].map((m) => m[1]));
  if (HIDDEN.test(text) && NAMED.test(text)) specs.push('tsx (hidden)');
  return specs;
}

function walkApp() {
  const todo = fs.readdirSync(APP, { recursive: true })
    .filter((f) => CODE.test(f) && !/\.test\./.test(f))
    .map((f) => path.join(APP, f));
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
  return { bad, seen: via.size };
}

test('the app\'s server graph holds no run-time loader', () => {
  const { bad, seen } = walkApp();
  assert.ok(seen > 300, `only ${seen} files were walked`);
  assert.deepEqual(bad, []);
});

/** The tools a bundled chat file may import: each needs nothing of where
 * it lies on disk. */
const LIGHT = ['turn-stop', 'chat-intake-job', 'talk-due', 'usage'];

/** The files Node loads by their address (`loadServer`). */
const nodeLoaded = (dir, names) => new Set(names.flatMap((f) => [
  ...fs.readFileSync(path.join(dir, f), 'utf8')
    .matchAll(/["'](chat[\w-]*)\.ts["']\)/g)].map((m) => `${m[1]}.ts`)));

/** Bundled chat files that pull a server-only tool into the app. */
const chatPulls = (read, names, loaded) => names.filter((f) =>
  !loaded.has(f)).flatMap((f) => [...read(f).matchAll(
  /^import (?!type)[^;]*?from\s+["'][./]*tools\/(?:lib\/)?([\w-]+)\.mjs/gms)]
  .filter((m) => !LIGHT.includes(m[1])).map((m) => `${f}: ${m[1]}`));

test('no bundled chat file pulls a server-only tool into the app', () => {
  const dir = path.join(APP, 'server');
  const names = fs.readdirSync(dir).filter((f) => /^chat.*\.ts$/.test(f));
  const read = (f) => fs.readFileSync(path.join(dir, f), 'utf8');
  const loaded = nodeLoaded(dir, fs.readdirSync(dir)
    .filter((f) => f.endsWith('.ts')));
  assert.ok(names.length > 8 && loaded.has('chat-desk-marks.ts'));
  assert.deepEqual(chatPulls(read, names, loaded), []);
  // it fails on the import that broke the build
  assert.deepEqual(chatPulls(() => 'import { markSent } from '
    + '"../../../../tools/lib/chat-settle.mjs";', ['chat.ts'], loaded),
  ['chat.ts: chat-settle']);
});
