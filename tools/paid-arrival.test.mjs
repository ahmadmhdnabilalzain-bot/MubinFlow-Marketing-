// A caller with a reading function: its answer is kept the moment it
// arrives, so a run killed inside the reading does not pay again; a good
// reading accepts it, a refusal is never served as a pass.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { writeCap } from './lib/usage.mjs';
import { tempDir } from './lib/cards-test-kit.mjs';

const dir = tempDir('paid-arrival-');
const calls = path.join(dir, 'calls');
fs.mkdirSync(path.join(dir, 'bin'));
fs.writeFileSync(calls, '');
fs.writeFileSync(path.join(dir, 'bin', 'claude'), `#!/bin/sh
cat >/dev/null
printf x >> ${calls}
echo '{"type":"result","result":"ok","total_cost_usd":0.01,'\\
'"session_id":"s","modelUsage":{"claude-sonnet-5-6":{}},"usage":{}}'
`, { mode: 0o755 });
const jobs = path.join(dir, 'jobs');
writeCap(path.join(jobs, 'internal', 'INT-arrival'), 100);
const script = path.join(dir, 'run.mjs');
const lib = `${import.meta.dirname}/lib`;
fs.writeFileSync(script, `import { claudeAsk } from '${lib}/claude-ask.mjs';
import { command } from '${lib}/paid-answers.mjs';
import { withUsage } from '${lib}/usage.mjs';
const [task, how] = process.argv.slice(2);
await command(() => withUsage({ job: 'INT-arrival', step: 's',
  role: 'logo-designer', service: 'logo-and-identity' }, () => claudeAsk({
  model: 'claude-sonnet-5-6', system: 'You answer.', task, work: 'draft',
  read: (text) => {
    if (how === 'die') process.kill(process.pid, 'SIGKILL');
    return how === 'refuse' ? false : text;
  } })));
`);
const env = { ...process.env, MF_JOBS_ROOT: jobs,
  MF_WARM_FILE: path.join(dir, 'warm.json'),
  MF_SPEND_ROOT: path.join(dir, 'spend'),
  PATH: `${path.join(dir, 'bin')}${path.delimiter}${process.env.PATH}` };
delete env.NODE_TEST_CONTEXT;
/** One run of its own; how many it paid for. */
let status;
const run = (task, how) => {
  const was = fs.readFileSync(calls, 'utf8').length;
  status = spawnSync(process.execPath, ['--import', 'tsx', script, task, how],
    { env, cwd: path.resolve(import.meta.dirname, '..') }).status;
  return fs.readFileSync(calls, 'utf8').length - was;
};

test('killed inside the reading: the kept answer is read again', () => {
  assert.deepEqual([run('One.', 'die'), run('One.', 'ok'),
    run('One.', 'ok')], [1, 0, 0]);
});

test('two kills in a row buy once more', () => {
  assert.deepEqual([run('Two.', 'die'), run('Two.', 'die'),
    run('Two.', 'ok'), run('Two.', 'ok')], [1, 0, 1, 0]);
});

test('a refused answer is never served as a pass', () => {
  assert.deepEqual([run('No.', 'refuse'), run('No.', 'refuse')], [1, 1]);
  // two refused in a row: the next buy waits for the clock or a release,
  // and the ask ends as later, never as a pass of the refused answer
  assert.equal(run('No.', 'ok'), 0);
  assert.notEqual(status, 0);
});
