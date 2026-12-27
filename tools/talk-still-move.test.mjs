// A move of the rules that changes nothing ends the talk's run: the same
// talk would ask the same move again, for ever. Counted in asks, so a loop
// fails, never hangs.
import 'tsx';
import assert from 'node:assert/strict';
import test from 'node:test';
import { atHome } from './lib/talk-home.mjs';
import { settle, talkRules } from './lib/talks.mjs';

test('a move that changes nothing is asked once, then the run stops',
  async () => {
    const rules = await talkRules();
    const real = rules.marketingTalkAgain;
    rules.marketingTalkAgain = (t) => ({ ok: true, talk: t });
    const talks = [];
    atHome(talks, { on: {}, job: 'J1' });
    let asks = 0;
    try {
      await assert.rejects(settle(talks, { id: 'x/1', channel: 'direction',
        opener: 'copywriter', answerer: 'creative-director',
        about: 'Usable?', answer: 'Draft.',
        read: async () => {
          if ((asks += 1) > 20) throw new Error('the loop does not end');
          return { settled: false, words: 'No hour.' };
        },
        again: async () => 'Still.' }), /a move changed nothing/);
    } finally { rules.marketingTalkAgain = real; }
    assert.equal(asks, 1);
  });
