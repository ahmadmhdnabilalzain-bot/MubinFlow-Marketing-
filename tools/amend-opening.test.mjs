// The client's own movement for the opening (LEDGER 5cd) is an amendment:
// one change a moment, each a part of their words, never ours.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  amendmentsText, amendProblems, openingOf,
} from './lib/visual-flow-amend.mjs';
import { changeListFaults } from './lib/change-list.mjs';

const said = 'Tilt capped at 8deg. Unfold with a spring. Hover scales it.';
const move = (name, to) => ({ kind: 'opening', action: 'add', name, to });
const why = (changes) => amendProblems(said, 'Owner', changes, {}).join();

test('a moment in the client\'s own words stands', () => {
  assert.equal(why([move('pointer', 'Tilt capped at 8deg.')]), '');
});

test('words the client did not say are refused, by the moment', () => {
  assert.match(why([move('arrival', 'Cards fly in.')]),
    /opening "arrival".*not in --said/);
});

test('only the four moments can be named', () => {
  assert.match(why([move('scroll', 'Unfold with a spring.')]),
    /moment must be one of arrival, pointer, hover-focus, press/);
});

test('the latest word on a moment wins, and every step reads it', () => {
  const order = { amendments: [
    { date: '2026-12-24', by: 'Owner', said, changes: [
      move('pointer', 'Tilt capped at 8deg.')] },
    { date: '2026-12-24', by: 'Owner', said: 'No tilt.', changes: [
      move('pointer', 'No tilt.')] }] };
  assert.deepEqual(openingOf(order), { pointer: 'No tilt.' });
  assert.match(amendmentsText(order), /add opening "pointer".*No tilt\./);
});

test('a moment is no item of the site a build must name', () => {
  const order = { amendments: [{ date: '2026-12-24', by: 'Owner', said,
    changes: [move('pointer', 'Tilt capped at 8deg.')] }] };
  assert.deepEqual(changeListFaults(order, 'A page.', { build: true }), []);
});
