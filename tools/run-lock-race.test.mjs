// Two runs taking over one stale lock: only one of them may go ahead.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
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
function race(t, name, file, after, arg = 0) {
  const real = fs[name];
  let other;
  t.mock.method(fs, name, (...a) => {
    if (a[arg] !== file || other !== undefined) return real(...a);
    other = null;
    if (!after) { other = lockRun(file); return real(...a); }
    const got = real(...a);
    other = lockRun(file);
    return got;
  });
  return [lockRun(file), other].filter(Boolean).length;
}

test('one that read the dead holder late does not take over', (t) => {
  assert.equal(race(t, 'readFileSync', stale(), true), 1);
});

test('one that arrives while it is taken over does not either', (t) => {
  // the takeover renames its own mark over the dead one
  assert.equal(race(t, 'renameSync', stale(), false, 1), 1);
});

test('a takeover that stopped half-way does not hold the lock', () => {
  const file = stale();
  const dead = fs.readFileSync(file, 'utf8');
  const turn = `${file}.${createHash('sha256').update(dead).digest('hex')
    .slice(0, 16)}.turn`;
  fs.writeFileSync(turn, dead);
  assert.equal(lockRun(file), true);
});
