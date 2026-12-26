// LEDGER 4yg: the choice. The reader that has not seen the brief drops
// what it cannot read as the client's business; the creative director's
// seat ranks the rest blind to the writer on the rubric; six are kept.
import test from 'node:test';
import assert from 'node:assert/strict';
import { standInAsk } from './lib/cards-standin.mjs';
import { draftCards, gateCards } from './lib/concept-cards.mjs';
import {
  KEEP, parseScores, rankCards, rankedOf, rankTask, readFresh, RUBRIC,
  shuffled, STEP_SELECT,
} from './lib/concept-select.mjs';
import { slotTable } from './lib/concept-slots.mjs';
import { MODELS } from './lib/cards-test-kit.mjs';
import { madeOwnSite } from './lib/made-order.mjs';
import { usageContext } from './lib/usage.mjs';

const setUp = async () => {
  const o = madeOwnSite();
  const d = { ask: standInAsk(o), models: MODELS, job: 'J1' };
  const r = await draftCards(o, d);
  return { o, d, sheet: r.sheet, kept: gateCards(o, r.cards).kept };
};

test('the ranking task shows letters and fields: no writer, no lens',
  async () => {
    const { o, kept, sheet } = await setUp();
    const task = rankTask(kept, slotTable(o), sheet.text);
    assert.match(task, /^\[A\]$/m);
    assert.doesNotMatch(task, /product-led|sector-led|brand-led|card-[psb]-/);
    for (const [k] of RUBRIC) assert.match(task, new RegExp(`"${k}"`));
    // the sheet names products by slot; the cards section has them filled
    const cards = task.split('## The cards')[1].split('\nScore ')[0];
    assert.match(cards, /Nakhla - Stock/, 'slots filled');
    assert.doesNotMatch(cards, /\{product:/);
  });

test('the shuffle is deterministic and keeps every card', () => {
  const xs = [1, 2, 3, 4, 5, 6, 7, 8, 9];
  assert.deepEqual(shuffled(xs, 'a'), shuffled(xs, 'a'));
  assert.notDeepEqual(shuffled(xs, 'a'), xs);
  assert.deepEqual([...shuffled(xs, 'b')].sort(), xs);
});

test('scores total the rubric; an unscored card goes last', () => {
  const cards = [{ id: 'x' }, { id: 'y' }, { id: 'z' }];
  const s = { A: { reads: 1, hero: 1, whole: 1, differs: 1, builds: 1 },
    C: { reads: 5, hero: 5, whole: 5, differs: 5, builds: 5 } };
  assert.deepEqual(rankedOf(cards, s).map((r) => [r.card.id, r.total]),
    [['z', 25], ['x', 5], ['y', 0]]);
  assert.deepEqual(parseScores('{"scores":{"A":{"reads":2}}}'),
    { A: { reads: 2 } });
  assert.throws(() => parseScores('nope'), /did not answer in JSON/);
});

test('the reader drops the card it took for a restaurant', async () => {
  const { o, d, kept } = await setUp();
  const r = await readFresh(o, kept, d);
  assert.deepEqual(r.dropped.map((x) => x.id), ['card-s-3']);
  assert.equal(r.stands.length, kept.length - 1);
  assert.match(r.dropped[0].faults[0], /restaurant/);
});

test('an order with no recorded expectation skips the reader, says so',
  async () => {
    const { o, d, kept } = await setUp();
    const { freshEyes, ...bare } = o;
    const r = await readFresh(bare, kept, d);
    assert.equal(r.stands.length, kept.length);
    assert.match(r.note, /skipped/);
  });

test('six are kept, ranked, under the select step and the director\'s '
  + 'model', async () => {
  const { o, kept, sheet } = await setUp();
  const seen = [];
  const ask = async (q) => { seen.push({ m: q.model,
    s: usageContext().step }); return standInAsk(o)(q); };
  const r = await rankCards(o, kept, sheet.text, { ask, models: MODELS,
    job: 'J1' });
  assert.equal(r.kept.length, KEEP);
  assert.deepEqual(seen, [{ m: MODELS.cd, s: STEP_SELECT }]);
  const totals = r.kept.map((k) => k.total);
  assert.deepEqual(totals, [...totals].sort((a, b) => b - a));
});
