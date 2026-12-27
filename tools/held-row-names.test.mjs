// A held row's sentence never carries a name that is not there.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { heldRow } from './lib/held-row.mjs';

const row = (more) => heldRow({ order: 'INT-r', matter: 'm',
  seat: 'account-manager', why: 'the page is held', at: 't', ...more });

test('a row with a name that is not there is refused', () => {
  for (const why of [`${undefined} ${undefined} is held: redo`,
    `talk ${undefined} is held: redo`, `${undefined}: no`]) {
    assert.throws(() => row({ why }), /names what is not there/);
  }
  assert.throws(() => row({ seat: undefined }), /names what is not there/);
});

test('a quoted error that says the word is kept', () => {
  assert.match(row({ why: 'bar is held: Cannot read properties of '
    + 'undefined (reading x)' }).why, /undefined/);
});
