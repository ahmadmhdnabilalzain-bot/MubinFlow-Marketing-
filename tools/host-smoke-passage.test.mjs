// The smoke database must pass through a private temp folder, and must
// never take a bit from a shared one such as /tmp (1777).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { addPassage } from './lib/host-smoke-world.mjs';

const after = (mode) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'pass-'));
  fs.chmodSync(dir, mode);
  addPassage(dir);
  const got = fs.statSync(dir).mode & 0o7777;
  fs.rmSync(dir, { recursive: true });
  return got;
};

test('a private folder gains passage and nothing else', () => {
  assert.equal(after(0o700), 0o711);
});

test('a shared sticky folder is left as it is', () => {
  assert.equal(after(0o1777), 0o1777);
});
