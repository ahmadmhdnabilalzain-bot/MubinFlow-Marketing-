// A seat that gives nothing back is silent, on a real process: hung, it is
// killed with all it started; empty, it is no answer; a command that cannot
// start is our own fault. A silent seat at the paid door is sent twice,
// then by the clock, and bought once when it answers.
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';
import { tempDir } from './lib/cards-test-kit.mjs';
import { claudeAsk } from './lib/claude-ask.mjs';
import { useSpawn } from './lib/claude-spawn.mjs';
import { FRESH_SYSTEM, freshTask } from './lib/fresh-eyes.mjs';
import { answered, command } from './lib/paid-answers.mjs';
import { noAnswer, useQuietLimit } from './lib/seat-silence.mjs';
import { withUsage } from './lib/usage.mjs';

const MODEL = 'claude-sonnet-5-6';
const root = () => tempDir('silence-');

/** One claudeAsk whose command is the shell script `script`. */
async function ask(script, cmd = 'sh') {
  useSpawn((_c, _args, opts) => spawn(cmd, ['-c', script], opts));
  try {
    return await withUsage({ job: 'INT-silent', step: 'review',
      role: 'creative-director', service: 'website', root: root(),
      actions: ['judge:strategy'] },
    () => claudeAsk({ model: MODEL, step: 'review', channel: 'concept-judge',
      system: FRESH_SYSTEM, task: freshTask([{ id: 'a',
        firstScreen: 'A drawing sheet.' }]) }));
  } finally {
    useSpawn(null);
    useQuietLimit();
  }
}

const alive = (pid) => {
  try { process.kill(pid, 0); } catch { return false; }
  // a killed child that waits to be collected is over
  const stat = `/proc/${pid}/stat`;
  return !fs.existsSync(stat)
    || !/\) Z /.test(fs.readFileSync(stat, 'utf8'));
};

test('a hung seat is killed with what it started, and is no answer',
  async () => {
    const pid = path.join(root(), 'pid');
    useQuietLimit(500);
    await assert.rejects(ask(`sleep 30 & echo $! > ${pid}; wait`),
      (e) => e.noAnswer === true && /no output/.test(e.message));
    const child = Number(fs.readFileSync(pid, 'utf8'));
    for (let i = 0; i < 100 && alive(child); i += 1) {
      await new Promise((r) => setImmediate(r));
    }
    assert.equal(alive(child), false, 'its own child still runs');
  });

test('an empty answer is no answer', async () => {
  const line = JSON.stringify({ type: 'result', result: '  ',
    modelUsage: { [MODEL]: {} }, usage: {}, total_cost_usd: 0 });
  await assert.rejects(ask(`cat >/dev/null; echo '${line}'`),
    (e) => e.noAnswer === true);
});

test('a command that cannot start is our fault, not a silence', async () => {
  await assert.rejects(ask('', '/no/such/program'),
    (e) => e.unstartable === true && !e.noAnswer);
});

test('silent at the paid door: two sends, then the clock, one buy',
  async () => {
    const dir = root();
    let sent = 0;
    let silent = true;
    const pay = async () => {
      sent += 1;
      if (silent) throw noAnswer('nothing came');
      return { result: 'Good work.', total_cost_usd: 0.1 };
    };
    const run = () => command(() => withUsage({ job: 'INT-silent',
      step: 'review', role: 'creative-director', service: 'website',
      root: dir }, async () => {
      const door = await answered({ model: MODEL, task: 'A drawing.' }, pay,
        () => true);
      door.accept();
      return door.got.result;
    }));
    for (let i = 0; i < 10; i += 1) await assert.rejects(run);
    assert.equal(sent, 2, 'silence is not asked at every run');
    silent = false;
    const real = Date.now;
    Date.now = () => real() + 7 * 3_600_000;
    try {
      assert.equal(await run(), 'Good work.');
      assert.equal(await run(), 'Good work.');
    } finally { Date.now = real; }
    assert.equal(sent, 3, 'one buy, then read back');
  });
