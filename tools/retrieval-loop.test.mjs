// W-RETRIEVAL round 4: the agent's deterministic search loop, contextual
// sections, and the reranker's model with its fallback.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { Bm25, stem, synonymsOf, words as wordsOf }
  from './lib/knowledge-search.mjs';
import { WEAK_BELOW, WEAK_LINE, agenticSearch, blend, rewrites, stepWords }
  from './lib/search-loop.mjs';
import { embedText, fileContext, loadCorpus } from './lib/retrieval-corpus.mjs';

const doc = (id, text, esha) => ({ id, path: `p/${id}.md`, heading: id,
  tags: [], text, esha });
const DOCS = [doc('a', 'hot foil stamping line width at the maker', 'sa'),
  doc('b', 'colour palette for print', 'sb'),
  doc('c', 'unrelated material about delivery', 'sc')];
const bm = new Bm25(DOCS);

test('step words are the step\'s own context, content words only', () => {
  assert.deepEqual(stepWords({ artifact: 'instagram-reel-brief',
    step: 'make', sector: 'cafe', service: 'social-content' }),
  ['instagram', 'reel', 'cafe', 'social', 'content']);
  assert.deepEqual(stepWords({}), []);
});

test('rewrites come from the ask, the synonym map and the step only',
  () => {
    const ask = 'how thin may a stamped line be for the maker';
    const r = rewrites(ask, bm, { service: 'logo-and-identity',
      channel: 'instagram' });
    assert.ok(r.length >= 2 && r.length <= 3);
    assert.ok(r[0].startsWith(ask) && r[0].includes('instagram'));
    // every word is the ask's, the step's or the synonym map's
    const ok = new Set([...wordsOf(ask), ...stepWords({ service:
      'logo-and-identity', channel: 'instagram' }),
    ...wordsOf(ask).flatMap((w) => synonymsOf(w))]);
    for (const q of r) {
      for (const w of wordsOf(q)) {
        assert.ok(ok.has(w) || ok.has(stem(w)) || [...ok].some((x) =>
          stem(x) === stem(w)), `${w} in "${q}" came from nowhere`);
      }
    }
    assert.deepEqual(rewrites(ask, bm, {}), rewrites(ask, bm, {}),
      'deterministic');
  });

const fake = (scores) => ({ ready: { model: 'fake' },
  scores: async (q, texts) => texts.map((t) => (/foil/.test(t) ? scores[0]
    : scores[1])) });

test('a low best score is weak and the result carries the line', async () => {
  const hi = await agenticSearch('foil stamping line', { docs: DOCS, bm,
    kit: { why: 'none' }, reranker: fake([5, -9]) });
  assert.equal(hi.weak, false);
  const lo = await agenticSearch('foil stamping line', { docs: DOCS, bm,
    kit: { why: 'none' }, reranker: fake([WEAK_BELOW - 1, -9]) });
  assert.equal(lo.weak, true);
  assert.match(WEAK_LINE, /Ask again in other words.*up to 3 times/s);
  assert.equal(hi.queries[0], 'foil stamping line');
  assert.ok(hi.queries.length >= 2, 'the ask plus rewrites');
});

test('the loop fuses the rewrites\' lists into one reranked list',
  async () => {
    const r = await agenticSearch('foil stamping line', { docs: DOCS, bm,
      kit: { why: 'none' }, reranker: fake([5, -9]) });
    assert.equal(r.hits[0].doc.id, 'a');
    assert.equal(new Set(r.hits.map((h) => h.doc.id)).size, r.hits.length);
  });

test('the tool says the agent may search three times for one doubt', () => {
  const t = fs.readFileSync('packages/runner/src/tools.ts', 'utf8');
  assert.match(t, /up to 3 times for one doubt/);
  assert.match(t, /weak, ask again in other words/);
});

test('a section is prefixed with its own context before embedding', () => {
  const d = loadCorpus().find((x) => x.pack === 'logo-designer'
    && x.heading === 'Traps');
  const e = embedText(d);
  for (const part of ['logo-designer', 'logo-and-identity', 'craft',
    'Traps']) assert.ok(e.includes(part), part);
  assert.ok(e.indexOf(d.text.slice(0, 20)) > e.indexOf('craft'),
    'context comes before the body');
  const c = fileContext('# Title here\n\nFirst summary line of the file.\n');
  assert.deepEqual(c, { title: 'Title here',
    summary: 'First summary line of the file.' });
});

test('the reranker prefers bge and falls back to MiniLM with a warning',
  () => {
    const py = fs.readFileSync('tools/rerank.py', 'utf8');
    assert.ok(py.indexOf('Xenova/bge-reranker-base')
      < py.indexOf('ms-marco-MiniLM-L-6-v2'), 'bge is first');
    assert.match(py, /"fallback": why/);
    const js = fs.readFileSync('tools/lib/rerank-client.mjs', 'utf8');
    assert.match(js, /reranker fell back to/);
    const docker = fs.readFileSync('packages/host-prod/deploy/Dockerfile',
      'utf8');
    assert.match(docker, /rerank\.py --prefetch/);
  });

test('the pool order is mixed into the reranker order at half weight', () => {
  const h = (id) => ({ doc: { id } });
  const pool = ['a', 'b', 'c', 'd', 'e'].map(h);
  const ids = (l) => blend(l, pool).map((x) => x.doc.id);
  // first in both stays first
  assert.equal(ids(['a', 'b', 'c', 'd', 'e'].map(h))[0], 'a');
  // the reranker's lead still wins over the pool's, at half weight
  assert.equal(ids(['b', 'a', 'c', 'd', 'e'].map(h))[0], 'b');
  // the pool's first is not dropped far by one low score
  assert.ok(ids(['c', 'd', 'e', 'a', 'b'].map(h)).indexOf('a') < 3);
  assert.deepEqual(ids(pool).sort(), ['a', 'b', 'c', 'd', 'e']);
});
