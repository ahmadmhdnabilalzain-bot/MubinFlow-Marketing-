// A ruling that orders a new picture owes one make on the late yes: two,
// one without the ruling's words, or one where none is owed, is red.
import test from 'node:test';
import assert from 'node:assert/strict';
import { OWES } from './lib/talk-exceptions.mjs';
import { yesFault } from './lib/talk-unhad-verdict.mjs';

const run = (made) => ({ refused: 1, step: 'held', again: '', released: 1,
  remade: made.length, made });
const RULED = 'Ruling to follow: PLANTED-RULING 7Q';
const owes = OWES['ruled-preview'];

test('exactly the owed make passes', () => {
  assert.equal(yesFault(run([RULED]), 'stop1', owes), '');
  assert.equal(yesFault(run([]), 'late1', owes), '');
});

test('two, none owed, or without the ruling is red', () => {
  assert.match(yesFault(run([RULED, RULED]), 'stop1', owes), /2 calls, 1/);
  assert.match(yesFault(run([RULED]), 'late1', owes), /1 calls, 0 owed/);
  assert.match(yesFault(run([RULED]), 'stop1'), /1 calls, 0 owed/);
  assert.match(yesFault(run([]), 'stop1', owes), /0 calls, 1 owed/);
  assert.match(yesFault(run(['Write it.']), 'stop1', owes), /the ruling/);
});
