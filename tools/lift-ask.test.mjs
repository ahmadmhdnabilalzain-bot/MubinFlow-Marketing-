// The one shared question on a "stands" (lift-ask.mjs): the reviewer's seat
// lists its own findings, a second seat reads apart, and it lifts only where
// both say taste for the same quote and no sentence is left out.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { liftAsk } from './lib/lift-ask.mjs';

const REVIEW = 'The light is flat. The crop is tight.';
const f = (kind, quote) => ({ finding: quote, fault: quote, kind, quote });
const mine = (rows) => JSON.stringify({ findings: rows.map(({ finding,
  kind, quote }) => ({ finding, kind, quote })) });
const theirs = (rows) => JSON.stringify({ faults: rows.map(({ fault, kind,
  quote }) => ({ fault, kind, quote })) });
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
      assert.equal(w.asked.length, 1);
      said = mine(TASTE);
      ms = 10 * 60_000;
      assert.equal((await w.run()).lifted, true);
      assert.equal(w.asked.length, 3);
      assert.ok(w.saved() >= 2);
    });
}
