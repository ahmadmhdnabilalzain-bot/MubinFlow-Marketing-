// A silent manager holds back no side that is due, on the tools' road too.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as r from '../packages/engine/src/marketing/index.ts';
import { pointed } from './lib/points-testkit.mjs';
import { unfinished } from './lib/talk-unfinished.mjs';

const AT = '2026-12-01T09:00:00.000Z';
const ASKER = 'quality-reviewer', MAKER = 'generation-specialist';

test('the other side is asked though the manager gives no words',
  async () => {
    const talks = [r.marketingTalkForced(r.marketingTalkOpen({
      id: 'o1:film', client: 'demo', channel: 'consult', opener: ASKER,
      to: MAKER, question: 'The light is cold.' }, AT))];
    const heard = [];
    let rulings = 0, now = AT, down = true;
    const run = () => unfinished({ talks, on: { approvals: [] },
      order: 'o1', matter: 'film', at: () => now,
      material: () => 'The film.',
      rule: async () => (rulings++ && down ? pointed('ruling', { words: '' })
        : pointed('ruling', { stands: false, words: 'Warm the light.' })),
      have: async (who) => {
        heard.push(who);
        const yes = who === MAKER || !down;
        return pointed('receipt', { confirmed: yes,
          words: yes ? 'I warm it.' : 'How warm?' });
      } }).catch(() => undefined);
    await run();
    assert.ok(rulings > 1, 'the manager was asked about the question');
    assert.deepEqual(heard, [ASKER, MAKER]);
    // the manager's own time: it answers, and the asker is asked on it
    [now, down] = ['2026-12-01T09:10:00.000Z', false];
    await run();
    assert.deepEqual(heard.slice(2), [ASKER]);
    assert.equal(talks[0].state, 'confirmed');
  });
