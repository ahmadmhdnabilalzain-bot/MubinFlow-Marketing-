// W-RETRIEVAL round 2: the reranker is used where its runtime is and
// falls back with a recorded warning where it is not; its scores are
// cached per order; maker and reviewer share one list (4vc); the scope
// carries the channel and asset kind; the synonyms hold out a third.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { assetOf, channelOf, scopeFor } from './lib/knowledge-meta.mjs';
import { rerankHits, resetStartupCheck, runtimeStatus, startupCheck }
  from './lib/rerank-client.mjs';
import { loadCorpus, loadQuestions, refOf, score, splitOf }
  from './lib/retrieval-set.mjs';
import { reviewerBlock, stepSearchRanked, withSections }
  from './lib/step-sections.mjs';
import { doneProblems } from './lib/step-loop.mjs';

const hit = (id, text) => ({ doc: { id, heading: id, text }, score: 1 });
const HITS = [hit('a', 'alpha text'), hit('b', 'beta text'),
  hit('c', 'gamma text')];
// a reranker that prefers the last text and counts what it is asked
const fake = () => {
  const r = { asked: 0, scores: async (q, texts) => {
    r.asked += texts.length;
    return texts.map((_, i) => i);
  } };
  return r;
};
const quiet = (fn) => async () => {
  const warn = console.warn;
  console.warn = () => {};
  try { await fn(); } finally { console.warn = warn; }
};

test('rerank puts the sections in the reranker\'s order', async () => {
  const r = await rerankHits('q', HITS, { reranker: fake() });
  assert.deepEqual(r.hits.map((h) => h.doc.id), ['c', 'b', 'a']);
  assert.deepEqual(r.rerank, { used: true });
});

test('scores are cached by query and section within one order', async () => {
  const f = fake();
  const cache = new Map();
  await rerankHits('q', HITS, { reranker: f, cache });
  await rerankHits('q', HITS, { reranker: f, cache });
  assert.equal(f.asked, 3, 'the second search asked nothing');
  await rerankHits('other', HITS, { reranker: f, cache });
  assert.equal(f.asked, 6, 'another query is scored again');
  await rerankHits('q', [...HITS, hit('d', 'delta')], { reranker: f,
    cache });
  assert.equal(f.asked, 7, 'only the new section is scored');
});

test('no runtime: BM25 order kept and the warning is written', quiet(
  async () => {
    process.env.RERANK = 'off';
    try {
      assert.equal(runtimeStatus().ok, false);
      const r = await rerankHits('q', HITS);
      assert.deepEqual(r.hits.map((h) => h.doc.id), ['a', 'b', 'c']);
      assert.equal(r.rerank.used, false);
      assert.match(r.rerank.warning, /rerank not used.*switched off/);
    } finally { delete process.env.RERANK; }
  }));

test('a failing reranker never fails the search', quiet(async () => {
  const bad = { scores: async () => { throw new Error('boom'); } };
  const r = await rerankHits('q', HITS, { reranker: bad });
  assert.deepEqual(r.hits.map((h) => h.doc.id), ['a', 'b', 'c']);
  assert.match(r.rerank.warning, /boom/);
}));

test('the step is searched once; its record and its reviewer share the '
  + 'list (4vc)', async () => {
  const f = fake();
  const { hits, rerank } = await stepSearchRanked('how to word a launch '
    + 'post', { service: 'social-content', kind: 'make' }, { reranker: f });
  assert.equal(hits.length, 5);
  assert.ok(rerank.used);
  const rec = withSections({ artifact: 'social-post', role: 'maker',
    orderFileVersion: 1, points: [], talks: [] }, hits, rerank);
  assert.deepEqual(rec.rerank, { used: true });
  const asked = f.asked;
  const block = reviewerBlock(rec);
  for (const s of rec.sections) assert.ok(block.includes(`### ${s.id} (`));
  assert.equal(f.asked, asked, 'the reviewer ranks nothing again');
  assert.deepEqual(doneProblems({ ...rec, reviewSections: rec.sections }),
    []);
});

test('a step record carries the fallback warning', quiet(async () => {
  const bad = { scores: async () => { throw new Error('no runtime'); } };
  const { hits, rerank } = await stepSearchRanked('colour palette',
    { service: 'logo-and-identity' }, { reranker: bad });
  const rec = withSections({ artifact: 'x' }, hits, rerank);
  assert.equal(rec.rerank.used, false);
  assert.match(rec.rerank.warning, /no runtime/);
}));

