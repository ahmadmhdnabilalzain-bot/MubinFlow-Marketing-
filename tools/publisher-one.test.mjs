// LEDGER 4ws: the social test order publishes through Zernio, the same
// publisher clients use; Postiz (or any other scheduler vendor) is not
// built into the product.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OTHER = /postiz|ayrshare|hootsuite|buffer-?app|@bufferapp|later\.com/i;
const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');

/** Dependency names of a package.json that are another publisher. */
export const otherPublishers = (pkg) => Object.keys({
  ...pkg.dependencies, ...pkg.devDependencies }).filter((n) => OTHER.test(n));

/** Why a scheduling source publishes by another road; [] when not. */
export function roadFaults(name, src) {
  const used = [...src.matchAll(/marketing-connect-([a-z]+)/g)]
    .map((m) => m[1]).filter((c) => c !== 'zernio');
  return [...new Set(used)].map((c) => `${name}: connect-${c}`);
}

const manifests = () => ['', 'apps', 'packages'].flatMap((top) => {
  if (!top) return ['package.json'];
  return fs.readdirSync(path.join(ROOT, top))
    .map((d) => `${top}/${d}/package.json`)
    .filter((f) => fs.existsSync(path.join(ROOT, f)));
});

test('4ws: no other publisher is a dependency of the product', () => {
  const found = manifests().flatMap((f) =>
    otherPublishers(JSON.parse(read(f))).map((n) => `${f}: ${n}`));
  assert.deepEqual(found, []);
});

test('4ws: the scheduling order publishes by the Zernio port only', () => {
  const dir = 'packages/worker-service/src';
  const files = fs.readdirSync(path.join(ROOT, dir))
    .filter((f) => f.startsWith('schedule-'));
  assert.ok(files.includes('schedule-core.ts'));
  assert.match(read(`${dir}/schedule-core.ts`),
    /zernio: ReturnType<typeof createZernio>/);
  assert.deepEqual(files.flatMap((f) =>
    roadFaults(f, read(`${dir}/${f}`))), []);
});

test('4ws planted: Postiz and a second road are found', () => {
  assert.deepEqual(otherPublishers({ dependencies: { '@postiz/node': '1' } }),
    ['@postiz/node']);
  assert.deepEqual(roadFaults('schedule-x.ts',
    'from "@payroll/marketing-connect-meta"'), ['schedule-x.ts: connect-meta']);
});
