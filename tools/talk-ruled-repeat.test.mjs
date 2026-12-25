// A seat that puts the same question to the same colleague again moves
// nothing: it is refused, then the call stops. Real door and talk,
// stand-in seats, nothing paid.
import 'tsx';
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { openTalkWorld } from './lib/open-talk-testkit.mjs';
import { had } from './lib/had-testkit.mjs';

const ASK = JSON.stringify({ ask: { to: 'web-developer',
  question: 'How long may the hero line be on a phone?' } });

test('the same question to the same colleague is not put twice',
  async () => {
    const w = openTalkWorld();
    let calls = 0;
    await assert.rejects(w.run((c) => {
      calls += 1;
      if (calls > 40) throw new Error('asked for ever');
      if (c.agent !== 'copywriter') {
        return c.task.includes('"confirmed"') ? had('I have it.')
          : 'Forty characters.';
      }
      if (!c.task.includes('## Your talks')) return ASK;
      return c.task.includes('has answered. If that settles')
        ? 'SETTLED: forty.' : ASK;
    }), /asked that already/);
    assert.equal(w.talks().length, 1);
  });
