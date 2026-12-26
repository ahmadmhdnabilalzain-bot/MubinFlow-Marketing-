import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { lockRun } from './lib/run-lock.mjs';

const at = () => path.join(fs.mkdtempSync(path.join(os.tmpdir(),
  'lock-')), 'work', 'next.lock');
const put = (file, text) => {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, text);
};

test('a live run keeps its lock; one that died is taken over', () => {
  const file = at();
  put(file, `${process.pid}`);
  assert.equal(lockRun(file), false);
  const dead = spawnSync(process.execPath, ['-e', '']).pid;
  put(file, `${dead}`);
  assert.equal(lockRun(file), true);
  assert.equal(JSON.parse(fs.readFileSync(file, 'utf8')).pid, process.pid);
});

test('a lock that names nobody living is freed at once', () => {
  const file = at();
  put(file, 'held');
  assert.equal(lockRun(file), true);
});
