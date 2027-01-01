// A check whose asker is not to be asked now (a call just made has its
// wait running) is no refusal: nothing is filed and the act waits.
import './lib/ts-load.mjs';
import assert from 'node:assert/strict';
import test from 'node:test';
import { recorded } from './lib/talk-ask.mjs';
import { realWork } from './lib/talk-maker.mjs';
import { askerCheck, checked } from './lib/talk-seat.mjs';
import { LATER } from './lib/talks.mjs';

/** A ruled talk whose asker was just called, by a run that then died. */
async function waiting() {
  const at = new Date().toISOString();
  const say = (by, kind) => ({ by, kind, text: 'Said.', at });
  const t = { id: 't/1', asker: 'quality-reviewer', to: 'copywriter',
    ruler: 'managing-director', state: 'answered', askedAt: at,
    turns: [say('quality-reviewer', 'ask'), say('copywriter', 'answer'),
      say('managing-director', 'ruling')] };
  await recorded(t, t.asker);
  return t;
}
const never = () => assert.fail('nobody is asked');

test('the check says it is not due and files nothing', async () => {
  const t = await waiting();
  const turns = t.turns.length;
  await assert.rejects(askerCheck(t, never, { work: 'w' }),
    { name: 'NotDue' });
  assert.equal(t.turns.length, turns);
});

test('an act whose check waits is not a try that came to nothing',
  async () => {
    const t = await waiting();
    const act = checked(async () => 'New work.',
      (x) => askerCheck(x, never, { work: 'w' }));
    assert.equal(await act('Keep it.', t), LATER);
  });

test('changed work whose check waits uses no try', async () => {
  const t = await waiting();
  let work = 'old';
  const act = realWork(() => work, async () => (work = 'new'), never);
  // 'later' is the outcome that counts no try
  assert.equal((await act('Keep it.', t)).outcome, 'later');
});
