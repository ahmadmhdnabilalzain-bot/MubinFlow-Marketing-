// Two processes making the same first picture on a slow disk buy it once;
// one that dies holding the lock does not stop the other.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { seed } from './lib/paid-kill-roads.mjs';
import { submits } from './lib/paid-kill-fal.mjs';

const RUN = new URL('./lib/paid-kill-run.mjs', import.meta.url).pathname;
const PAIRS = Number(process.env.PAID_PAIRS ?? 4);
const AT_ONCE = 4;

const run = (road, root, env = {}) => new Promise((done) => {
  const p = spawn(process.execPath, ['--import', 'tsx', RUN, road, root,
    '0'], { env: { ...process.env, ...env } });
  let out = '';
  p.stdout.on('data', (d) => (out += d));
  p.stderr.on('data', (d) => (out += d));
  p.on('close', (_c, signal) => {
    const line = out.split('\n').find((l) => l.startsWith('@@'));
    done(signal === 'SIGKILL' ? { killed: true } : line
      ? JSON.parse(line.slice(2)) : { ok: false, why: out.slice(-400) });
  });
});
const fresh = () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'paid-race-'));
  seed(path.join(root, 'work'));
  return root;
};
const sent = (root) => submits(path.join(root, 'fal.log'));

for (const road of ['first', 'film-direct', 'film-loop', 'speech', 'music',
  'words', 'model3d']) {
  const PAID = road === 'model3d' ? 2 : 1;
  const pairs = road === 'first' ? PAIRS : 2;
  test(`${road}: two processes on a slow disk buy once`, async () => {
    const bad = [];
    let next = 0;
    await Promise.all(Array.from({ length: AT_ONCE }, async () => {
      while (next < pairs) {
        const i = (next += 1);
        const root = fresh();
        const both = await Promise.all([run(road, root, { PAUSE: '300' }),
          run(road, root, { PAUSE: '300' })]);
        // the loop's two runs draft different words for one take: the
        // second is never handed the first one's picture, it is held
        const fine = (x) => x.ok
          || (road === 'first' && /other words/.test(x.why));
        if (sent(root) !== PAID || !both.every(fine)
          || !both.some((x) => x.ok)) {
          bad.push(`${i}: sent ${sent(root)} ${both.map((x) => x.why)}`);
        }
        fs.rmSync(root, { recursive: true, force: true });
      }
    }));
    assert.deepEqual(bad.slice(0, 5), [], `${bad.length} of ${pairs}`);
  });
}

test('one dies holding the lock: the other goes on and never buys again',
  async () => {
    const root = fresh();
    const [dead, other] = await Promise.all([
      run('first', root, { DIE_ON_SUBMIT: '1' }),
      new Promise((r) => setTimeout(r, 1500)).then(() => run('first', root))]);
    assert.ok(dead.killed);
    assert.equal(sent(root), 1);
    assert.equal(other.ok, false);
    assert.match(other.why, /sent, answer lost/i);
    fs.rmSync(root, { recursive: true, force: true });
  });
