// W-RECALL part two: a small model reads the first candidates and orders
// them. Its answer is checked, and anything else keeps today's order and
// is counted. No test here calls a model: the call is a stand-in.
import test from 'node:test';
import assert from 'node:assert/strict';
import { EXPAND_SYSTEM, FIRST, excerpt, expandAsk, parseIds, readHits,
  readerStats,
  resetReader } from './lib/search-reader.mjs';
import { agenticSearch } from './lib/search-loop.mjs';
import { Bm25 } from './lib/knowledge-search.mjs';

const hit = (i) => ({ doc: { id: `d${i}`, path: `skills/p/f${i}.md`,
  headPath: ['File', `Part ${i}`], text: `## Part ${i}\n\nRule ${i}. ` }});
const HITS = Array.from({ length: 45 }, (_, i) => hit(i));
const ids = (r) => r.hits.map((h) => h.doc.id);
const who = { seat: 'copywriter', service: 'social-content' };
const read = (answer, o = {}) => readHits('the ask', HITS, { ...who,
  cache: new Map(), call: async () => answer, ...o });

test('the chosen come first, the rest keep their order', async () => {
  resetReader();
  const r = await read('{"ids": ["c3", "c1"]}');
  assert.deepEqual(ids(r).slice(0, 4), ['d2', 'd0', 'd1', 'd3']);
  assert.equal(r.hits.length, HITS.length);
  assert.equal(r.reader.used, true);
});

test('"none fits" keeps the order and says so', async () => {
  const r = await read('{"ids": []}');
  assert.deepEqual(ids(r), ids({ hits: HITS }));
  assert.equal(r.reader.none, true);
});

test('only ids it was given; anything else falls back, counted',
  async () => {
    resetReader();
    for (const bad of ['{"ids": ["c99"]}', 'the third one', '{"ids": 3}',
      `{"ids": ["c${FIRST + 1}"]}`]) {
      const r = await read(bad);
      assert.equal(r.reader.used, false, bad);
      assert.deepEqual(ids(r), ids({ hits: HITS }));
    }
    const late = await read('', { call: async () => {
      throw new Error('no key'); } });
    assert.match(late.reader.warning, /no key/);
    assert.deepEqual([readerStats().calls, readerStats().fallbacks],
      [5, 5]);
  });

test('a slow reader is given up on', async () => {
  const r = await read('', { ms: 20,
    call: () => new Promise((ok) => setTimeout(ok, 200, '{"ids":[]}')) });
  assert.match(r.reader.warning, /no answer within/);
});

test('the same ask over the same candidates is paid for once', async () => {
  let n = 0;
  const cache = new Map();
  const call = async () => { n += 1; return '{"ids": ["c2"]}'; };
  const one = await read('', { cache, call });
  const two = await read('', { cache, call });
  assert.equal(n, 1);
  assert.deepEqual(ids(one), ids(two));
});

test('it sees path, heading and whole sentences, never past its cut',
  () => {
    const long = { ...hit(1).doc, text: `First one. ${'word '.repeat(300)}` };
    const e = excerpt(long, 100);
    assert.match(e, /p\/f1\.md \| File > Part 1/);
    assert.match(e, /First one\.$/);
    assert.equal(parseIds('```json\n{"ids":["c1","c1"]}\n```', 3).length, 1);
  });

test('wordings: at most three, none when the answer is not a list',
  async () => {
    const w = await expandAsk('x', { ...who, cache: new Map(),
      call: async () => '{"queries": ["a b", "c", "d", "e"]}' });
    assert.deepEqual(w, ['a b', 'c', 'd']);
    assert.deepEqual(await expandAsk('x', { ...who, cache: new Map(),
      call: async () => 'no' }), []);
  });

const doc = (id, text) => ({ id, path: `p/${id}.md`, heading: id, tags: [],
  text, esha: id });
const DOCS = [doc('a', 'foil stamping width'), doc('b', 'palette print'),
  doc('c', 'quokka husbandry notes')];
const search = (reader) => agenticSearch('foil stamping', { docs: DOCS,
  bm: new Bm25(DOCS), kit: { why: 'no index' }, cache: new Map(), reader,
  reranker: { scores: async (q, t) => t.map((_, i) => -i) } });

test('the search reads: wordings widen the pool, the reader orders it',
  async () => {
    const call = async ({ system, task }) => {
      if (system === EXPAND_SYSTEM) return '{"queries": ["quokka notes"]}';
      const at = /\[(c\d+)\] p\/c\.md/.exec(task)[1];
      return `{"ids": ["${at}"]}`;
    };
    const r = await search({ ...who, call });
    assert.equal(r.hits[0].doc.id, 'c', 'found by the other wording only');
    assert.equal(r.reader.used, true);
  });

test('a reader that fails leaves today\'s order, and no reader calls none',
  async () => {
    const today = await search(undefined);
    assert.equal(today.reader, undefined);
    const r = await search({ ...who, call: async () => {
      throw new Error('no sign-in'); } });
    assert.deepEqual(r.hits.map((h) => h.doc.id),
      today.hits.map((h) => h.doc.id));
    assert.equal(r.reader.used, false);
  });
