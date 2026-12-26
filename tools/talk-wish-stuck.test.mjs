// A wish talk that is ruled on and not confirmed must still be able to end:
// it stops as a held talk (so it can be told and released), or the next run
// asks a seat again. A plain error that no run ever takes up is neither.
import 'tsx';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { settleWishes, wishFaults } from './lib/wish-checks.mjs';
import { talkProblems } from './lib/talks.mjs';
import { had, jobTalks, ruled } from './lib/had-testkit.mjs';

const SEE = { say: 'Never use see.', ban: ['see'] };
const BAD = { caption: 'Come and see it' };
const GOOD = { caption: 'Come and try it' };

test('a ruled, unconfirmed wish talk can still end', async () => {
  const held = {};
  let willing = false;
  let asked = 0;
  const say = async (_seat, system) => {
    asked += 1;
    if (system.includes('did not agree')) {
      return ruled('Drop the word.', false);
    }
    if (system.includes('you have this ruling')) {
      return willing ? had('I have it.')
        : '{"confirmed":false,"words":"Not yet."}';
    }
    return JSON.stringify({ settled: true, words: 'I take this piece.' });
  };
  const run = () => settleWishes(BAD, { id: 'o1/wish', held, say,
    check: (w) => wishFaults([SEE], w),
    mend: async () => (willing ? GOOD : BAD) });
  const first = await run().then(() => null, (e) => e);
  assert.ok(first, 'the piece is stopped');
  assert.ok(talkProblems(held.talks).length, 'its talk is unfinished');
  willing = true;
  asked = 0;
  const second = await run().then(() => null, (e) => e);
  assert.ok(first.name === 'TalkHeld' || asked > 0,
    `no seat asked again and no held talk: ${second?.message}`);
});

const seats = (o) => async (_seat, system) => {
  if (system.includes('did not agree')) {
    return ruled('Drop the word.', o.stands);
  }
  if (system.includes('you have this ruling')) {
    o.asked += 1;
    return o.willing ? had('I have it.')
      : '{"confirmed":false,"words":"Not yet."}';
  }
  return JSON.stringify({ settled: false, words: 'Still says see.' });
};
const pass = (o, held, mend) => settleWishes(BAD, { id: 'o1/wish', held,
  say: seats(o), mend, check: (w) => wishFaults([SEE], w) })
  .then((piece) => ({ piece }), (error) => ({ error }));

test('held, then asked again by the run after a crash', async () => {
  const o = { willing: false, asked: 0, stands: true };
  const held = { talks: jobTalks() };
  const first = await pass(o, held, async () => BAD);
  assert.equal(first.error?.name, 'TalkHeld');
  // only what was filed comes back after the crash
  const filed = JSON.parse(JSON.stringify(held));
  jobTalks(filed.talks);
  o.willing = true;
  o.asked = 0;
  const told = [];
  const second = await pass(o, filed, async (_p, why) => {
    told.push(why.join(' | '));
    return GOOD;
  });
  assert.ok(o.asked > 0, 'the missing confirmation is asked');
  // the ruling lets the draft stand; the client's wish does not
  assert.match(told.at(-1), /standing wish.*Drop the word/);
  assert.deepEqual(second.piece, GOOD);
});

test('a ruling never lifts a wish; the work goes back each run', async () => {
  const o = { willing: true, asked: 0, stands: true };
  const held = {};
  let made = 0;
  const mend = async () => {
    made += 1;
    return BAD;
  };
  const first = await pass(o, held, mend);
  assert.match(first.error?.message ?? '', /breaks a standing wish/);
  const before = made;
  const second = await pass(o, held, mend);
  assert.ok(second.error, 'still refused');
  assert.ok(made > before, 'the writer is asked again');
});
