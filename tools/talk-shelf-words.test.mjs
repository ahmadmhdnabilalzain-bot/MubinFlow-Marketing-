// A maker's words on the floor talk count only where the answer's one
// object is said alone: words quoted beside other text are not taken.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { judgeSeats } from './lib/talk-shelf.mjs';

const talk = { id: 'f1', to: 'web-developer', asker: 'creative-director',
  channel: 'floor-judge', turns: [] };
const said = async (reply) => judgeSeats({ job: 'INT-x',
  ask: async () => reply }).answer(talk, 'the piece');

test('words said alone are taken', async () => {
  assert.equal(await said('{"words": "I moved it."}'), 'I moved it.');
});

test('words quoted beside other text are not taken', async () => {
  for (const reply of ['I could not see it: {"words": "I moved it."}',
    '{"words": "I moved it."} is what you asked for; I have not.',
    'The form is {"words": ...}. {"words": "I moved it."}']) {
    assert.equal(await said(reply), '', reply);
  }
});

test('an unreadable take is asked again saying why', async () => {
  const tasks = [];
  const seats = judgeSeats({ job: 'INT-x', ask: async (role, task) => {
    tasks.push(task);
    return 'I could not see it: {"takes": true, "words": "Done."}';
  } });
  const at = '2026-12-27T10:00:00.000Z';
  let t = { ...talk, ruler: 'managing-director', turns: [] };
  const engine = await import(
    '../packages/engine/src/marketing/talk-asked.ts');
  const got = await engine.marketingTalkAsked(t, t.to,
    'its work on the ruling', at, async () => {}, seats.take,
    (x) => x.words !== '');
  assert.equal(got.got, null);
  assert.equal(tasks.length, 3);
  assert.doesNotMatch(tasks[0], /could not be read/);
  assert.match(tasks[1], /could not be read/);
  assert.match(tasks[2], /could not be read/);
});
