// RULE (e) on the tools road: after four silences of the one who checks,
// each with its whole wait, the manager reads in its place, and its yes
// or no stands as the checker's. Any answer starts the count again; a
// call that failed or was not due is no silence.
import './lib/ts-load.mjs';
import assert from 'node:assert/strict';
import test from 'node:test';
import { onNewWork } from './lib/talk-ruling.mjs';
import { askerCheck, checked } from './lib/talk-seat.mjs';
import { LATER, settle } from './lib/talks.mjs';
import { lifting } from './lib/had-testkit.mjs';
import { liftSeat } from './lib/talk-seats.mjs';

const T0 = Date.parse('2027-01-01T09:00:00Z');
const YES = '{"settled":true,"words":"It is right now."}';
const NO = '{"settled":false,"words":"Still wrong."}';

/** A road with work it keeps aside until it is read: `w.used` is what
 * the step goes on with. `w.say` is the checker, `w.boss` the manager. */
function world(t) {
  t.mock.timers.enable({ apis: ['Date'], now: T0 });
  const w = { made: 0, used: 0, kept: 0, asks: 0, mutes: 0, bossAsks: 0,
    say: '', boss: true, talks: [] };
  const work = onNewWork(() => w.kept, async () => {
    w.made += 1;
    w.kept = w.made;
  });
  const act = checked(work, async (talk) => {
    const yes = await askerCheck(talk, async () => {
      w.asks += 1;
      const { say } = w;
      if (say instanceof Error) throw say;
      // a no is said once: what is made on it is met with silence again
      if (say === NO) w.say = '';
      if (say === '') w.mutes += 1;
      return say;
    }, { work: w.kept });
    if (yes) w.used = w.kept;
    return yes;
  });
  const spec = { id: 'copy-review:p1', channel: 'copy-review',
    opener: 'creative-director', answerer: 'copywriter', about: 'x',
    answer: 'y', spent: true, read: async () => LATER,
    again: async () => LATER, act, material: () => `page ${w.kept}`,
    have: async () => ({ confirmed: true, words: 'I have it.' }),
    lift: liftSeat(async (_seat, task) => lifting(task, 'light')),
    rule: async (talk) => {
      if (!talk.turns.some((x) => x.kind === 'ruling')) {
        return { stands: false, words: 'Mend it.' };
      }
      w.bossAsks += 1;
      return { stands: false, takeBack: w.boss, words: 'I have read it.' };
    } };
  /** A run `min` minutes after the last one. */
  w.run = async (min = 721) => {
    t.mock.timers.setTime(Date.now() + min * 60_000);
    await settle(w.talks, spec).catch((e) => e);
  };
  /** Runs until the checker has been silent `n` times in all, or 30
   * runs: a wrong count must fail, not spin. */
  w.mute = async (n) => {
    for (let i = 0; i < 30 && w.mutes < n; i += 1) await w.run();
  };
  return w;
}

const talk = (w) => w.talks[0];

test('silent once: asked again about the same work', async (t) => {
  const w = world(t);
  await w.run(0);
  w.say = YES;
  await w.run(11);
  assert.deepEqual([w.made, w.used, w.bossAsks], [1, 1, 0]);
  assert.ok(talk(w).acted);
});

test('after four whole waits the manager reads; its yes is the yes',
  async (t) => {
    const w = world(t);
    await w.mute(4);
    await w.run(5);
    assert.equal(w.bossAsks, 0, 'the fourth wait is not out');
    await w.run();
    assert.equal(w.bossAsks, 1);
    assert.ok(talk(w).acted, 'the work goes on');
    assert.deepEqual([w.made, w.used], [1, 1]);
    await w.run();
    assert.deepEqual([w.made, w.asks, w.bossAsks], [1, 4, 1]);
  });

test('the manager\'s no is the checker\'s no: the maker works again',
  async (t) => {
    const w = world(t);
    w.boss = false;
    await w.mute(4);
    await w.run();
    assert.deepEqual([w.bossAsks, w.used], [1, 0]);
    w.say = YES;
    await w.run();
    await w.run();
    assert.deepEqual([w.made, w.used, w.bossAsks], [2, 2, 1]);
  });

test('a no after silences starts the count again', async (t) => {
  const w = world(t);
  await w.mute(3);
  w.say = NO;
  await w.run();
  // on the new work: three silences more hand nothing to the manager
  await w.mute(6);
  await w.run();
  assert.equal(w.bossAsks, 0, 'old silences were counted');
  assert.equal(w.mutes, 7, 'the fourth on the new work');
  await w.run();
  assert.equal(w.bossAsks, 1);
});

test('a call that failed or was not due is no silence', async (t) => {
  const w = world(t);
  await w.mute(2);
  w.say = new Error('the door refused the call: our fault');
  for (let i = 0; i < 4; i += 1) await w.run();
  w.say = '';
  for (let i = 0; i < 20; i += 1) await w.run(0);
  await w.mute(4);
  assert.equal(w.bossAsks, 0, 'a failure or a wait was counted');
  // two asks in one instant are one wait: one more, then the manager
  await w.run();
  await w.run();
  assert.equal(w.bossAsks, 1);
});

test('a manager\'s reply with no yes or no is no answer at all', async (t) => {
  const w = world(t);
  w.boss = undefined;
  await w.mute(4);
  await w.run();
  w.say = YES;
  await w.run();
  assert.deepEqual([w.made, w.used, talk(w).acted], [1, 0, undefined],
    'read as a no: the maker was asked again');
  w.boss = true;
  await w.run();
  assert.ok(talk(w).acted, 'asked again, its yes stands');
  assert.equal(w.made, 1);
});
