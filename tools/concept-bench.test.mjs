// The blind bench (LEDGER 4lk): shuffled, labels removed, scored, and the
// gate that keeps a beaten set from the owner. The judge's call is paid and
// is not run here; its answer is planted.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { blindSet, benchTask, parseScores, totals, benchRecord,
  benchProblems, CRITERIA } from './lib/concept-bench.mjs';
import { theirFive, ourFive } from './concept-bench.mjs';

const items = (p, n) => Array.from({ length: n }, (_x, i) => ({
  title: `${p} title ${i}`, text: `${p} text ${i}` }));
const set = (seed = 1) => blindSet(items('ours', 5), items('theirs', 5), seed);
const score = (mapping, ours, theirs) => Object.fromEntries(
  Object.entries(mapping).map(([l, from]) => [l, Object.fromEntries(
    CRITERIA.map((k) => [k, from === 'ours' ? ours : theirs]))]));

test('the ten are shuffled and the judge text names no side', () => {
  const { items: ten, mapping } = set();
  assert.equal(ten.length, 10);
  assert.deepEqual(Object.values(mapping).sort(),
    [...Array(5).fill('ours'), ...Array(5).fill('theirs')].sort());
  const task = benchTask(ten);
  assert.ok(!/ours|theirs/.test(task.replace(/ours title|theirs title/g,
    '').replace(/ours text|theirs text/g, '')));
  assert.notDeepEqual(set(1).mapping, set(2).mapping);
  assert.deepEqual(set(7).mapping, set(7).mapping);
});

test('the owner\'s five are read from the benchmark file', () => {
  const five = theirFive(fs.readFileSync(
    'docs/references/owner-concepts/gemini-five.md', 'utf8'));
  assert.equal(five.length, 5);
  assert.equal(five[0].title, 'The Constellation Core');
  assert.match(five[4].text, /golden light thread/);
});

test('our five are set out from the concept\'s own fields', () => {
  const c = (i, status) => ({ status, headline: `h${i}`, centralIdea: 'i',
    message: 'm', lookAndFeel: 'l', layout: ['a', 'b'], heroTreatment: 'h',
    suite: { how: 's' }, motion: 'mo' });
  const doc = { body: { landingConcepts: [c(1, 'approved'),
    c(2, 'rejected')] } };
  const out = ourFive(doc);
  assert.equal(out.length, 1);
  assert.match(out[0].text, /Layout: a, b/);
});

test('the judge\'s answer must score every letter on every criterion', () => {
  const { mapping } = set();
  const labels = Object.keys(mapping);
  const ok = JSON.stringify(score(mapping, 5, 5));
  assert.equal(Object.keys(parseScores(`Here: ${ok}`, labels)).length, 10);
  assert.throws(() => parseScores('no scores', labels), /no scores/);
  const short = score(mapping, 5, 5);
  delete short.C.suite;
  assert.throws(() => parseScores(JSON.stringify(short), labels),
    /C.suite is missing/);
  short.C.suite = 11;
  assert.throws(() => parseScores(JSON.stringify(short), labels), /0 to 10/);
});

test('the totals follow the hidden map', () => {
  const { mapping } = set();
  const t = totals(score(mapping, 7, 6), mapping);
  assert.equal(t.ours, 7 * 4 * 5);
  assert.equal(t.theirs, 6 * 4 * 5);
  assert.equal(t.byCriterion.idea.ours, 35);
});

const file = (rec) => (f) => (f === 'bench.json' ? JSON.stringify(rec)
  : null);
const rec = (ours, theirs, o = {}) => {
  const { mapping } = set();
  return { ...benchRecord({ mapping, scores: score(mapping, ours, theirs),
    costUsd: 0.08 }), ...o };
};

test('a set that is not beaten reaches the owner', () => {
  assert.deepEqual(benchProblems('bench.json', file(rec(7, 6))), []);
  assert.deepEqual(benchProblems('bench.json', file(rec(6, 6))), []);
});

test('planted: a beaten set does not reach the owner', () => {
  const out = benchProblems('bench.json', file(rec(5, 7)));
  assert.deepEqual(out, ['website-concept: the blind bench beat our five; '
    + 'they do not reach the owner']);
});

test('planted: a bench file that lies about its verdict is not trusted', () => {
  const lie = rec(5, 7, { beaten: false, totals: { ours: 999, theirs: 0 } });
  assert.equal(benchProblems('bench.json', file(lie)).length, 1);
});

test('planted: no bench, a missing file, a wrong model, no cost', () => {
  assert.match(benchProblems(undefined, () => null)[0], /is not recorded/);
  assert.match(benchProblems('x.json', () => null)[0], /does not exist/);
  assert.match(benchProblems('bench.json', file(rec(7, 6,
    { model: 'sonnet' }))).join(), /was not judged by claude-opus-5-5/);
  assert.match(benchProblems('bench.json', file(rec(7, 6,
    { costUsd: undefined }))).join(), /no recorded cost/);
  assert.match(benchProblems('bench.json', () => 'not json')[0],
    /is not JSON/);
});

test('planted: not five against five', () => {
  const r = rec(7, 6);
  r.mapping.A = r.mapping.A === 'ours' ? 'theirs' : 'ours';
  assert.match(benchProblems('bench.json', file(r)).join(),
    /not five of ours against five of theirs/);
});

test('the benchmark holds the owner\'s five by name (4lk)', () => {
  const five = theirFive(fs.readFileSync(
    'docs/references/owner-concepts/gemini-five.md', 'utf8'));
  assert.deepEqual(five.map((c) => c.title.replace(/^The /, '')), [
    'Constellation Core', 'Sovereign Campus', 'Spatial App Dock',
    'Bilingual Multiverse', 'Unified Governance Prism']);
});
