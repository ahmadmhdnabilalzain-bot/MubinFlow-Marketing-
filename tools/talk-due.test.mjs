// A talk held by silence asks itself again in settle(): each silent side
// has one asking a wake, 10 and 60 minutes after it was held, then every
// 360, for ever, on its own count. The order's clock keeps the same minutes.
import 'tsx';
import assert from 'node:assert/strict';
import test from 'node:test';
import { dueAfter as orderDue }
  from '../packages/worker-service/src/order-held.ts';
import { dueAfter } from './lib/talk-due.mjs';
import { LATER, settle } from './lib/talks.mjs';

const T0 = Date.now();
const at = (m) => () => new Date(T0 + m * 60_000).toISOString();
const rule = async () => ({ stands: true, words: 'Cut it.' });

/** A ruled talk; `say` answers each side's confirmation. */
function talk(say) {
  const s = { talks: [], asked: 0, say };
  s.run = (m) => settle(s.talks, { id: 'copy-review:p1',
    channel: 'copy-review', opener: 'creative-director',
    answerer: 'copywriter', about: 'x', answer: 'y', spent: true,
    read: async () => LATER, again: async () => LATER, rule,
    material: () => 'the page',
    act: async () => LATER,
    have: async (seat) => { s.asked += 1;
      return s.have ? s.have(seat) : s.say; } }, at(m))
    .catch(() => {});
  return s;
}

const asksAt = async (s, minutes) => {
  const got = [];
  for (const m of minutes) {
    const was = s.asked;
    await s.run(m);
    if (s.asked > was) got.push([m, s.asked - was]);
  }
  return got;
};

test('both clocks have the same minutes', () => {
  for (let n = 0; n < 12; n += 1) assert.equal(dueAfter(n), orderDue(n));
});

test('silent: one asking a wake, and no count ends it', async () => {
  const s = talk({ words: '' });
  await s.run(0);
  // one asking for each of the two sides: one never stops the other
  assert.equal(s.asked, 2);
  // then 10, 60, 360 and 720 minutes after, and every 360 from there
  const minutes = [1, 5, 9, 11, 30, 61, 200, 361, 700, 721, 1081, 1441,
    1801, 2161, 2521, 2881, 3241];
  assert.deepEqual(await asksAt(s, minutes), [11, 61, 361, 721, 1081,
    1441, 1801, 2161, 2521, 2881, 3241].map((m) => [m, 2]));
});

test('a long gap is one wake, not the missed ones', async () => {
  const s = talk({ words: '' });
  await s.run(0);
  assert.deepEqual(await asksAt(s, [1000, 1001, 1002, 1081]),
    [[1000, 2], [1081, 2]]);
});

test('the answer at a wake confirms the side, and it goes on', async () => {
  const s = talk({ words: '' });
  await s.run(0);
  s.say = { confirmed: true, words: 'I have it.' };
  await s.run(11);
  assert.equal(s.talks[0].state, 'confirmed');
});

test('a side that still asks has not confirmed: asked again (4rd)',
  async () => {
    const s = talk({ confirmed: false, words: 'Which line?' });
    await s.run(0);
    // at 5 the side the last ruling is new to, at 11 the other's own wait
    assert.deepEqual(await asksAt(s, [5, 11]), [[5, 1], [11, 1]]);
  });

test('two takes made and refused: used-up work is never woken',
  async () => {
    const s = talk({ words: '' });
    await s.run(0);
    s.talks[0].turns.push({ by: 'copywriter', kind: 'event',
      refusal: true, text: 'No further take is bought.', at: at(1)() });
    assert.deepEqual(await asksAt(s, [11, 61, 361]), []);
  });

test('a side that stays silent keeps its own wait when the other answers',
  async () => {
  const s = talk({ words: '' });
  await s.run(0);
  await asksAt(s, [10, 60]);
  const who = [];
  // at 360 the first side answers; the other says nothing from then on
  s.have = async (seat) => {
    who.push(seat);
    return who[0] === seat ? { confirmed: true, words: 'I have it.' }
      : { words: '' };
  };
  await s.run(360);
  assert.equal(s.talks[0].turns.filter((x) => x.kind === 'confirm').length, 1);
  who.length = 1;
  const got = [];
  for (const m of [365, 370, 371, 420, 720]) {
    const before = who.length;
    await s.run(m);
    if (who.length > before) got.push(m);
  }
  assert.deepEqual(got, [720]);
});
