// Two runs on one ask at once buy it once: the second waits, then reads
// the kept answer. A holder that died is taken over.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { writeCap } from './lib/usage.mjs';
import { tempDir } from './lib/cards-test-kit.mjs';

const dir = tempDir('paid-two-');
const calls = path.join(dir, 'calls');
fs.mkdirSync(path.join(dir, 'bin'));
fs.writeFileSync(calls, '');
// the stand-in is slow, so two runs are at the door together
fs.writeFileSync(path.join(dir, 'bin', 'claude'), `#!/bin/sh
cat >/dev/null
printf x >> ${calls}
sleep "\${STAND_SLEEP:-0.3}"
echo '{"type":"result","result":"ok","total_cost_usd":0.01,'\\
'"session_id":"s","modelUsage":{"claude-sonnet-5-6":{}},"usage":{}}'
`, { mode: 0o755 });
const jobs = path.join(dir, 'jobs');
writeCap(path.join(jobs, 'internal', 'INT-two'), 100);
const lib = `${import.meta.dirname}/lib`;
const script = path.join(dir, 'run.mjs');
fs.writeFileSync(script, `import { claudeAsk } from '${lib}/claude-ask.mjs';
import { command } from '${lib}/paid-answers.mjs';
import { withUsage } from '${lib}/usage.mjs';
await command(() => withUsage({ job: 'INT-two', step: 's',
  role: 'logo-designer', service: 'logo-and-identity' }, () => claudeAsk({
  model: 'claude-sonnet-5-6', system: 'You answer.', task: process.argv[2],
  work: 'draft', read: (text) => text })));
`);
const env = { ...process.env, MF_JOBS_ROOT: jobs,
  MF_WARM_FILE: path.join(dir, 'warm.json'),
  MF_SPEND_ROOT: path.join(dir, 'spend'),
  PATH: `${path.join(dir, 'bin')}${path.delimiter}${process.env.PATH}` };
delete env.NODE_TEST_CONTEXT;
const bought = () => fs.readFileSync(calls, 'utf8').length;
const start = (task, extra = {}) => spawn(process.execPath,
  ['--import', 'tsx', script, task], { env: { ...env, ...extra },
    cwd: path.resolve(import.meta.dirname, '..'), stdio: 'ignore',
    detached: true });
const done = (p) => new Promise((ok) => p.on('close', ok));
const wait = (ms) => new Promise((ok) => setTimeout(ok, ms));

test('two processes on one ask buy it once, forty rounds', async () => {
  let rounds = 0;
  const twice = [];
  await Promise.all(Array.from({ length: 4 }, async (_x, lane) => {
    for (let i = 0; i < 10; i += 1) {
      const was = bought();
      const task = `Round ${lane}-${i}.`;
      const codes = await Promise.all([done(start(task)), done(start(task))]);
      assert.deepEqual(codes, [0, 0]);
      rounds += 1;
      twice.push(bought() - was);
    }
  }));
  assert.equal(rounds, 40);
  assert.equal(bought(), 40, `bought ${bought()} for ${rounds} asks`);
});

/** A holder killed with its whole group once `ready()` is true. */
async function killed(task, extra, ready) {
  const holder = start(task, extra);
  while (!ready()) await wait(20);
  process.kill(-holder.pid, 'SIGKILL');
  await done(holder);
}

test('a holder killed before the answer is taken over and buys', async () => {
  const was = bought();
  await killed('Before.', { STAND_SLEEP: '30' }, () => bought() > was);
  assert.equal(await done(start('Before.')), 0);
  assert.equal(bought() - was, 2);
});

test('a holder killed after the answer leaves it to be read', async () => {
  const was = bought();
  const folder = path.join(jobs, 'internal', 'INT-two', 'answers');
  // the ask is written down before it goes out: the answer is filed once
  // the record says so
  const count = () => fs.readdirSync(folder)
    .filter((n) => n.endsWith('.json') && !/"state":"sent"/.test(
      fs.readFileSync(path.join(folder, n), 'utf8'))).length;
  const files = count();
  // the usage line is slow to close, so the kill finds the answer filed
  await killed('After.', { STAND_SLEEP: '0.1' }, () => count() > files);
  assert.equal(await done(start('After.')), 0);
  assert.equal(bought() - was, 1);
});
