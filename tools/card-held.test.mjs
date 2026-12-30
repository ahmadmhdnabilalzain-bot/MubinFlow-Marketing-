// A held card set moves on (LEDGER 4lc, 4yg): the next run asks afresh
// for the refused part only; what stood is replayed from the journal.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';
import { releaseAll } from './lib/card-release-testkit.mjs';
import { MEND } from './lib/card-meaning.mjs';
import { runCardStep } from './lib/card-steps.mjs';
import { FRESH_SYSTEM } from './lib/fresh-eyes.mjs';
import { rankSystem } from './lib/concept-select.mjs';
import { cardOrder, standInDeps } from './lib/card-steps-testkit.mjs';

const step = (file, deps) => runCardStep('concept-cards', { file, deps,
  jobNumber: 'job-1' });
const partOf = (q) => (q.system === FRESH_SYSTEM ? 'reader'
  : q.system === rankSystem ? 'ranker'
    : q.system.startsWith('Rule read.') || MEND.test(q.task) ? 'rules'
    : /Your lens: ([\w-]+)\./.exec(q.system)[1]);

/** A run whose answers `spoil` may change; `asked` lists the parts. */
function scripted(spoil) {
  const file = cardOrder();
  const { deps } = standInDeps(file);
  const real = deps.ask;
  const asked = [];
  const state = { bad: true };
  // a retry that carries the reasons is told apart from a first writing
  const first = [];
  deps.ask = async (q) => {
    // the ranker's own word on a talk carried from the record
    if (q.task?.startsWith('Confirm or not.')) {
      return { costUsd: 0, model: q.model, text: JSON.stringify({
        settled: true, words: 'It stands as scored.' }) };
    }
    const r = await real(q);
    // the rule reader and the drop talk are not parts these tests spoil
    // or count
    if (q.channel === 'cards-drop' || partOf(q) === 'rules') return r;
    asked.push(partOf(q));
    if (!/## Turned away/.test(q.task ?? '')) first.push(partOf(q));
    return state.bad ? { ...r, text: await spoil(q, r.text, real) }
      : r;
  };
  return { file, deps, asked, first, state };
}

test('refused writers are asked again, the standing one is not',
  async () => {
    const t = scripted(async (q, text, real) => (['reader', 'ranker',
      'product-led'].includes(partOf(q)) ? text : (await real({ ...q,
        system: q.system.replace(/lens: [\w-]+\./, 'lens: product-led.'),
        task: q.task.replace(/lens: [\w-]+\n/, 'lens: product-led\n') }))
        // a typed year: an exact fact, which code still refuses (5br)
        .text.replaceAll('"motion":"', '"motion":"Since 2019. ')));
    assert.equal((await step(t.file, t.deps)).ok, false);
    t.state.bad = false;
    t.asked.length = 0;
    t.first.length = 0;
    const r = await step(t.file, t.deps);
    assert.equal(r.ok, true, r.message);
    assert.deepEqual(t.first.filter((p) => p.endsWith('-led')).sort(),
      ['brand-led', 'sector-led']);
    const doc = JSON.parse(fs.readFileSync(path.join(path.dirname(
      t.file), 'docs', 'concept-cards.json'), 'utf8'));
    assert.equal(doc.status, 'ready');
  });

test('a ranking that scored too few holds; released, it is asked again,'
  + ' alone', async () => {
  const t = scripted(async (q, text) => {
    if (partOf(q) !== 'ranker') return text;
    const all = JSON.parse(text).scores;
    return JSON.stringify({ ...JSON.parse(text),
      scores: Object.fromEntries(Object.entries(all)
      .slice(0, 2)) });
  });
  assert.equal((await step(t.file, t.deps)).ok, false);
  t.state.bad = false;
  t.asked.length = 0;
  // its cards' talks are not confirmed: held as filed, nothing bought
  assert.equal((await step(t.file, t.deps)).ok, false);
  assert.deepEqual(t.asked, []);
  releaseAll(t.file);
  const r = await step(t.file, t.deps);
  assert.equal(r.ok, true, r.message);
  // one ranking for each writing, one after the review; no writer again
  assert.deepEqual(t.asked, ['ranker', 'ranker', 'ranker']);
});

test('a reader that left cards out is asked again, not the writers',
  async () => {
    const t = scripted(async (q, text) => (partOf(q) === 'reader'
      ? '{}' : text));
    assert.equal((await step(t.file, t.deps)).ok, false);
    t.state.bad = false;
    t.asked.length = 0;
    t.first.length = 0;
    const r = await step(t.file, t.deps);
    assert.equal(r.ok, true, r.message);
    assert.deepEqual(t.first.filter((p) => p.endsWith('-led')), []);
    assert.equal(t.asked[0], 'reader');
  });
