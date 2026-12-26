// A cut held list in a folder with no order: its row guesses no job from
// the folder's name (LEDGER 5ef).
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { heldList } from './lib/held-list.mjs';

test('no order: the row names no job, and says which folder', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'demo-J007-shop-'));
  const file = path.join(dir, 'held.json');
  fs.writeFileSync(file, '[{"kind":"held",');
  const [row] = heldList(file);
  assert.equal(row.order, null);
  assert.ok(row.why.includes(dir), row.why);
  assert.deepEqual(heldList(file), [row]);
});
