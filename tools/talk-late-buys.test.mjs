// A late confirmation buys nothing (LEDGER 5ef): a talk whose yes comes
// after a refusal, or after the run stopped as it was asked, ends having
// bought no more work than one whose yes came at once.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { planted } from './lib/talk-rows.mjs';

const ROWS = ['cards-drop', 'cards-review', 'ruled-talk-shelf'];
const LATE = ['late1', 'late2', 'stop1', 'stop2'];

for (const id of ROWS) {
  test(`${id}: a late yes buys nothing more`, async () => {
    const [once, ...late] = await Promise.all(['unhad0', ...LATE]
      .map((mode) => planted(id, mode)));
    assert.ok(once.bought > 0 || id === 'ruled-talk-shelf', once.error);
    late.forEach((r, i) => assert.ok(r.bought <= once.bought,
      `${LATE[i]}: ${r.bought} makes, ${once.bought} at once`));
  });
}
