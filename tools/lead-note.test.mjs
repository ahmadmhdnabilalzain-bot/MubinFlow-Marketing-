// The lead's direction on the concept step (LEDGER 5bs, 5bt) reaches the
// writer as the lead's, never as the owner's words.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { noteRules, notedScreens } from './lib/lead-note.mjs';

const order = { conceptNotes: [{ by: 'lead', ledger: ['5bs'],
  screenIds: ['a', 'b'], text: 'Press a panel and go in.' }] };

test('the note is signed by the lead and names the ledger', () => {
  assert.match(noteRules(order), /lead's direction \(LEDGER 5bs\)/);
  assert.match(noteRules(order), /Press a panel/);
  assert.doesNotMatch(noteRules(order), /owner/i);
  assert.deepEqual(notedScreens(order), ['a', 'b']);
});

test('an order with no note is left as it is', () => {
  assert.equal(noteRules({}), '');
  assert.equal(notedScreens({}), undefined);
});
