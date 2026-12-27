// The cover, killed at each of its last writes, then asked in other words:
// a picture already on the order's disk is finished (the change buys its
// own); one bought and not on disk is collected.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { seed } from './lib/paid-kill-roads.mjs';
import { submits } from './lib/paid-kill-fal.mjs';

const RUN = new URL('./lib/paid-piece-run.mjs', import.meta.url).pathname;

const run = (root, WORDS, at) => new Promise((done) => {
  const p = spawn(process.execPath, ['--import', 'tsx', RUN, 'cover', root,
    String(at)], { env: { ...process.env, WORDS, COUNT: '1' } });
  let out = '';
  p.stdout.on('data', (d) => (out += d));
  p.stderr.on('data', (d) => (out += d));
  p.on('close', (_c, signal) => {
    if (signal === 'SIGKILL') return done({ killed: true });
    const line = out.split('\n').find((l) => l.startsWith('@@'));
    done(line ? JSON.parse(line.slice(2)) : { why: out.slice(-900) });
  });
});

const fresh = () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'paid-cover-'));
  seed(path.join(root, 'work'));
  return root;
};
const kept = (root) => fs.readdirSync(path.join(root, 'work'),
  { recursive: true }).filter((f) => /p1-shot-[0-9a-f]+\.png$/.test(f)).length;

async function fault(at) {
  const root = fresh();
  const log = path.join(root, 'fal.log');
  if (!(await run(root, 'a loaf on a shelf', at)).killed) return '';
  const had = kept(root);
  const got = await run(root, 'a loaf in a basket', 0);
  const sends = submits(log);
  // a send whose job id was never saved is held, never sent again
  if (!got.ok) return sends <= 1 && /answer lost/i.test(got.why) ? ''
    : `write ${at}: ${sends} sends, ${got.why}`;
  return sends === 1 + had ? ''
    : `write ${at}: ${had} on disk at death, ${sends} sends`;
}

test('cover: other words after a death at any of its last writes',
  async () => {
    const whole = await run(fresh(), 'a loaf on a shelf', 0);
    assert.equal(whole.ok, true, whole.why);
    const last = Array.from({ length: 30 }, (_, i) => whole.writes - i)
      .filter((n) => n > 0);
    const faults = [];
    for (let i = 0; i < last.length; i += 3) {
      faults.push(...await Promise.all(last.slice(i, i + 3).map(fault)));
    }
    assert.deepEqual(faults.filter(Boolean), []);
  });
