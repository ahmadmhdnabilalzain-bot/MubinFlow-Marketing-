// Twenty-four processes on one file: every write that was made is there,
// with and without writers killed inside the lock.
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import process from 'node:process';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

const COUNTER = fileURLToPath(new URL('./fixtures/lock-counter.mjs',
  import.meta.url));
const PROCESSES = 24;
const ROUNDS = Number(process.env.LOCK_ROUNDS ?? 200);

async function load(die) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'lock-load-'));
  const file = path.join(dir, 'n');
  fs.writeFileSync(file, '0');
  const codes = await Promise.all(Array.from({ length: PROCESSES },
    (_, i) => new Promise((done) => {
      const child = spawn(process.execPath, [COUNTER, file, String(ROUNDS),
        ...(die && i % 2 ? ['die'] : [])], { stdio: 'inherit' });
      child.on('close', (code, signal) => done(signal ?? code));
    })));
  const made = fs.readdirSync(dir).filter((f) => f.endsWith('.done'))
    .reduce((n, f) => n + fs.statSync(path.join(dir, f)).size, 0);
  return { codes, made, kept: Number(fs.readFileSync(file, 'utf8')),
    left: fs.readdirSync(dir).filter((f) => !f.endsWith('.done')) };
}

test('no write is lost', async () => {
  const got = await load(false);
  assert.deepEqual(got.codes.filter(Boolean), []);
  assert.equal(got.kept, PROCESSES * ROUNDS);
});

test('no write is lost where writers die inside the lock', async () => {
  const got = await load(true);
  assert.equal(got.codes.filter((c) => c === 'SIGKILL').length,
    PROCESSES / 2);
  // a death between its write and its count leaves one write more
  assert.ok(got.kept >= got.made, `${got.made - got.kept} writes lost`);
  assert.ok(got.kept - got.made <= PROCESSES / 2);
});
