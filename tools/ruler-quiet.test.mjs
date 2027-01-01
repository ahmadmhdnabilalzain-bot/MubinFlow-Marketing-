// A manager's silence holds its talk for the clock. A failed call, and any
// error that is not the manager's, is thrown on, so its alarm is raised.
import assert from 'node:assert/strict';
import test from 'node:test';
import { heldForRuler } from './lib/ruler-quiet.mjs';

const MD = 'managing-director';
const AT = '2026-12-07T09:00:00.000Z';
const NONE = Object.assign(new Error('gave no words'), { noRuling: true });
const call = (end) => ({ by: MD, at: AT, end });
const talk = (...calls) => ({ ruler: MD, turns: [], calls });
/** The engine's answers about a talk, as set for one case. */
const engine = (notYet) => ({ marketingTalkCalls: (t) => t.calls,
  marketingTalkSilenced: () => [], marketingTalkNotYet: () => notYet,
  marketingTalkMute: (t, by) => ({ ...t,
    turns: [...t.turns, { by, silent: true }] }) });

test('a silence is held, and said once', () => {
  const t = heldForRuler(engine(true), talk(call('silent')), AT, NONE,
    talk());
  assert.equal(t.turns.length, 1);
  assert.equal(heldForRuler(engine(true), t, AT, NONE, t), t);
});

test('a call that failed this run is thrown on, never held', () => {
  const lost = new Error('no credit');
  assert.throws(() => heldForRuler(engine(true), talk(call('failed')), AT,
    lost, talk()), (e) => e === lost);
  // the road that turns a broken call into no words throws that on
  assert.throws(() => heldForRuler(engine(true), talk(call('failed')), AT,
    NONE, talk()), (e) => e === NONE);
});

test('a failed call waiting its time writes no silence', () => {
  const t = talk(call('failed'));
  assert.equal(heldForRuler(engine(true), t, AT, NONE, t), t);
});

test('a store error is thrown on while the manager is not due', () => {
  const store = new Error('the talk was not stored');
  const t = talk(call('silent'));
  assert.throws(() => heldForRuler(engine(true), t, AT, store, t),
    (e) => e === store);
});
