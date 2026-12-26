import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { lockRun, unlockRun } from './lib/run-lock.mjs';
import { tryLock } from './lib/file-lock.mjs';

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

test('a living run renews its lock while its own thread is busy', () => {
  process.env.MF_LOCK_RENEW_MS = '50';
  const file = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'renew-')),
    'run.lock');
  assert.equal(lockRun(file), true);
  const old = new Date(Date.now() - 3_600_000);
  fs.utimesSync(file, old, old);
  const until = Date.now() + 5000;
  while (fs.statSync(file).mtimeMs < Date.now() - 60_000
    && Date.now() < until) { /* busy, as a render is */ }
  assert.ok(fs.statSync(file).mtimeMs > Date.now() - 60_000);
  unlockRun(file);
  delete process.env.MF_LOCK_RENEW_MS;
});

test('an old lock naming a pid now another program is freed', () => {
  const file = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'pid-')),
    'run.lock');
  fs.writeFileSync(file, String(process.pid));
  assert.equal(tryLock(file), null, 'the pid ran when it was written');
  const before = new Date(Date.now() - process.uptime() * 1000 - 60_000);
  fs.utimesSync(file, before, before);
  const release = tryLock(file);
  assert.equal(typeof release, 'function');
  release();
});
