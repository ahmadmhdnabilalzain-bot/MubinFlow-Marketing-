// A ruling that stops work is never filed as acted (the lead on LEDGER
// 5ds): `acted` means the piece changed and the asker confirmed.
import 'tsx';
import assert from 'node:assert/strict';
import test from 'node:test';
import { had, ruled } from './lib/had-testkit.mjs';
import { stopped } from './lib/talk-ruling.mjs';
import { unsettled, waits } from './lib/talk-state.mjs';
import { settle } from './lib/talks.mjs';

const no = async () => ({ settled: false, words: 'No hour.' });

test('a talk with no maker to act is kept stopped, not acted', async () => {
  const talks = [];
  let rules = 0;
  const spec = { id: 'x/1', channel: 'direction', opener: 'copywriter',
    answerer: 'creative-director', about: 'Usable?', answer: 'Draft.',
    again: async () => 'Still.', act: null, read: no, save: () => {},
    material: () => 'the draft',
    rule: async () => { rules += 1; return ruled('Not as it is.', false); },
    have: async () => had('I have it.') };
  await settle(talks, spec);
  const t = talks[0];
  assert.equal(t.acted, undefined);
  assert.ok(t.stopped);
  assert.equal(stopped(t), true);
  assert.equal(waits(t), false);
  assert.equal(unsettled(t), false);
  const before = t.turns.length;
  await settle(talks, spec);
  assert.equal(talks.length, 1);
  assert.equal(talks[0].turns.length, before);
  assert.equal(rules, 1);
});
