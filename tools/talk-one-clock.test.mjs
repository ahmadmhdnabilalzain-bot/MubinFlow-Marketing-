// One clock: the engine and the order tools say the same times for a talk
// held by silence. The tools' half is tools/lib/talk-due.mjs.
import assert from 'node:assert';
import { test } from 'node:test';
import './lib/ts-load.mjs';

const { marketingTalkOpen, marketingTalkUnheard, marketingTalkSilent } =
  await import('../packages/engine/src/marketing/talks.ts');
const { marketingTalkCalled } = await import(
  '../packages/engine/src/marketing/talk-calls.ts');
const { marketingTalkWake, marketingTalkWakeAt } = await import(
  '../packages/engine/src/marketing/talk-wake.ts');
const at = (min) => new Date(Date.UTC(2026, 0, 1, 0, min)).toISOString();
const who = 'marketing-strategist';

test('engine and tools name the same minute for every wake', async () => {
    const { dueAfter } = await import('./lib/talk-due.mjs');
    let t = marketingTalkOpen({ id: 't', client: 'demo-client',
      channel: 'consult', opener: 'copywriter', to: who, question: 'q' },
    at(0));
    // each asking is a call on record, ended by the silence that met it
    const asked = (min) => marketingTalkUnheard(
      marketingTalkCalled(t, who, 'answer', at(min)), who, at(min));
    do t = asked(0); while (!marketingTalkSilent(t, who));
    for (let n = 0; n < 40; n += 1) {
      assert.equal(marketingTalkWakeAt(t), at(dueAfter(n)), `wake ${n}`);
      t = marketingTalkWake(t, at(dueAfter(n))).talk;
      t = asked(dueAfter(n));
    }
  });
