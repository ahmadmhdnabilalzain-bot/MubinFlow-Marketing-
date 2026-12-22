// The logo service makes no names, strategy, packaging or digital
// cards (LEDGER 4wy): no logo order can reach a naming step or a
// packaging file, and no page or question offers one.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (f) => fs.readFileSync(path.join(root, f), 'utf8');
const json = (f) => JSON.parse(read(f));

// never into node_modules: its links lead round the whole workspace
const walk = (dir) => fs.readdirSync(path.join(root, dir),
  { withFileTypes: true }).flatMap((e) => (e.isDirectory()
  ? e.name === 'node_modules' ? [] : walk(`${dir}/${e.name}`)
  : /\.tsx?$/.test(e.name) ? [`${dir}/${e.name}`] : []));
const sources = () => ['apps/web/src', ...fs.readdirSync(path.join(root,
  'packages')).map((p) => `packages/${p}/src`)
  .filter((d) => fs.existsSync(path.join(root, d)))].flatMap(walk);

test('4wy: no source imports a naming or packaging maker', () => {
  const made = /["'][^"']*\/(logo-naming(-agent)?|packaging(-pdf)?)["']/;
  const bad = sources().filter((f) => made.test(read(f)));
  assert.deepEqual(bad, []);
});

test('4wy: the logo order has no naming step', () => {
  for (const f of ['logo-order.ts', 'logo-ports.ts', 'logo-store.ts',
    'logo-standin.ts', 'logo-readme.ts']) {
    assert.doesNotMatch(read(`packages/worker-service/src/${f}`),
      /naming|strategy\//i, f);
  }
  assert.doesNotMatch(read('packages/host-prod/src/logo-wiring.ts'),
    /naming/i);
});

test('4wy: the logo intake does not offer a name', () => {
  const set = json('org/intake/logo-identity.json');
  assert.doesNotMatch(JSON.stringify(set),
    /choosing the business name|"naming"|packaging design/i);
});

test('4wy: the kit holds no packaging row or folder', () => {
  for (const f of ['file-matrix.ts', 'kit-extra.ts']) {
    assert.doesNotMatch(read(`packages/brand-kit/src/${f}`),
      /packaging/i, f);
  }
  assert.doesNotMatch(read('packages/worker-service/src/logo-standin.ts'),
    /logo\/packaging/);
});
