// The search finds by meaning and never weakens in silence on a real
// order (w-meaning-search). The live proof is tools/meaning-proof.mjs.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { meaningSet } from './lib/meaning-set.mjs';
import { loadCorpus } from './lib/retrieval-set.mjs';
import { STRICT_STEPS, degradation, searchBlock }
  from './lib/search-gate.mjs';
import { skipWhy, step } from './setup-search.mjs';

const read = (f) => fs.readFileSync(f, 'utf8');

test('20 questions over the six services, each answered in the pool', () => {
  const qs = meaningSet(loadCorpus());
  assert.equal(qs.length, 20);
  assert.equal(new Set(qs.map((q) => q.service)).size, 6);
});

test('a stage skipped or weakened is named; a whole search is not', () => {
  assert.equal(degradation({ used: true }, { used: true }), '');
  assert.match(degradation({ used: false, warning: 'no index' },
    { used: true }), /no index/);
  assert.match(degradation({ used: true },
    { used: true, warning: 'fell back' }), /fell back/);
});

test('a machine without the pieces is refused, with the remedy', () => {
  const why = searchBlock('.', { status: { ok: false, why: 'no onnx' } });
  assert.match(why, /no onnx.*npm run search:setup/);
  assert.deepEqual(STRICT_STEPS, ['start', 'submit', 'sign-off']);
});

test('every host of real orders asks for the whole search', () => {
  const must = [['tools/lib/make-host.mjs', 'strictSearch: !deps.session'],
    ['packages/pilot/src/host.ts', 'strictSearch: !o.session'],
    ['packages/host-prod/src/cli.ts', 'strictSearch: true'],
    ['packages/host-prod/src/build.ts', 'strictSearch: true'],
    ['packages/host-prod/src/queue.ts', 'd.strictSearch === true']];
  for (const [f, words] of must) assert.ok(read(f).includes(words), f);
});

test('the install sets the search up and GitHub proves it', () => {
  const pack = JSON.parse(read('package.json'));
  assert.match(pack.scripts.postinstall, /setup-search\.mjs --postinstall/);
  const ci = read('.github/workflows/check.yml');
  assert.match(ci, /npm run search:setup/);
  assert.match(ci, /node tools\/meaning-proof\.mjs/);
});

test('install leaves it only where something else provides it', () => {
  assert.equal(skipWhy({}), '');
  for (const env of [{ CI: 'true' }, { RERANK_PYTHON: '/x' },
    { SEARCH_SETUP: 'off' }]) assert.notEqual(skipWhy(env), '');
});

test('a passing fault is retried, a lasting one fails loudly', () => {
  let n = 0;
  step('x', [], () => ({ status: ++n < 2 ? 1 : 0 }));
  assert.equal(n, 2);
  assert.throws(() => step('x', ['y'], () => ({ status: 1 })),
    /search setup failed at: x y/);
});
