// One clock: the engine and the order tools say the same times for a talk
// held by silence. The tools' half is tools/lib/talk-due.mjs; where the
// tree does not hold it yet, there is nothing to compare.
import assert from 'node:assert';
import fs from 'node:fs';
import { test } from 'node:test';
import './lib/ts-load.mjs';

const { marketingTalkOpen, marketingTalkUnheard, marketingTalkSilent } =
  await import('../packages/engine/src/marketing/talks.ts');
const { marketingTalkWake, marketingTalkWakeAt } = await import(
  '../packages/engine/src/marketing/talk-wake.ts');
const skip = !fs.existsSync(new URL('lib/talk-due.mjs', import.meta.url));
const at = (min) => new Date(Date.UTC(2026, 0, 1, 0, min)).toISOString();
const who = 'marketing-strategist';

test('engine and tools name the same minute for every wake', { skip },
  async () => {
    const { dueAfter } = await import('./lib/talk-due.mjs');
    let t = marketingTalkOpen({ id: 't', client: 'demo-client',
      channel: 'consult', opener: 'copywriter', to: who, question: 'q' },
    at(0));
    while (!marketingTalkSilent(t, who)) {
      t = marketingTalkUnheard(t, who, at(0));
    }
    for (let n = 0; n < 40; n += 1) {
      assert.equal(marketingTalkWakeAt(t), at(dueAfter(n)), `wake ${n}`);
      t = marketingTalkWake(t, at(dueAfter(n))).talk;
      t = marketingTalkUnheard(t, who, at(dueAfter(n)));
    }
  });
