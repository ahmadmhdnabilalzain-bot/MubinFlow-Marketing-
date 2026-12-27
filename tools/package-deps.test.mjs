// A production install holds `dependencies` only: whatever a package's
// src/ loads at run time is listed there, or the program dies at start.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
// `import type` and `export type` are erased: they load nothing
const LOADS = new RegExp('(?:^|\\n)\\s*(?:import|export)(?!\\s+type\\b)'
  + '(?:[^;\'"]*?\\bfrom)?\\s*[\'"]([^\'"]+)[\'"]'
  + '|\\bimport\\(\\s*[\'"]([^\'"]+)[\'"]\\s*\\)(?!\\.)', 'g');

export const nameOf = (spec) => (/^(\.|\/|node:|@\/|#)/.test(spec) ? ''
  : spec.split('/').slice(0, spec.startsWith('@') ? 2 : 1).join('/'));

const files = (dir) => (!fs.existsSync(dir) ? []
  : fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const at = path.join(dir, e.name);
    if (e.isDirectory()) return files(at);
    return /\.(m?[jt]sx?)$/.test(e.name) && !/\.(test|d)\./.test(e.name)
      ? [at] : [];
  }));

/** `src/` imports of the package at `dir` that `dependencies` lacks. */
export function unlisted(dir) {
  const at = path.join(dir, 'package.json');
  if (!fs.existsSync(at)) return [];
  const p = JSON.parse(fs.readFileSync(at, 'utf8'));
  const has = new Set([p.name, ...Object.keys(p.dependencies ?? {}),
    ...Object.keys(p.peerDependencies ?? {}),
    ...Object.keys(p.optionalDependencies ?? {})]);
  return files(path.join(dir, 'src')).flatMap((f) => [
    ...fs.readFileSync(f, 'utf8').matchAll(LOADS)]
    .map((m) => nameOf(m[1] ?? m[2])).filter((n) => n && !has.has(n))
    .map((n) => `${path.relative(ROOT, f)}: ${n}`));
}

// the programs a production install runs, and all they depend on
const RUN = ['apps/web', 'packages/host-prod', 'packages/runner',
  'packages/worker-service'];

function installed() {
  const all = new Map(['packages', 'apps'].flatMap((top) => fs.readdirSync(
    path.join(ROOT, top)).map((n) => path.join(ROOT, top, n))
    .filter((d) => fs.existsSync(path.join(d, 'package.json')))
    .map((d) => {
      const p = JSON.parse(fs.readFileSync(path.join(d, 'package.json')));
      return [p.name, { d, deps: Object.keys(p.dependencies ?? {}) }];
    })));
  const seen = new Map();
  const walk = (name) => {
    const got = all.get(name);
    if (!got || seen.has(name)) return;
    seen.set(name, got.d);
    got.deps.forEach(walk);
  };
  for (const [name, { d }] of all) {
    if (RUN.includes(path.relative(ROOT, d))) walk(name);
  }
  return [...seen.values()];
}

test('every installed package lists what its src/ loads', () => {
  const dirs = installed();
  assert.ok(dirs.length > RUN.length, 'no dependency was walked');
  assert.deepEqual([...new Set(dirs.flatMap(unlisted))].sort(), []);
});

test('a planted dev-only import is found; a type import is not', (t) => {
  const dir = fs.mkdtempSync(path.join(ROOT, 'packages', '.planted-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  fs.mkdirSync(path.join(dir, 'src'));
  fs.writeFileSync(path.join(dir, 'package.json'), JSON.stringify({
    name: 'planted', devDependencies: { left: '1' } }));
  fs.writeFileSync(path.join(dir, 'src', 'a.ts'),
    'import { x } from "left";\nimport type { Y } from "right";\n');
  assert.deepEqual(unlisted(dir).map((l) => l.split(': ')[1]), ['left']);
});
