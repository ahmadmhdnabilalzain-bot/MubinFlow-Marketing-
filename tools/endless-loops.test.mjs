// A loop in which a manager writes must end in a hold, never go round
// (owner's rule: no number cuts talk, and no run goes round without end).
// Each is listed with the line that ends it and the test that proves it.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (f) => fs.readFileSync(path.join(root, f), 'utf8');
const list = JSON.parse(read('tools/endless-loops.json'));

test('every listed loop has its end in the code and its own test', () => {
  assert.ok(list.loops.length >= 5);
  for (const l of list.loops) {
    assert.ok(read(l.file).includes(l.ends), `${l.id}: the end is gone`);
    assert.ok(read(l.test).includes(l.proves), `${l.id}: the test is gone`);
  }
});
