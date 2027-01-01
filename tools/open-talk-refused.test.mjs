// A ruled open talk whose maker will not act stays this matter's talk
// (LEDGER 5dp): a rerun takes it up, and opens and buys nothing afresh.
import 'tsx';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { openTalkWorld } from './lib/open-talk-testkit.mjs';
import { had, ruled } from './lib/had-testkit.mjs';
import { sweepHeld } from './lib/held-sweep.mjs';
import { openRows } from './lib/held-rows.mjs';

const ask = JSON.stringify({ ask: { to: 'web-developer',
  question: 'How long may it be?' } });
const RULING = 'You are above both';

/** The manager rules it does not stand; the maker then will not act. */
const refusing = (w) => (c) => {
  if (c.task.includes(RULING)) return ruled('Keep it under forty.', false);
  if (c.task.includes('Do what the manager ruled')) {
    return '{"confirmed":false,"words":"I will not."}';
  }
  if (c.task.includes('you do not refuse it')) return had('I have it.');
  if (c.agent === 'web-developer') return 'Forty characters.';
  // a fresh call of the copywriter asks; it is never settled by the answer
  return !c.task.includes('## Your talks')
    || c.task.includes('has answered. If that settles') ? ask : 'Built.';
};

test('three reruns: one talk, one answered ruling, one held row', async () => {
  const w = openTalkWorld();
  const order = path.join(w.dir, 'order.json');
  const calls = [];
  for (let n = 0; n < 4; n += 1) {
    const before = w.seen.length;
    await assert.rejects(w.run(refusing(w)));
    calls.push(w.seen.length - before);
    if (!fs.existsSync(order)) fs.writeFileSync(order, '{}');
    sweepHeld(order, w.job);
  }
  // both sides are asked in the first run: a rerun calls no seat
  assert.deepEqual(calls.slice(1), [0, 0, 0], `calls ${calls}`);
  assert.equal(w.talks().length, 1);
  // the ruling, and the answer to the maker's one question
  assert.equal(w.seen.filter((c) => c.task.includes(RULING)).length, 2);
  assert.equal(openRows(order, w.job).length, 1);
});
