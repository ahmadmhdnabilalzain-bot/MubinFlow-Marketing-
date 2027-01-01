// The asker's "no" to ruled work is not the end after one make (the lead
// on LEDGER 5dp): the maker gets the words whole and makes again. Paid
// work: two makes in all, over every run. Free work: then the manager.
import 'tsx';
import assert from 'node:assert/strict';
import test from 'node:test';
import { had, ruled, jobTalks, tookIt } from './lib/had-testkit.mjs';
import { held, onNewWork } from './lib/talk-ruling.mjs';
import { askerCheck } from './lib/talk-seat.mjs';
import { settle } from './lib/talks.mjs';

const NO = 'No: the hour is still not there. '.repeat(40).trim();
const no = JSON.stringify({ settled: false, words: NO });
const yes = '{"settled":true,"words":"I work from it."}';

/** A run, then one 11 minutes on: an asker that says the very same words
 * again is asked at its time, whatever is new. */
async function twice(c, w) {
  c.mock.timers.enable({ apis: ['Date'], now: Date.now() });
  await w.run();
  c.mock.timers.tick(11 * 60_000);
  return w.run();
}

/** `checks`: the asker's answer to each make in turn. */
function world({ checks, free = false, rulings = [['Say the hour.', false]] }) {
  const made = [];
  const talks = jobTalks();
  let n = 0;
  let r = 0;
  const work = onNewWork(() => made.length, async () => {}, { free });
  const act = Object.assign(async (order, t) => {
    made.push(order);
    const ok = await askerCheck(t, async () => checks[n++], {});
    return ok ? { event: 'Made.' } : { nothing: true };
  }, { counted: true, free: work.free });
  const spec = { id: 'x/1', channel: 'direction', opener: 'copywriter',
    answerer: 'creative-director', about: 'Usable?', answer: 'Draft.',
    again: async () => 'Still.', save: () => {},
    read: async () => ({ settled: false, words: 'No hour.' }),
    material: () => 'the draft',
    rule: async () => {
      const [words, stands] = rulings[r++];
      return stands === 'back' ? tookIt(words) : ruled(words, stands);
    },
    have: async () => had('I have it.'), act };
  const run = () => settle(talks, spec);
  return { run, made, talks, rules: () => r };
}

test('paid: the maker gets the no whole and makes once more', async () => {
  const w = world({ checks: [no, yes] });
  const t = await w.run();
  assert.equal(w.made.length, 2);
  assert.ok(w.made[1].includes(NO));
  assert.ok(t.acted);
  assert.equal(held(t), false);
});

test('paid: held when both makes are spent, over all runs', async () => {
  const w = world({ checks: [no, no] });
  await w.run();
  await w.run();
  assert.equal(w.made.length, 2);
  assert.equal(held(w.talks[0]), true);
  assert.equal(w.rules(), 1);
});

test('free: after two noes the manager is asked, then one more make',
  async (c) => {
    const w = world({ free: true, checks: [no, no, yes], rulings:
      [['Say the hour.', false], ['Put it in the headline.', false]] });
    const t = await twice(c, w);
    assert.equal(w.rules(), 2);
    assert.equal(w.made.length, 3);
    assert.ok(w.made[2].includes('Put it in the headline.'));
    assert.ok(t.acted);
  });

test('free: the manager says it stands, and nothing more is made',
  async (c) => {
    const w = world({ free: true, checks: [no, no], rulings:
      [['Say the hour.', false], ['I take it back: as made.', 'back']] });
    const t = await twice(c, w);
    assert.equal(w.made.length, 2);
    assert.equal(t.stands, true);
    assert.equal(t.state, 'confirmed');
    assert.equal(held(t), false);
  });

test('free: a third no holds the talk', async (c) => {
  const w = world({ free: true, checks: [no, no, no], rulings:
    [['Say the hour.', false], ['Put it on top.', false]] });
  await twice(c, w);
  assert.equal(w.made.length, 3);
  assert.equal(held(w.talks[0]), true);
});

test('no readable answer still holds after one make', async () => {
  const w = world({ checks: ['x', 'x', 'x'] });
  await w.run();
  await w.run();
  assert.equal(w.made.length, 1);
});