test('the order step gives channel and asset kind to the scope', () => {
  assert.equal(channelOf('instagram-reel-brief'), 'instagram');
  assert.equal(assetOf('instagram-reel-brief'), 'reel');
  assert.deepEqual(scopeFor({ services: ['social-content'],
    artifact: 'instagram-reel-brief', step: 'make' }), {
    service: ['social-content'],
    segment: ['craft', 'taste', 'studies', 'rules'],
    channel: 'instagram', kind: 'reel' });
  assert.equal(scopeFor({ artifact: 'consult' }), undefined);
});

test('the question file is short lines, with refs that all resolve', () => {
  const text = fs.readFileSync('evals/retrieval/questions.json', 'utf8');
  for (const l of text.split('\n')) assert.ok(l.length <= 80, l);
  const refs = new Set(loadCorpus().map((d) => refOf(d.id)));
  for (const q of JSON.parse(text)) {
    for (const r of q.expect) assert.ok(refs.has(r), `${q.id} ${r}`);
  }
});

test('a third of the hard questions are held out', () => {
  const hard = loadQuestions().filter((q) => q.type !== 'exact');
  const held = hard.filter((q) => splitOf(q) === 'held');
  assert.equal(hard.filter((q) => !/^n[a-z]-/.test(q.id)).length, 102);
  const h1 = held.filter((q) => !/^n[a-z]-/.test(q.id)).length;
  assert.ok(h1 >= 28 && h1 <= 40, `${h1}`);
  assert.equal(splitOf({ id: 'x', type: 'exact' }), 'exact');
});

test('the synonyms did not lower the held-out or the exact score', () => {
  const docs = loadCorpus();
  const s = score(loadQuestions(), docs, { filter: true, label: true });
  // before the round-2 list: held 50.0, exact 92.6 (recorded)
  const held = s.bySplit['hard held-out (set 1)'];
  assert.ok(held.r3 >= 0.5, 'held-out recall at 3');
  assert.ok(s.byType.exact.r3 >= 0.926, 'exact recall at 3');
});

test('the deploy install pins the runtime the script says it needs', () => {
  const req = fs.readFileSync('tools/rerank-requirements.txt', 'utf8');
  const head = fs.readFileSync('tools/rerank.py', 'utf8');
  for (const pin of ['onnxruntime==1.29.0', 'tokenizers==0.21.4',
    'numpy==2.5.3']) {
    assert.ok(req.includes(pin), pin);
    assert.ok(head.includes(pin), pin);
  }
  const docker = fs.readFileSync('engines/gpu-studio/Dockerfile', 'utf8');
  assert.match(docker, /rerank-requirements\.txt/);
  assert.match(docker, /rerank\.py --prefetch/);
});

const logs = () => { const l = { w: [], i: [] };
  return { l, log: { warn: (m) => l.w.push(m), info: (m) => l.i.push(m) } }; };

test('start-up check: logs once, a warning when the reranker is '
  + 'unavailable', async () => {
  process.env.RERANK = 'off';
  try {
    resetStartupCheck();
    const { l, log } = logs();
    const line = await startupCheck({ log });
    assert.match(line, /reranker UNAVAILABLE.*filtered BM25.*switched off/);
    assert.deepEqual(l.w, [line]);
    assert.equal(await startupCheck({ log }), '', 'only once');
    assert.equal(l.w.length, 1);
  } finally { delete process.env.RERANK; resetStartupCheck(); }
});

test('start-up check: a model that will not load is a warning', async (t) => {
  if (!runtimeStatus().ok) return t.skip('no reranker runtime here');
  resetStartupCheck();
  const { l, log } = logs();
  const line = await startupCheck({ log, probe: async () => {
    throw new Error('the model did not load: offline'); } });
  assert.match(line, /UNAVAILABLE.*offline/);
  assert.equal(l.w.length, 1);
  resetStartupCheck();
});

test('start-up check: says ready when the model loads', async (t) => {
  if (!runtimeStatus().ok) return t.skip('no reranker runtime here');
  resetStartupCheck();
  const { l, log } = logs();
  assert.equal(await startupCheck({ log, probe: async () => {} }),
    '[retrieval] reranker ready');
  assert.deepEqual(l.w, []);
  resetStartupCheck();
});

test('the production host checks at start and its image has the '
  + 'reranker', () => {
  const cli = fs.readFileSync('packages/host-prod/src/cli.ts', 'utf8');
  assert.match(cli, /await startupCheck\(\)/);
  const d = fs.readFileSync('packages/host-prod/deploy/Dockerfile', 'utf8');
  for (const must of ['python3 python3-venv', 'rerank-requirements.txt',
    'rerank.py --prefetch', 'rerank.py --check', 'RERANK_PYTHON']) {
    assert.ok(d.includes(must), must);
  }
  assert.ok(fs.readFileSync('tools/lib/rerank-client.mjs', 'utf8')
    .includes('RERANK_PYTHON'));
});
