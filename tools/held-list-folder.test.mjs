// A cut held list in a folder with no order: its row guesses no job from
// the folder's name (LEDGER 5ef).
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { heldList } from './lib/held-list.mjs';
import { openRows } from './lib/held-rows.mjs';

test('no order: the row names no job, and says which folder', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'demo-J007-shop-'));
  const file = path.join(dir, 'held.json');
  fs.writeFileSync(file, '[{"kind":"held",');
  const [row] = heldList(file);
  assert.equal(row.order, 'job unknown');
  assert.ok(row.why.includes(dir), row.why);
  assert.deepEqual(heldList(file), [row]);
});

test('an order with no number: the cut list still holds its order', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'no-number-'));
  const order = path.join(dir, 'order.json');
  fs.writeFileSync(order, '{}');
  const people = path.join(dir, 'people', 'held.json');
  fs.mkdirSync(path.dirname(people));
  fs.writeFileSync(people, '[{"kind":"held",');
  heldList(people);
  assert.equal(openRows(order, 'C-0001-J001').length, 1);
});

test('two folders with no number: one holds nothing of the other', () => {
  const [a, b] = ['a-', 'b-'].map((n) => fs.mkdtempSync(
    path.join(os.tmpdir(), n)));
  fs.writeFileSync(path.join(a, 'held.json'), '[{"kind":"held",');
  heldList(path.join(a, 'held.json'));
  assert.equal(openRows(path.join(a, 'order.json'), 'J-1').length, 1);
  assert.equal(openRows(path.join(b, 'order.json'), 'J-1').length, 0);
});
