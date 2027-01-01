// A talk held on ruled work starts again by `reopen`, the answer to the
// talk-held alarm: fresh tries under the same limits, the releaser's words
// on the talk and in the maker's order, the asker asked anew.
import { noteLine } from './lib/usage-watch.mjs';
import 'tsx';
import assert from 'node:assert/strict';
import test from 'node:test';
import { had, ruled } from './lib/had-testkit.mjs';
import { onNewWork, reopen } from './lib/talk-ruling.mjs';
import { askerCheck, checked } from './lib/talk-seat.mjs';
import { settle, talkProblems } from './lib/talks.mjs';

const WORDS = 'The line is back up: write it now.';

/** `asker`: what it replies; `dead` makes the maker throw. */
function world({ asker, dead = false }) {
  const w = { page: 'first', orders: [], asks: 0, talks: [], asker, dead };
  w.run = () => settle(w.talks, { id: 'copy-review:1',
    channel: 'copy-review', opener: 'creative-director',
    answerer: 'copywriter', about: 'the heading', answer: 'the page',
    material: () => 'the draft',
    spent: true, rule: async () => ruled('Say the hour.', false),
    have: async () => had('I have it.'),
    act: checked(onNewWork(() => w.page, async (order) => {
      w.orders.push(order);
      if (w.dead) {
        // a paid make sent and broken: each is one of the two tries
        noteLine({ callId: `c${w.orders.length}`, provider: 'fal' });
        throw new Error('OUTAGE 529');
      }
      w.page = `try ${w.orders.length}`;
    }), (t) => askerCheck(t, async () => {
      w.asks += 1;
      return JSON.stringify(w.asker);
    }, { page: w.page })) });
  // four runs; `t` given, each comes once every wait is over (6 h at most)
  w.spend = async (t) => {
    for (let n = 0; n < 4; n += 1) {
      t?.mock.timers.tick(360 * 60_000);
      await w.run().catch(() => {});
    }
  };
  w.release = () => { w.talks[0] = reopen(w.talks[0], WORDS); };
  return w;
}

const YES = { settled: true, words: 'That is it.' };
const NO = { settled: false, words: 'The hour is missing.' };

// a release after both tries are used buys exactly one more; this maker's
// try is a make, so an outage uses one
for (const [name, how, tries, asks, why, after] of [
  ['two outages', { asker: YES, dead: true }, 2, 0, /OUTAGE 529/, [3, 0]],
  ['a no', { asker: NO }, 2, 2, /hour is missing/, [3, 3]],
  ['silence', { asker: {} }, 1, 4, /no answer/, [2, 8]]]) {
  test(`held after ${name}: reopens, and holds at the same limits`,
    async (t) => {
      t.mock.timers.enable({ apis: ['Date'], now: Date.now() });
      const w = world(how);
      await w.spend(t);
      assert.deepEqual([w.orders.length, w.asks], [tries, asks]);
      assert.match(talkProblems(w.talks)[0], why);
      // a run before any wait is over asks and makes nothing
      await w.run().catch(() => {});
      assert.deepEqual([w.orders.length, w.asks], [tries, asks]);
      w.release();
      await w.spend(t);
      assert.deepEqual([w.orders.length, w.asks], after);
      assert.equal(talkProblems(w.talks).length, 1);
      assert.match(w.orders.at(-1), /Say the hour\./);
      assert.ok(w.orders.at(-1).includes(WORDS));
      assert.ok(w.talks[0].turns.some((x) => x.text === WORDS
        && x.by === 'person'));
    });
}

test('a reopened talk closes on new work the asker takes', async () => {
  const w = world({ asker: NO });
  await w.spend();
  w.release();
  w.asker = YES;
  await w.run();
  assert.deepEqual(talkProblems(w.talks), []);
  assert.equal(w.page, 'try 3');
});

test('only a held talk is reopened, and only with words', async () => {
  const w = world({ asker: YES });
  await w.run();
  assert.throws(() => w.release(), /is not held/);
  const held = world({ asker: NO });
  await held.spend();
  assert.throws(() => reopen(held.talks[0], '  '), /words/);
  held.release();
  assert.throws(() => held.release(), /is not held/);
});
