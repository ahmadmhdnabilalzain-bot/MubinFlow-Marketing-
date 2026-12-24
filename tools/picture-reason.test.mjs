// The reason before the direction (LEDGER 5cm), planted. A stand-in seat
// answers: the judge's meaning is unproven until a paid run.
import assert from 'node:assert/strict';
import test from 'node:test';
import { reasonFaults } from './lib/picture-reason-check.mjs';
import { reasonFor } from './lib/picture-reason.mjs';
import { standReason } from './lib/picture-direction-testkit.mjs';

const LINES = [{ callId: 'stand-d1', outcome: 'ok' }];
const docs = Object.fromEntries(['strategy', 'pillar', 'scenario', 'words']
  .map((k) => [k, standReason()[k].file]));
const { judged: _j, ...chain } = standReason();

/** A seat that files `said` and judges it `generic`. */
const seat = (said, generic, seen = []) => async (q) => {
  seen.push(q);
  return q.task.startsWith('Would this reason')
    ? { text: JSON.stringify({ generic, why: 'a stand-in says so' }),
      callId: 'stand-judge' }
    : { text: JSON.stringify(said), callId: 'stand-chain' };
};

test('a full reason on filed documents stands', () => {
  assert.deepEqual(reasonFaults(standReason(), LINES), []);
});

test('planted: no reason, and no judge\'s yes, are refused', () => {
  assert.match(reasonFaults(undefined, LINES).join(), /no filed reason/);
  assert.match(reasonFaults(chain, LINES).join(), /no judge has passed/);
  assert.match(reasonFaults(standReason('made-up'), LINES).join(),
    /no judge has passed/);
});

test('planted: words made up at this step are refused', () => {
  const bad = { ...standReason(), pillar: { ...chain.pillar,
    quote: 'a pillar nobody ever filed anywhere' } };
  assert.match(reasonFaults(bad, LINES).join(), /pillar quote is not in/);
});

test('planted: the trade\'s table and worker is refused', async () => {
  const stock = { ...chain, who: 'People who want furniture for a home',
    mustChange: 'They think of this furniture firm',
    ideas: ['a table and a worker fixing it', 'a sofa in a room',
      'a chair by a window'].map((idea) => ({ idea,
      why: 'it shows what the trade sells' })) };
  const seen = [];
  await assert.rejects(reasonFor({ piece: 'a furniture firm: a table and a '
    + 'worker', docs, ask: seat(stock, true, seen) }),
  /fits any firm of the trade/);
  assert.match(seen[1].task, /a table and a worker fixing it/);
});

test('the business\'s own reason passes, on the judge\'s call', async () => {
  const got = await reasonFor({ piece: 'a corner table', docs,
    ask: seat(chain, false) });
  assert.equal(got.judged.callId, 'stand-judge');
});

test('planted: with no strategy on file there is no reason', async () => {
  await assert.rejects(reasonFor({ piece: 'x', ask: seat(chain, false),
    docs: { ...docs, strategy: undefined } }), /no filed strategy/);
});
