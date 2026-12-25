// LEDGER 4yg: three writers, one call each, in parallel, reading the
// sheet only; four cards each; a failing card is dropped. The network
// is a recorded stand-in (4sm): no paid call.
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  draftCards, draftTokens, DRAFT_TOKENS_MAX, gateCards, parseCards,
  seatsOf, STEP_CARDS, writerSystem, writerTask,
} from './lib/concept-cards.mjs';
import { standInAsk } from './lib/cards-standin.mjs';
import { conceptSheet, SHEET_MAX_BYTES } from './lib/concept-sheet.mjs';
import { MODELS, otherOrder } from './lib/cards-test-kit.mjs';
import { madeOrder } from './lib/made-order.mjs';
import { usageContext } from './lib/usage.mjs';
import { warnOver } from './lib/size-warn.mjs';

const MOVES = 'Arrival: nothing, phone same. Pointer: nothing, phone same. '
  + 'Hover: nothing, phone same. Press: nothing, phone same.';

const deps = (order, ask) => ({ ask: ask ?? standInAsk(order),
  models: MODELS, job: 'J1', jobsRoot: 'jobs' });

test('three seats: lenses, one creative director and two Sonnet', () => {
  const s = seatsOf(MODELS);
  assert.deepEqual(s.map((x) => x.lens), ['product-led', 'sector-led',
    'brand-led']);
  assert.deepEqual(s.map((x) => x.model), [MODELS.cd, MODELS.sonnet,
    MODELS.sonnet]);
});

test('a writer reads the sheet and its lens: nothing else', () => {
  const o = madeOrder().order;
  const sheet = conceptSheet(o).text;
  for (const seat of seatsOf(MODELS)) {
    const task = writerTask(sheet, seat);
    assert.ok(task.startsWith(sheet));
    assert.match(task, new RegExp(`## Your lens: ${seat.lens}`));
    assert.doesNotMatch(`${writerSystem(seat)}${task}`,
      /pack|lesson|rival librar|earlier version|council|ban list/i);
  }
});

test('a draft call\'s input is under 20,000 tokens, the sheet measured',
  () => {
    for (const o of [madeOrder().order, otherOrder()]) {
      const sheet = conceptSheet(o);
      warnOver('a test sheet', sheet.bytes, SHEET_MAX_BYTES);
      for (const seat of seatsOf(MODELS)) {
        const n = draftTokens(sheet.text, seat);
        assert.ok(n < DRAFT_TOKENS_MAX, `${seat.lens}: ${n} tokens`);
      }
    }
  });

test('the writers run at once, one call each, each under its own spend '
  + 'line', async () => {
  const o = madeOrder().order;
  const seen = [];
  let open = 0;
  let peak = 0;
  const ask = async (q) => {
    open += 1; peak = Math.max(peak, open);
    seen.push({ model: q.model, ctx: usageContext() });
    await new Promise((r) => setTimeout(r, 5));
    open -= 1;
    return standInAsk(o)(q);
  };
  const r = await draftCards(o, deps(o, ask));
  assert.equal(seen.length, 3);
  assert.equal(peak, 3, 'in parallel');
  assert.ok(seen.every((x) => x.ctx.step === STEP_CARDS
    && x.ctx.job === 'J1'));
  assert.deepEqual(seen.map((x) => x.model), [MODELS.cd, MODELS.sonnet,
    MODELS.sonnet]);
  assert.equal(r.cards.length, 12);
  assert.deepEqual(r.cards.map((c) => c.id).slice(0, 5), ['card-p-1',
    'card-p-2', 'card-p-3', 'card-p-4', 'card-s-1']);
  assert.ok(r.cards.every((c) => c.lens && !('model' in c)));
});

test('a writer that fails does not stop the others', async () => {
  const o = madeOrder().order;
  const ask = async (q) => {
    if (/brand-led/.test(q.task)) return { text: 'not json', costUsd: 0 };
    return standInAsk(o)(q);
  };
  const r = await draftCards(o, deps(o, ask));
  assert.equal(r.cards.length, 8);
  assert.match(r.seats[2].error, /did not answer in JSON/);
});

test('a reply is four cards of seven string fields, or it is refused',
  () => {
    const c = { idea: 'a', firstScreen: 'b', headline: 'c', lead: 'd',
      look: 'e', motion: MOVES, suits: 'film', sectorPattern: 'g' };
    assert.equal(parseCards(JSON.stringify({ cards: [c, c, c, c] }))
      .length, 4);
    assert.throws(() => parseCards(JSON.stringify({ cards: [c] })),
      /1 cards, not 4/);
    assert.throws(() => parseCards(JSON.stringify({ cards: [c, c, c,
      { ...c, lead: '' }] })), /lacks lead/);
    assert.deepEqual(Object.keys(parseCards(JSON.stringify({ cards: [{
      ...c, extra: 'x' }, c, c, c] }))[0]), [...Object.keys(c),
    'carries']);
    assert.equal(parseCards(JSON.stringify({ cards: [c, c, c, c] }))[0]
      .carries, 'film', 'the same answer in both words');
  });

test('the gates drop a typed fact; a twin and a stock look go back',
  async () => {
    const o = madeOrder().order;
    const r = await draftCards(o, deps(o));
    const g = gateCards(o, r.cards);
    assert.equal(g.kept.length, 11);
    assert.deepEqual(g.dropped.map((x) => x.id), ['card-p-4']);
    assert.ok(g.kept.some((c) => c.id === 'card-s-4'), '5br: a note');
    assert.ok(g.kept.every((c) => !g.dropped.some((x) => x.id === c.id)));
    assert.match(g.again.find((x) => x.id === 'card-b-4').faults[0],
      /says what card card-b-1 says/);
  });
