// The one shared question on a "stands" (lift-ask.mjs): the reviewer's seat
// lists its own findings, a second seat reads apart, and it lifts only where
// both say taste for the same quote and no sentence is left out.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { liftAsk } from './lib/lift-ask.mjs';

const REVIEW = 'The light is flat. The crop is tight.';
const f = (kind, quote) => ({ finding: quote, fault: quote, kind, quote });
const mine = (rows) => JSON.stringify({ verdict: 'fault', findings:
  rows.map(({ finding, kind, quote, count = 1 }) =>
    ({ finding, kind, quote, count })) });
const theirs = (rows) => JSON.stringify({ verdict: 'fault', faults:
  rows.map(({ fault, kind, quote, count = 1 }) =>
    ({ fault, kind, quote, count })) });
const TASTE = [f('light', 'The light is flat.'),
  f('crop', 'The crop is tight.')];

function world(first, second, now = () => 0) {
  const talk = {};
  const asked = [];
  let saved = 0;
  const run = () => liftAsk(talk, { review: REVIEW, work: 'the work',
    reviewer: 'creative-director', taken: ['creative-director', 'x'], now,
    save: () => { saved += 1; },
    ask: async (seat, task) => {
      asked.push({ seat, task });
      return task.includes('"findings"') ? first() : second();
    } });
  return { talk, asked, run, saved: () => saved };
}

test('both say taste for each quote: lifted, asked once each', async () => {
  const w = world(() => mine(TASTE), () => theirs(TASTE));
  assert.equal((await w.run()).lifted, true);
  assert.equal((await w.run()).lifted, true);
  assert.deepEqual(w.asked.map((a) => a.seat),
    ['creative-director', 'quality-reviewer']);
  assert.match(w.asked[0].task, /The crop is tight\.[\s\S]*the work|the work/);
  assert.doesNotMatch(w.asked[0].task, /stands|ruling|lift/i);
  assert.doesNotMatch(w.asked[1].task, /"light"|"crop"/);
});

for (const [name, first, second] of [
  ['the reviewer names a hard kind', [f('defect', TASTE[0].quote), TASTE[1]],
    TASTE],
  ['the second seat names a hard kind', TASTE,
    [TASTE[0], f('claim', TASTE[1].quote)]],
  ['a sentence is in no finding', [TASTE[0]], [TASTE[0]]],
  ['a quote is not in the review', [...TASTE, f('mood', 'Never said.')],
    TASTE],
  ['the second seat reads another quote', TASTE, [TASTE[0]]],
  ['the reviewer lists nothing', [], TASTE]]) {
  test(`${name}: nothing is lifted`, async () => {
    const w = world(() => mine(first), () => theirs(second));
    const got = await w.run();
    assert.equal(got.lifted, false);
    assert.ok(got.why);
  });
}

for (const [name, answer] of [['silence', ''], ['a blank object', '{}'],
  ['words', 'all good']]) {
  test(`${name} from the reviewer: asked again on the clock only`,
    async () => {
      let ms = 0;
      let said = answer;
      const w = world(() => said, () => theirs(TASTE), () => ms);
      assert.equal((await w.run()).waiting, true);
      ms = 9 * 60_000;
      await w.run();
      assert.equal(w.asked.length, 2, 'asked once more, then the clock');
      said = mine(TASTE);
      ms = 10 * 60_000;
      assert.equal((await w.run()).lifted, true);
      assert.equal(w.asked.length, 4);
      assert.ok(w.saved() >= 2);
    });
}

const rows = (xs) => xs.map(([quote, kind, count = 1]) =>
  ({ finding: 'p', fault: 'p', kind, quote, count }));
const ask2 = async (review, own, second) => {
  const talk = {};
  return liftAsk(talk, { review, reviewer: 'creative-director',
    taken: ['creative-director'], ask: async (_s, task) => (
      task.includes('"findings"') ? own : second) });
};
const both = (review, xs, ys = xs) => ask2(review, mine(rows(xs)),
  theirs(rows(ys)));

for (const quote of ['The', 'ال']) {
  test(`a tiny quote covers no sentence: ${quote}`, async () => {
    const review = 'The light is flat. The crop is tight. الإضاءة باهتة.';
    const got = await both(review, [[quote, 'light']]);
    assert.equal(got.lifted, false);
    assert.match(got.why, /unlisted/);
  });
}

test('two faults in one sentence: each counted by both seats', async () => {
  const review = 'The light is flat, the shop name is misread.';
  const q = review.slice(0, -1);
  assert.equal((await both(review, [[q, 'light']])).lifted, true,
    'one fault each, as said');
  assert.equal((await both(review, [[q, 'light']],
    [[q, 'light', 2], [q, 'mood', 2]])).lifted, false, 'numbers differ');
  assert.equal((await both(review, [[q, 'light', 2], [q, 'defect', 2]]))
    .lifted, false, 'one of them hard');
  assert.equal((await both(review, [[q, 'light', 2]])).lifted, false,
    'a count without its rows');
});

for (const [name, wrap] of [['words first', (a) => `I cannot read it. ${a}`],
  ['words after it', (a) => `${a} Form: {}`],
  ['no verdict', (a) => a.replace('"verdict":"fault",', '')]]) {
  test(`an answer with ${name} is unread, asked once more`, async () => {
    const asked = [];
    const talk = {};
    const good = mine(rows([['The light is flat', 'light']]));
    const got = await liftAsk(talk, { review: 'The light is flat.',
      reviewer: 'creative-director', taken: [], ask: async () => {
        asked.push(1);
        return wrap(good);
      } });
    assert.equal(got.waiting, true);
    assert.equal(asked.length, 2);
  });
}

for (const said of ['She does not look real.', 'The skin looks plastic.',
  'It looks fake.', 'لا يبدو حقيقياً.', 'بشرة بلاستيكية.']) {
  test(`not looking real is hard whatever the flag says: ${said}`,
    async () => {
      const got = await both(said, [[said.slice(0, -1), 'style']]);
      assert.equal(got.lifted, false);
    });
}
