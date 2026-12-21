// W-REVIEW retrieval: bugs found reading the search library cold.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { Bm25 } from './lib/knowledge-search.mjs';
import { DIM, MODEL, loadStore, saveStore } from './lib/dense.mjs';
import { denseKit, hybridCandidates } from './lib/hybrid.mjs';
import { agenticSearch } from './lib/search-loop.mjs';
import { PyServer, rerankHits } from './lib/rerank-client.mjs';
import { indexOf } from './lib/retrieval-set.mjs';

const quiet = async (fn) => {
  const w = console.warn;
  console.warn = () => {};
  try { return await fn(); } finally { console.warn = w; }
};
const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'rv-'));
const doc = (id, text, esha) => ({ id, path: `p/${id}.md`, start: 1,
  heading: id, tags: [], text, esha });
const unit = (i) => Array.from({ length: DIM }, (_, j) => (j === i ? 1 : 0));

test('a store with no vectors file is refused with a reason, not a crash',
  () => {
    const root = tmp();
    fs.mkdirSync(path.join(root, 'lab/private/embeddings'),
      { recursive: true });
    fs.writeFileSync(path.join(root, 'lab/private/embeddings/manifest.json'),
      JSON.stringify({ model: MODEL, dim: DIM, count: 1, shas: ['a'] }));
    assert.throws(() => loadStore(root), /embedding index/);
    assert.ok(denseKit(root, { ok: true }).why, 'denseKit says why');
  });

test('a store cut short or built by another model is refused', () => {
  const root = tmp();
  saveStore(root, ['a', 'b'], new Int8Array(2 * DIM));
  const f = path.join(root, 'lab/private/embeddings/vectors.i8');
  fs.writeFileSync(f, Buffer.alloc(DIM + 3));
  assert.throws(() => loadStore(root), /embedding index/);
  saveStore(root, ['a'], new Int8Array(DIM));
  const m = path.join(root, 'lab/private/embeddings/manifest.json');
  const man = JSON.parse(fs.readFileSync(m, 'utf8'));
  fs.writeFileSync(m, JSON.stringify({ ...man, model: 'another' }));
  assert.throws(() => loadStore(root), /embedding index/);
});

test('sections with no stored vector are reported, never silent', async () => {
  const docs = [doc('a', 'alpha foil', 'sa'), doc('b', 'beta foil', 'sb'),
    doc('c', 'gamma foil', 'sc')];
  const store = { man: { count: 1 }, rows: new Map([['sa', 0]]),
    mat: Int8Array.from(unit(0), (x) => x * 127) };
  const kit = { store, embedder: { embed: async () => [unit(0)] } };
  const r = await hybridCandidates('foil', { docs, bm: new Bm25(docs), kit });
  assert.equal(r.dense.used, true);
  assert.match(r.dense.warning ?? '', /2 of 3 sections have no stored vector/);
  const s = await quiet(() => agenticSearch('foil', { docs,
    bm: new Bm25(docs), kit, cache: new Map(), ctx: {},
    reranker: { scores: async (q, t) => t.map(() => 0) } }));
  assert.match(s.dense.warning ?? '', /no stored vector/);
});

test('a reranker that answers too few scores falls back, never NaN',
  () => quiet(async () => {
    const hits = ['a', 'b', 'c'].map((id) => ({ doc: { id, text: id } }));
    const cache = new Map();
    const r = await rerankHits('q', hits, { cache,
      reranker: { scores: async () => [1] } });
    assert.equal(r.rerank.used, false);
    assert.match(r.rerank.warning, /scores/);
    assert.deepEqual(r.hits.map((h) => h.doc.id), ['a', 'b', 'c']);
    assert.equal(cache.size, 0, 'a bad answer is not cached');
  }));

test('one text under two contexts is scored once for each', async () => {
  const hit = (id, ctx) => [{ doc: { id, text: 'same', ctx } }];
  const asked = [];
  const reranker = { scores: async (q, t) => {
    asked.push(...t);
    return t.map(() => 0);
  } };
  const cache = new Map();
  await rerankHits('q', hit('a', 'service one'), { cache, reranker });
  await rerankHits('q', hit('b', 'service two'), { cache, reranker });
  assert.equal(asked.length, 2);
});

test('a python line that is not JSON ends the call, not the process',
  async () => {
    const f = path.join(tmp(), 'bad.py');
    fs.writeFileSync(f, 'import sys\nprint("{\\"ready\\": true}", flush=True)'
      + '\nfor l in sys.stdin:\n    print("not json", flush=True)\n');
    const s = new PyServer(f);
    try {
      await assert.rejects(s.call({ x: 1 }), /python server/);
    } finally { s.stop(); }
  });

test('the score index is made for the documents given, not their count',
  () => {
    const one = [{ id: 'x', heading: 'x', tags: [], path: 'a.md',
      text: 'foil stamping' }];
    const two = [{ id: 'y', heading: 'y', tags: [], path: 'b.md',
      text: 'letterpress' }];
    assert.equal(indexOf(one, { label: false }).search('foil')[0].doc.id,
      'x');
    assert.equal(indexOf(two, { label: false }).search('letterpress')[0]
      ?.doc.id, 'y');
  });
