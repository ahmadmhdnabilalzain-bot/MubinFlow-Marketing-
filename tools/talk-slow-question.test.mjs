// A new question in a slow talk is ruled on first: at its side's time the
// manager answers it, then the side is asked. It is never left unanswered.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as r from '../packages/engine/src/marketing/index.ts';
import { pointed } from './lib/points-testkit.mjs';
import { unfinished } from './lib/talk-unfinished.mjs';

const at = (min) => new Date(Date.UTC(2026, 11, 1, 9, min)).toISOString();
const ASKER = 'quality-reviewer', MAKER = 'generation-specialist';

test('the manager rules on the waiting question before the side is asked',
  async () => {
    const talks = [r.marketingTalkForced(r.marketingTalkOpen({
      id: 'o1:film', client: 'demo', channel: 'consult', opener: ASKER,
      to: MAKER, question: 'The light is cold.' }, at(0)))];
    const calls = [];
    let min = 0, rulings = 0, questions = 0, done = false;
    const run = () => unfinished({ talks, on: { approvals: [] },
      order: 'o1', matter: 'film', at: () => at(min),
      material: () => 'The film.',
      rule: async () => {
        calls.push('rule');
        return pointed('ruling', { stands: false,
          words: `Set the headline to ${40 + (rulings += 1)}px.` });
      },
      have: async (who) => {
        calls.push(who);
        const yes = who === ASKER || done;
        return pointed('receipt', { confirmed: yes,
          words: yes ? 'I set it.' : `Question ${questions += 1}?` });
      } }).catch(() => undefined);
    await run();
    assert.equal(r.marketingTalkSlow(talks[0]), true, `${calls}`);
    const before = calls.length;
    min = 10;
    done = true;
    await run();
    // new words from the manager ask both sides for their yes again
    assert.deepEqual(calls.slice(before), ['rule', MAKER, ASKER], `${calls}`);
    assert.ok(talks[0].turns.filter((x) => x.kind === 'ruling').length > 3);
  });
