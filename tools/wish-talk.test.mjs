// The wish-check talk (LEDGER 4zh): code's finding is an event, and every
// line a seat is filed as saying came from that seat's own call.
import 'tsx';
import assert from 'node:assert/strict';
import test from 'node:test';
import { had, ruled } from './lib/had-testkit.mjs';
import { settleWishes, wishFaults } from './lib/wish-checks.mjs';

const SEE = { say: 'Never use see.', ban: ['see'] };
const check = (w) => wishFaults([SEE], w);
const DIRECTOR = 'It keeps the wish now.';
const WRITER = 'I swapped the banned word.';
const say = async (seat, system) => {
  if (system.includes('did not agree')) return ruled('Drop it.', false);
  if (system.includes('you have this ruling')) return had('I have it.');
  return system.includes('Confirm or not')
    ? JSON.stringify({ settled: true, words: DIRECTOR }) : WRITER;
};

test('code finds the breach as an event; the seats speak for themselves',
  async () => {
    const held = {};
    await settleWishes({ caption: 'Come and see it' }, { id: 'o1/wish',
      check, held, say, mend: async () => ({ caption: 'Come and try it' }) });
    const turns = held.talks[0].turns.map((x) => [x.kind, x.by, x.text]);
    assert.deepEqual(turns.map((x) => x[0]), ['event', 'answer', 'confirm']);
    // the writer's turn is what the writer said, never text code made
    assert.deepEqual(turns[1].slice(1), ['copywriter', WRITER]);
    assert.deepEqual(turns[2].slice(1), ['creative-director', DIRECTOR]);
    assert.equal(held.talks[0].state, 'confirmed');
  });

test('a director who accepts a piece code still refuses ends nothing',
  async () => {
    const held = {};
    const bad = { caption: 'Come and see it' };
    await assert.rejects(settleWishes(bad, { id: 'o1/wish', check, held,
      say, mend: async () => bad }), /breaks a standing wish/);
    assert.ok(held.talks[0].turns.some((x) => x.kind === 'ruling'));
  });
