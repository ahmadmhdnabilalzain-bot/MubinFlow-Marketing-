// A wait for an order's lock that ends is never swallowed: a step throws
// to its caller, a command ends in failure and says who holds the file.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

process.env.MF_LOCK_WAIT_MS = '200';
const { tryLock } = await import('./lib/file-lock.mjs');
const { fileStep } = await import('./lib/card-record.mjs');

const TOOLS = path.dirname(fileURLToPath(import.meta.url));
function held(order) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'olc-'));
  const file = path.join(dir, 'order.json');
  fs.writeFileSync(file, `${JSON.stringify(order)}\n`);
  return { dir, file, before: fs.readFileSync(file, 'utf8'),
    release: tryLock(`${file}.lock`) };
}

test('a step: the wait ends in a throw its caller gets', () => {
  const at = held({ orderId: 'o' });
  assert.throws(() => fileStep(at.file, 'copy',
    { role: 'copywriter', files: [] }), { lockWait: true });
  assert.equal(fs.readFileSync(at.file, 'utf8'), at.before);
  at.release();
});

test('a command: it fails and says the file is held', () => {
  const at = held({ picks: ['p'], signed: [] });
  const rec = path.join(at.dir, 'motion.json');
  fs.writeFileSync(rec, JSON.stringify({ motion: 'film',
    by: { role: 'owner' } }));
  const run = spawnSync(process.execPath, ['--import', 'tsx',
    path.join(TOOLS, 'visual-flow.mjs'), 'motion', at.file, rec],
  { encoding: 'utf8', env: process.env });
  assert.notEqual(run.status, 0);
  assert.match(run.stdout + run.stderr, /is held by process \d+/);
  assert.doesNotMatch(run.stdout, /RECORDED/);
  assert.equal(fs.readFileSync(at.file, 'utf8'), at.before);
  at.release();
});
