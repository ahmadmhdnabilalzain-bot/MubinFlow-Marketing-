// A vague change is not guessed at: every ask of the one who acts says to
// ask about the point, the one who gave it answers in full, and only then
// is work made. Both roads.
import test from 'node:test';
import assert from 'node:assert/strict';
import { MARKETING_RULING_STANDS } from '../packages/contract/src/index.ts';
import * as r from '../packages/engine/src/marketing/index.ts';
import { pointed, pointedSeats } from './lib/points-testkit.mjs';
import { HAVE_ASK } from './lib/talks.mjs';
import { TAKE_ASK } from './lib/talk-take.mjs';
import { UNCLEAR_ASK } from './lib/talk-hollow.mjs';
import { unfinished } from './lib/talk-unfinished.mjs';

const AT = '2026-12-01T09:00:00.000Z';
const VAGUE = 'make it more exciting';
const EXACT = 'Set the headline to 48px in the brand red.';
const ASKER = 'quality-reviewer', MAKER = 'generation-specialist';
const talk = () => r.marketingTalkForced(r.marketingTalkOpen({
  id: 'o1:film', client: 'demo', channel: 'consult', opener: ASKER,
  to: MAKER, question: 'The light is cold.' }, AT));

/** The maker asks about a vague point and takes an exact one. */
function seats() {
  const seen = { said: [], rulings: [] };
  return { seen,
    rule: () => {
      const words = seen.rulings.length ? EXACT : VAGUE;
      seen.rulings.push(words);
      return words;
    },
    have: (who, answer) => {
      if (who !== MAKER || answer.includes(EXACT)) {
        return { confirmed: true, words: 'I set it.' };
      }
      seen.said.push('asks');
      return { confirmed: false, words: 'Which part, and what to?' };
    } };
}

test('every ask of the one who acts says to ask, not to guess', () => {
  for (const ask of [MARKETING_RULING_STANDS, HAVE_ASK, TAKE_ASK]) {
    assert.ok(ask.includes(UNCLEAR_ASK), ask);
  }
});

test('engine: the point is asked about and answered before it is taken',
  async () => {
    const s = seats();
    const eng = pointedSeats({ rule: async () => s.rule(),
      have: async (who, t) => s.have(who, t.answer + t.turns
        .map((x) => x.text).join(' ')) });
    const t = await r.marketingTalkUp(talk(), eng, () => AT,
      () => undefined);
    assert.deepEqual(s.seen.rulings, [VAGUE, EXACT]);
    assert.deepEqual(s.seen.said, ['asks']);
    assert.equal(t.state, 'confirmed');
  });

test('tools: the same', async () => {
  const s = seats(), talks = [talk()];
  // a "stands" that lifts nothing keeps its own row, by an older rule
  await assert.rejects(unfinished({ talks, on: { approvals: [] }, order: 'o1',
    matter: 'film', at: () => AT, material: () => 'The film.',
    rule: async () => pointed('ruling', { stands: true, words: s.rule() }),
    have: async (who, t) => pointed('receipt',
      s.have(who, JSON.stringify(t))) }), /not lifted/);
  assert.deepEqual(s.seen.rulings, [VAGUE, EXACT]);
  assert.deepEqual(s.seen.said, ['asks']);
  assert.equal(talks[0].state, 'confirmed');
});
