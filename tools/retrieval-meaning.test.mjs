// The search finds by meaning and never weakens in silence on a real
// order (w-meaning-search). The live proof is tools/meaning-proof.mjs.
import os from 'node:os';
import { pickedPages } from './lib/picked-pages.mjs';
import { PHRASE_SYSTEM } from './lib/reader-prompts.mjs';
import { hybridCandidates } from './lib/hybrid.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { meaningSet } from './lib/meaning-set.mjs';
import { loadCorpus } from './lib/retrieval-set.mjs';
import { STRICT_STEPS, degradation, searchBlock }
  from './lib/search-gate.mjs';
import { step } from './setup-search.mjs';
import { fetchKept, poolHash } from './lib/search-index-keep.mjs';

const read = (f) => fs.readFileSync(f, 'utf8');

test('20 questions over the pool subjects, each answered in the pool', () => {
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

test('setup is a command, never part of install; GitHub proves it', () => {
  const pack = JSON.parse(read('package.json'));
  assert.equal(pack.scripts.postinstall, undefined);
  assert.match(pack.scripts['search:setup'], /setup-search\.mjs/);
  const ci = read('.github/workflows/check.yml');
  assert.match(ci, /npm run search:setup/);
  assert.match(ci, /node tools\/meaning-proof\.mjs/);
  assert.match(ci, /gh release upload search-index/);
});

test('the kept index is fetched, else the reason is said', async () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'keep-'));
  fs.mkdirSync(path.join(root, 'knowledge-index'));
  fs.mkdirSync(path.join(root, 'tools'));
  fs.writeFileSync(path.join(root, 'tools', 'model_pins.py'), 'x');
  const asked = [];
  const said = [];
  const from = await fetchKept(root, { base: 'u', log: (l) => said.push(l),
    get: async (url) => { asked.push(url); return { ok: false,
      status: 404 }; } });
  assert.equal(from, '');
  assert.deepEqual(asked, [`u/index-${poolHash(root)}.tar.gz`,
    'u/index-latest.tar.gz']);
  assert.equal(said.length, 2);
});

test('a passing fault is retried, a lasting one fails loudly', () => {
  let n = 0;
  step('x', [], () => ({ status: ++n < 2 ? 1 : 0 }));
  assert.equal(n, 2);
  assert.throws(() => step('x', ['y'], () => ({ status: 1 })),
    /search setup failed at: x y/);
});

test("the agent's own role file is not counted as missing", async () => {
  const store = { rows: new Map([['a', 0]]), mat: new Int8Array(384) };
  const kit = { store, key: 'e5',
    embedder: { embed: async () => [new Float32Array(384)] } };
  const docs = [{ path: 'p/f.md', esha: 'a' }, { path: 'my-role/role.md' }];
  const bm = { search: () => [] };
  const r = await hybridCandidates('q', { docs, bm, kit });
  assert.deepEqual(r.dense, { used: true });
  const short = await hybridCandidates('q', { bm, kit,
    docs: [...docs, { path: 'p/g.md', esha: 'b' }] });
  assert.match(short.dense.warning, /1 of 2 sections have no stored vector/);
});

test('the reader is asked once per task; its picks are kept', async () => {
  const cacheDir = fs.mkdtempSync(path.join(os.tmpdir(), 'picked-'));
  const asked = [];
  const reader = async (system) => {
    asked.push(system);
    return system === PHRASE_SYSTEM ? '["alt text"]' : '[2,1]';
  };
  const o = { query: 'describe each picture for a blind reader',
    role: 'graphic-designer', services: ['social-content'], kind: 'make',
    reader, cacheDir };
  const first = await pickedPages(o);
  assert.equal(asked.length, 2);
  assert.ok(first.length > 0 && first.every((p) => /^skills\/.+#L\d+-\d+$/
    .test(p.id)));
  assert.deepEqual(await pickedPages(o), first);
  assert.equal(asked.length, 2);
  await pickedPages({ ...o, query: `${o.query} on a phone` });
  assert.equal(asked.length, 4);
  await assert.rejects(pickedPages({ ...o, query: 'other words',
    reader: async () => { throw new Error('down'); } }),
  /pages could not be chosen: down/);
});
