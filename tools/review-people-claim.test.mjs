// One order folder spelt two ways casts a person once, one after another.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { claimKey } from './lib/people-casting.mjs';

test('the same folder gives the same casting', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ac-'));
  const rel = path.relative(process.cwd(), dir);
  assert.equal(claimKey(dir, 'char-9'), claimKey(rel, 'char-9'));
  assert.equal(claimKey(`${dir}/`, 'char-9'), claimKey(dir, 'char-9'));
  assert.notEqual(claimKey(dir, 'char-9'), claimKey(dir, 'char-8'));
});
