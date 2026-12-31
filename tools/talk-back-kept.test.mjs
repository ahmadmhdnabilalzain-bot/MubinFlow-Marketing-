// A talk asked again from its shelf stores each call before the ask
// (LEDGER 5df): a seat that throws leaves its call on file as failed.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as r from '../packages/engine/src/marketing/index.ts';
import { pointedSeats } from './lib/points-testkit.mjs';
import { askAgain } from './lib/talk-shelf.mjs';

const at = (min) => new Date(Date.parse('2026-12-07T09:00:00Z')
  + min * 60_000).toISOString();
const broke = async () => { throw new Error('the seat broke'); };
const opened = () => r.marketingTalkForced(r.marketingTalkOpen({ id: 'f1',
  client: 'demo', channel: 'consult', opener: 'copywriter',
  to: 'graphic-designer', question: 'The light is cold.' }, at(0)));

/** `t` asked again through seats that break; what was stored last. */
async function stored(t, min, seats) {
  let kept;
  await askAgain('J1', pointedSeats(seats))(t, at(min),
    async (x) => { kept = JSON.parse(JSON.stringify(x)); })
    .catch(() => undefined);
  return kept;
}

test('a manager not yet heard: the call that throws is on file', async () => {
  const t = r.marketingTalkMute(opened(), 'creative-director', at(0));
  const kept = await stored(t, 10, { rule: broke, have: broke });
  assert.equal(kept?.calls.at(-1).by, 'creative-director');
  assert.equal(kept.calls.at(-1).end, 'failed');
});

test('a ruling not yet confirmed: the call that throws is on file',
  async () => {
    const t = await r.marketingTalkUp(opened(), pointedSeats({
      rule: async () => ({ stands: false, words: 'Warm the light.' }),
      have: async () => ({ confirmed: false, words: 'Which light?' }),
    }), () => at(1), () => {});
    const had = t.calls.length;
    const kept = await stored(t, 400, { rule: broke, have: broke });
    assert.ok(kept?.calls.length > had, 'no call was stored');
    assert.equal(kept.calls.at(-1).end, 'failed');
  });
