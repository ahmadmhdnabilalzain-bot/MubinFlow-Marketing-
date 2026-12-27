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
