// A wish talk that is ruled on and not confirmed must still be able to end:
// it stops as a held talk (so it can be told and released), or the next run
// asks a seat again. A plain error that no run ever takes up is neither.
import 'tsx';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { settleWishes, wishFaults } from './lib/wish-checks.mjs';
import { talkProblems } from './lib/talks.mjs';
import { atHome } from './lib/talk-home.mjs';
import { had, jobTalks, lifting, ruled }
  from './lib/had-testkit.mjs';

const SEE = { say: 'Never use see.', ban: ['see'] };
const BAD = { caption: 'Come and see it' };
const GOOD = { caption: 'Come and try it' };

test('a ruled, unconfirmed wish talk can still end', async () => {
  const held = { talks: jobTalks() };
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

const seats = (o) => async (_seat, system, task = '') => {
  // a client's wish is no matter of taste
  const lift = lifting(task, 'client-no');
  if (lift) return lift;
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

/** A talk list at home on an order in memory, and its held rows. */
function homed(talks = []) {
  const order = {};
  atHome(talks, { on: order, job: 'J-test' });
  return { talks, rows: () => (order.approvals ?? []).map((x) => x.talk) };
}

test('held, then asked again by the run after a crash', async (tc) => {
  tc.mock.timers.enable({ apis: ['Date'], now: Date.now() });
  const o = { willing: false, asked: 0, stands: true };
  const held = { talks: jobTalks() };
  const first = await pass(o, held, async () => BAD);
  assert.equal(first.error?.name, 'TalkHeld');
  // only what was filed comes back after the crash
  const home = homed(JSON.parse(JSON.stringify(held)).talks);
  o.willing = true;
  o.asked = 0;
  // the side's next call is due 10 minutes after its last, not before
  tc.mock.timers.tick(11 * 60_000);
  const told = [];
  const second = await pass(o, home, async (_p, why) => {
    told.push(why.join(' | '));
    return GOOD;
  });
  assert.ok(o.asked > 0, 'the missing confirmation is asked');
  // the ruling lifts no wish of the client: held, and nothing is mended
  assert.match(second.error?.message ?? '', /is ruled "stands", not lifted/);
  assert.deepEqual(told, []);
  assert.deepEqual(home.rows(), [home.talks[0].id]);
});

test('a ruling never lifts a wish; it stays held with one row', async () => {
  const o = { willing: true, asked: 0, stands: true };
  const held = homed();
  let made = 0;
  const mend = async () => {
    made += 1;
    return BAD;
  };
  const first = await pass(o, held, mend);
  assert.match(first.error?.message ?? '', /is ruled "stands", not lifted/);
  const before = made;
  const second = await pass(o, held, mend);
  assert.match(second.error?.message ?? '', /is ruled "stands", not lifted/);
  assert.equal(made, before, 'nothing is made again until a new make');
  assert.deepEqual(held.rows(), [held.talks[0].id]);
});
