// Every row filed because of a talk names its talk (LEDGER 5ef).
import assert from 'node:assert/strict';
import test from 'node:test';
import { heldRow } from './lib/held-row.mjs';

test('a talk\'s reason with no talk id is refused', () => {
  const row = { order: 'J-1', matter: 'm', seat: 'copywriter',
    why: 'held', at: 'a' };
  assert.throws(() => heldRow({ ...row, owner: 'talk' }), /names none/);
  assert.equal(heldRow({ ...row, owner: 'talk', talk: 't' }).talk, 't');
});
