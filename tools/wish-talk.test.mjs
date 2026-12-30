// The wish-check talk (LEDGER 4zh): code's finding is an event, and every
// line a seat is filed as saying came from that seat's own call.
import { jobTalks } from './lib/had-testkit.mjs';
import 'tsx';
import assert from 'node:assert/strict';
import test from 'node:test';
import { settleWishes, wishFaults } from './lib/wish-checks.mjs';
import { had, lifting } from './lib/had-testkit.mjs';

const SEE = { say: 'Never use see.', ban: ['see'] };
const check = (w) => wishFaults([SEE], w);
const DIRECTOR = 'It keeps the wish now.';
// the manager rules that the wish holds, in the shape a ruling must have
const RULING = { stands: true, words: 'The wish holds: take the word out.' };
const say = async (seat, system, task = '') => {
  const lift = lifting(task, 'client-no');
  if (lift) return lift;
  if (system.includes('Confirm or not')) {
    return JSON.stringify({ settled: true, words: DIRECTOR });
  }
  return system.includes('Rule on this talk') ? JSON.stringify(RULING)
    : had('I have it.');
};

test('code finds the breach as an event; the seats speak for themselves',
  async () => {
    const held = { talks: jobTalks() };
    await settleWishes({ caption: 'Come and see it' }, { id: 'o1/wish',
      check, held, say, mend: async () => ({ caption: 'Come and try it' }) });
    const turns = held.talks[0].turns.map((x) => [x.kind, x.by, x.text]);
    assert.deepEqual(turns.map((x) => x[0]), ['event', 'answer', 'confirm']);
    // the writer's turn is the mended work itself
    assert.deepEqual(turns[1].slice(1), ['copywriter',
      JSON.stringify(['Come and try it'])]);
    assert.deepEqual(turns[2].slice(1), ['creative-director', DIRECTOR]);
    assert.equal(held.talks[0].state, 'confirmed');
  });

test('a director who accepts a piece code still refuses ends nothing',
  async () => {
    const held = { talks: jobTalks() };
    const bad = { caption: 'Come and see it' };
    await assert.rejects(settleWishes(bad, { id: 'o1/wish', check, held,
      say, mend: async () => bad }), /is ruled "stands", not lifted/);
    assert.ok(held.talks[0].turns.some((x) => x.kind === 'ruling'));
  });
