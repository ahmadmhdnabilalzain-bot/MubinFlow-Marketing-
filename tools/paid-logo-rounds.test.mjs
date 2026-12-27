// The count of a logo order's calls: unreadable, it buys nothing and asks
// a person once; it is never read as a new order.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { roundMeter } from './lib/logo-rounds.mjs';

test('a torn count: refused, one row, the file left as it was', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'INT-rounds-'));
  const file = path.join(dir, 'order-file', 'rounds.json');
  fs.mkdirSync(path.dirname(file));
  const torn = '{"most":{"calls":368,"pictures":36';
  fs.writeFileSync(file, torn);
  for (let n = 0; n < 2; n += 1) {
    assert.throws(() => roundMeter(dir)('pictures'), /cannot be read/);
  }
  assert.equal(fs.readFileSync(file, 'utf8'), torn);
  const rows = JSON.parse(fs.readFileSync(path.join(dir, 'held.json')));
  assert.equal(rows.length, 1);
  assert.equal(rows[0].matter, 'logo-rounds');
});
