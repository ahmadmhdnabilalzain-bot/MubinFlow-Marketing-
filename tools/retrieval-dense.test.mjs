// W-RETRIEVAL round 3: the meaning-based search. The store is keyed by
// the sha of the text embedded and never re-embeds what it has; the
// fusion is by reciprocal rank; a missing model or index falls back to
// BM25 with a warning; the step list is built once and shared (4vc).
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { DIM, buildStore, denseSearch, fuse, loadStore }
  from './lib/dense.mjs';
import { denseStartupCheck, hybridCandidates, resetDenseStartup }
  from './lib/hybrid.mjs';
import { Bm25 } from './lib/knowledge-search.mjs';

const unit = (i) => Array.from({ length: DIM }, (_, j) => (j === i ? 1 : 0));
const doc = (id, text, esha) => ({ id, path: `p/${id}.md`, heading: id,
  tags: [], text, esha, meta: undefined });
const DOCS = [doc('a', 'foil stamping line width', 'sa'),
  doc('b', 'colour palette for print', 'sb'),
  doc('c', 'something else entirely', 'sc')];
const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'emb-'));
const fakeEmbedder = (log) => ({ embed: async (kind, texts) => {
  log.push({ kind, n: texts.length });
  return texts.map((t) => unit(t.startsWith('A') ? 0 : t.startsWith('B')
    ? 1 : 2));
} });

test('the store embeds each text once, by its sha, and keeps the rest',
  async () => {
    const root = tmp();
    const log = [];
    const items = [{ esha: 'sa', text: 'A one' }, { esha: 'sb',
      text: 'B two' }];
    let r = await buildStore(items, fakeEmbedder(log), { root });
    assert.deepEqual([r.added, r.kept, r.total], [2, 0, 2]);
    r = await buildStore([...items, { esha: 'sc', text: 'C three' }],
      fakeEmbedder(log), { root });
    assert.deepEqual([r.added, r.kept, r.total], [1, 2, 3]);
    assert.equal(log.reduce((n, l) => n + l.n, 0), 3, 'three in all');
    const store = loadStore(root);
    assert.equal(store.man.count, 3);
    assert.equal(store.mat.length, 3 * DIM);
    r = await buildStore(items, fakeEmbedder(log), { root });
    assert.equal(r.added, 0, 'a removed section is dropped, none re-made');
    assert.equal(loadStore(root).man.count, 2);
  });

test('meaning search ranks by the vector and honours the filter',
  async () => {
    const root = tmp();
    await buildStore([{ esha: 'sa', text: 'A' }, { esha: 'sb',
      text: 'B' }, { esha: 'sc', text: 'C' }], fakeEmbedder([]), { root });
    const store = loadStore(root);
    const q = unit(1);
    assert.equal(denseSearch(store, q, DOCS)[0].doc.id, 'b');
    const only = denseSearch(store, q, DOCS, (d) => d.id !== 'b');
    assert.ok(!only.some((h) => h.doc.id === 'b'));
    assert.equal(denseSearch(store, q, [doc('z', 'x', 'none')]).length, 0,
      'a section with no vector is left out');
  });

test('fusion by reciprocal rank puts what both lists like first', () => {
  const a = [{ doc: DOCS[0] }, { doc: DOCS[1] }, { doc: DOCS[2] }];
  const b = [{ doc: DOCS[1] }];
  const f = fuse([a, b]);
  assert.equal(f[0].doc.id, 'b', 'in both lists');
  assert.equal(f.length, 3);
});

test('hybrid: words and meaning together find what words miss',
  async () => {
    const root = tmp();
    await buildStore(DOCS.map((d, i) => ({ esha: d.esha, text:
      ['A', 'B', 'C'][i] })), fakeEmbedder([]), { root });
    const kit = { store: loadStore(root), embedder: fakeEmbedder([]) };
    const bm = new Bm25(DOCS);
    // no word of the query is in section c; its meaning is the query's
    const q = 'C unrelated words';
    assert.equal(bm.search(q, 5).some((h) => h.doc.id === 'c'), false);
    const r = await hybridCandidates(q, { docs: DOCS, bm, kit });
    assert.ok(r.dense.used);
    assert.equal(r.hits[0].doc.id, 'c');
  });

test('hybrid: no index or no model keeps BM25 and says why', async () => {
  const warn = console.warn;
  const seen = [];
  console.warn = (m) => seen.push(m);
  try {
    const bm = new Bm25(DOCS);
    const r = await hybridCandidates('foil stamping', { docs: DOCS, bm,
      kit: { why: 'no embedding index built' } });
    assert.equal(r.dense.used, false);
    assert.match(r.dense.warning, /BM25 only: no embedding index/);
    assert.equal(r.hits[0].doc.id, 'a');
    const broken = { store: { rows: new Map(), mat: new Int8Array(0) },
      embedder: { embed: async () => { throw new Error('model gone'); } } };
    const r2 = await hybridCandidates('foil', { docs: DOCS, bm,
      kit: broken });
    assert.match(r2.dense.warning, /failed.*model gone/);
    assert.equal(seen.length, 2, 'both written to the log');
  } finally { console.warn = warn; }
});

test('the query vector is cached within an order', async () => {
  const root = tmp();
  const log = [];
  await buildStore([{ esha: 'sa', text: 'A' }], fakeEmbedder([]), { root });
  const kit = { store: loadStore(root), embedder: fakeEmbedder(log) };
  const cache = new Map();
  const bm = new Bm25(DOCS);
  for (let i = 0; i < 3; i++) {
    await hybridCandidates('same ask', { docs: DOCS, bm, kit, cache });
  }
  assert.equal(log.length, 1);
});

test('the image builds the store and the host checks it at start', () => {
  const d = fs.readFileSync('packages/host-prod/deploy/Dockerfile', 'utf8');
  assert.match(d, /embed\.py --prefetch/);
  assert.match(d, /build-embeddings\.mjs/);
  // the call is on the start path of every command but `migrate`, with
  // the repository root (the index is not where pnpm runs the host), and
  // start.sh runs the `app` command
  const cli = fs.readFileSync('packages/host-prod/src/cli.ts', 'utf8');
  assert.match(cli,
    /cmd !== "migrate"[\s\S]*denseStartupCheck\(\{ root \}\)/);
  assert.match(fs.readFileSync('packages/host-prod/deploy/start.sh', 'utf8'),
    /^exec node --import tsx src\/cli\.ts app$/m);
  const w = console.warn;
  console.warn = () => {};
  try {
    resetDenseStartup();
    const log = { warn: (m) => seen.push(m), info: () => {} };
    const seen = [];
    const line = denseStartupCheck({ log, kit: { why: 'no embedding index '
      + 'built' } });
    assert.match(line, /UNAVAILABLE.*words only.*no embedding index/);
    assert.equal(denseStartupCheck({ log, kit: {} }), '', 'once');
    assert.equal(seen.length, 1);
  } finally { console.warn = w; resetDenseStartup(); }
});
