// The second reading of a website picture prompt is a review of the loop
// (LEDGER 4ty): it names its model and its step. On its way to the live
// seat it loses `maker`, so the rules go with it (5br).
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { loopConfig, loopModels } from './lib/gen-loop-config.mjs';
import { pairRefusal } from './lib/claude-pair.mjs';
import { liveSeat, reviewed } from './lib/website-makers.mjs';

test('the second reading is asked as a review, on its model', async () => {
  const asked = [];
  const ask = async (q) => { asked.push(q); return { text: 'no' }; };
  await assert.rejects(reviewed('a draft', 'call-1', 'a brief', ask),
    /no readable answer/);
  const [q] = asked;
  assert.equal(pairRefusal(q.model), null);
  assert.deepEqual([q.model, q.step],
    [loopModels(loopConfig()).review, 'review']);
  assert.match(q.task, /## The draft\na draft/);
});

test('the live seat takes `maker` off a review, never off a write',
  async () => {
    const sent = [];
    const seat = liveSeat(async (q) => sent.push(q.maker));
    await seat({ maker: 'm', review: true });
    await seat({ maker: 'm' });
    assert.deepEqual(sent, [undefined, 'm']);
  });
