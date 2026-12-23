// Two runs taking over one stale lock: only one of them may go ahead.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { lockRun } from './lib/run-lock.mjs';

const stale = () => {
  const file = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'race-')),
    'next.lock');
  fs.writeFileSync(file, `${spawnSync(process.execPath, ['-e', '']).pid}`);
  return file;
};

/** Lets another run act just after, or just before, the first one's call
 * of `name` on the lock; says what each was told. */
function race(t, name, file, after) {
  const real = fs[name];
  let other;
  t.mock.method(fs, name, (f, ...rest) => {
    if (f !== file || other !== undefined) return real(f, ...rest);
    other = null;
    if (!after) { other = lockRun(file); return real(f, ...rest); }
    const got = real(f, ...rest);
    other = lockRun(file);
    return got;
  });
  return [lockRun(file), other].filter(Boolean).length;
}

test('one that read the dead holder late does not take over', (t) => {
  assert.equal(race(t, 'readFileSync', stale(), true), 1);
});

test('one that arrives while it is taken over does not either', (t) => {
  assert.equal(race(t, 'rmSync', stale(), false), 1);
});

test('a takeover that stopped half-way does not hold the lock', () => {
  const file = stale();
  const note = `${file}.take`;
  fs.writeFileSync(note, '1');
  const old = new Date(Date.now() - 120_000);
  fs.utimesSync(note, old, old);
  assert.equal(lockRun(file) || lockRun(file), true);
});
