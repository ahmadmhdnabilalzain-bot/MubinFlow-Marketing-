import assert from 'node:assert/strict';
import { test } from 'node:test';
import { mendTalk } from './lib/talk-seats.mjs';
import { jobTalks, lifting, ruled } from './lib/had-testkit.mjs';
import { liftSeat } from './lib/talk-seats.mjs';

const up = { rule: async () => ruled('It stays as it is.'),
  // text cut off is a defect, never taste
  lift: liftSeat(async (_seat, task) => lifting(task, 'defect')),
  have: async () => ({ confirmed: true, words: 'I have it.' }),
  reread: async () => ({ settled: true, words: 'Mended: I accept it.' }),
  holds: async () => '1. The text is still cut off.' };

/** One run of the channel over faults that stand until `mends` mends. */
async function run(talks, mends) {
  let done = 0;
  const talk = await mendTalk(talks, { id: 'INT-m/screens/x', up,
    channel: 'app-look', opener: 'creative-director',
    answerer: 'web-developer', points: ['The text is cut off.'],
    look: async () => (done >= mends ? [] : ['The text is cut off.']),
    remake: async () => { done += 1; }, save: () => {} });
  return { talk, done };
}

test('the same fault on new work is a new talk, mended and confirmed',
  async () => {
    const talks = [];
    assert.equal((await run(talks, 1)).done, 1);
    const second = await run(talks, 1);
    assert.equal(second.done, 1, 'the fault was never mended');
    assert.equal(talks.length, 2);
    assert.equal(second.talk.state, 'confirmed');
  });

test('a ruled fault is not argued again', async () => {
  const talks = jobTalks();
  await run(talks, 99);
  assert.equal((await run(talks, 99)).done, 0);
  assert.equal(talks.length, 1);
  assert.deepEqual([talks[0].lifted, talks[0].notLifted],
    [false, 'a finding is defect']);
});
