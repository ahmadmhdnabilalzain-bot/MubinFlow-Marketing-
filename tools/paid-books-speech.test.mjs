// A kill at every write of an answer that is the file itself (speech), over
// the real gate: where the run ends done, each send is booked once.
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { each } from './lib/paid-kill-testkit.mjs';

const RUN = new URL('./lib/save-first-run.mjs', import.meta.url).pathname;
const fresh = () => fs.mkdtempSync(path.join(os.tmpdir(), 'books-'));
const lines = (file) => (fs.existsSync(file)
  ? fs.readFileSync(file, 'utf8').split('\n').filter(Boolean) : []);

const run = (root, at = 0) => new Promise((done) => {
  const p = spawn(process.execPath, ['--import', 'tsx', RUN, 'speech',
    root], { env: { ...process.env, KILL_AT: String(at) } });
  let out = '';
  p.stdout.on('data', (d) => (out += d));
  p.on('close', (_code, signal) => done(signal === 'SIGKILL'
    ? { killed: true } : JSON.parse(/@@(.*)/.exec(out)[1])));
});

const booked = (root) => lines(path.join(root, 'work', 'jobs', 'internal',
  'INT-kill', 'usage.jsonl')).map((l) => JSON.parse(l))
  .filter((l) => l.provider && l.outcome !== 'pending');
const sends = (root) => lines(path.join(root, 'writes.log'))
  .filter((l) => l === 'SEND').length;

/** What is wrong with the books after a kill at write `at`, or ''. */
async function fault(at) {
  const root = fresh();
  try {
    if (!(await run(root, at)).killed) return '';
    await run(root);
    // held for a person: the kill walk's case
    if (!(await run(root)).ok) return '';
    const ids = booked(root).map((l) => l.callId);
    return ids.length === sends(root) && new Set(ids).size === ids.length
      ? '' : `${at}: sent ${sends(root)}, booked ${ids.length}`;
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
}

test('speech: killed at any write, each send is booked once', async () => {
  const root = fresh();
  assert.equal((await run(root)).ok, true);
  assert.equal(booked(root).length, sends(root));
  const writes = lines(path.join(root, 'writes.log')).length;
  assert.ok(writes > 5);
  fs.rmSync(root, { recursive: true, force: true });
  assert.deepEqual((await each(writes, fault)).filter(Boolean), []);
});
