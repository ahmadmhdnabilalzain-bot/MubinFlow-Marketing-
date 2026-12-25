// The one door of a talk's turns: on a channel behind it, a vague turn is
// refused and asked again naming the part, never written; a whole one
// passes. The real talk runs; the seats are stand-ins.
import test from 'node:test';
import assert from 'node:assert/strict';
import { CONTENT, lineHoles } from './lib/talk-content.mjs';
import { asTurn, moveAsk, turnTask } from './lib/talk-turn.mjs';
import { openTalkWorld } from './lib/open-talk-testkit.mjs';
import { takeEdit } from './lib/concept-edit-talk.mjs';
import { whole } from './lib/had-testkit.mjs';

const five = (lead) => [1, 2, 3, 4, 5].map((n) => ({
  headline: `Loaf ${n}`, lead }));

async function edit(words) {
  const asked = [];
  const redone = [];
  const file = { talks: [], save: async () => {} };
  const tools = { say: async (agent) => {
    asked.push(turnTask('the task'));
    if (asked.length > 20) throw new Error('the calls never end');
    return JSON.stringify({ settled: true, words: words(asked.length) });
  }, redo: async (w) => { redone.push(w); return five('again'); } };
  let error;
  try {
    await takeEdit('INT-door', five('was'), five('now'), file, tools);
  } catch (e) { error = e; }
  return { asked, redone, error, turns: file.talks[0].turns };
}

test('a vague turn is refused, asked again by name, never written',
  async () => {
    const got = await edit(() => 'Make it more luxurious.');
    assert.equal(got.error?.name, 'TalkHeld', got.error?.message);
    assert.equal(got.asked.length, 3);
    assert.match(got.asked[1], /line "seen:"/);
    assert.equal(got.turns.some((x) => /luxurious/.test(x.text)), false);
  });

test('a turn made whole on the second asking goes on', async () => {
  const got = await edit((n) => (n === 1 ? 'Fine.'
    : whole('approval', 'Taken as edited.')));
  assert.equal(got.error, undefined, got.error?.message);
  assert.equal(got.asked.length, 2);
});

test('the ask carries every line each answer of the move needs', () => {
  for (const [move, { of }] of Object.entries(CONTENT.moves)) {
    for (const kind of new Set(Object.values(of))) {
      assert.deepEqual(lineHoles(kind, whole(kind, 'x')), [], kind);
      assert.match(moveAsk(move), /\npiece: /, move);
    }
  }
  assert.equal(turnTask('t'), 't', 'no move, nothing added');
});

test('the request reaches the model through the real door', async () => {
  const w = openTalkWorld();
  await asTurn('verdict', [], () => w.run(() => 'Noted.'));
  assert.match(w.seen[0].task, /\npiece: /);
  assert.match(w.seen[0].task, /Where "settled" is false/);
  await w.run(() => 'Noted.', 'web-copy-2');
  assert.doesNotMatch(w.seen[1].task, /\npiece: /);
});
