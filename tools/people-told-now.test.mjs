// The held row of a people work says what is true now (LEDGER 5ef).
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { heldFor, tellHeld } from './lib/people-takes.mjs';

test('one row a talk: new words replace the old, which are kept', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'told-'));
  const first = tellHeld(dir, 'shot/a', 'the take is owed', 'J1');
  assert.deepEqual(tellHeld(dir, 'shot/a', 'the take is owed', 'J1'), first);
  const next = tellHeld(dir, 'shot/a', 'the released take was lost', 'J1');
  assert.equal(next.why, 'The released take was lost.');
  assert.deepEqual(next.history, [{ why: first.why, at: first.at }]);
  assert.deepEqual(heldFor(dir, 'shot/a'), next);
  const rows = JSON.parse(fs.readFileSync(path.join(dir, 'people',
    'held.json'), 'utf8'));
  assert.equal(rows.length, 1);
});
