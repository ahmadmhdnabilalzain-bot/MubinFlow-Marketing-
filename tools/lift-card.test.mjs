// A card preview's lift judges the findings alone: the reader's transcript,
// a screen id or the licence line never makes plain taste a hard matter.
import 'tsx';
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { findingsOf } from './lib/card-preview-talk.mjs';
import { lifting } from './lib/had-testkit.mjs';
import { liftSeat } from './lib/lift-seat.mjs';

const TRANSCRIPT = 'The light is flat; client-home; company-fleet; '
  + 'DET Licence No. 1633275';
const pictures = [{ faults: ['client-home: the light is flat'],
  said: TRANSCRIPT }];
const talk = () => ({ asker: 'quality-reviewer', to: 'generation-specialist',
  ruler: 'managing-director', question: 'q', turns: [{ by:
  'quality-reviewer', kind: 'again', text: TRANSCRIPT }] });
const lift = liftSeat(async (_s, task) => lifting(task, 'light'));

test('the transcript as the review holds plain taste for good', async () => {
  assert.equal((await lift(talk(), { work: '' })).lifted, false);
});

test('the findings alone lift plain taste', async () => {
  const review = findingsOf(pictures, ['client-home']);
  assert.equal(review, 'the screen: the light is flat');
  const got = await lift(talk(), { work: '', review });
  assert.equal(got.lifted, true, got.why);
});

test('a hard finding among them stays held', async () => {
  const review = findingsOf([{ faults: ['the price is wrong'] }]);
  assert.equal((await lift(talk(), { work: '', review })).lifted, false);
});
