// How a tool command ends settles what the paid door keeps: ended well or
// held or in an error, every answer a reader took.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { writeCap } from './lib/usage.mjs';
import { tempDir } from './lib/cards-test-kit.mjs';

const script = new URL('./tests/paid-command.mjs', import.meta.url)
  .pathname;

/** A job folder of its own and a stand-in command that counts its runs. */
function world() {
  const dir = tempDir('paid-run-');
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
  writeCap(path.join(jobs, 'internal', 'INT-run'), 100);
  const env = { ...process.env, MF_JOBS_ROOT: jobs,
    MF_WARM_FILE: path.join(dir, 'warm.json'),
    MF_SPEND_ROOT: path.join(dir, 'spend'),
    PATH: `${path.join(dir, 'bin')}${path.delimiter}${process.env.PATH}` };
  delete env.NODE_TEST_CONTEXT;
  return (ends) => {
    const was = fs.readFileSync(calls, 'utf8').length;
    const r = spawnSync(process.execPath, ['--import', 'tsx', script, ends],
      { env, encoding: 'utf8' });
    const bought = fs.readFileSync(calls, 'utf8').length - was;
    assert.ok(bought > 0 || r.status !== null, r.stderr);
    return bought;
  };
}

test('held at the end, run again three times on the clock: nothing', () => {
  const run = world();
  assert.equal(run('held'), 3);
  assert.deepEqual([run('held'), run('held'), run('held')], [0, 0, 0]);
});

test('a crash in the second of three: both taken answers are kept', () => {
  const run = world();
  assert.equal(run('crash'), 2);
  assert.equal(run('well'), 1);
  assert.equal(run('well'), 0);
});

test('a refusal after the loop loses nothing a reader took', () => {
  const run = world();
  assert.equal(run('refused'), 3);
  assert.equal(run('well'), 0);
  assert.equal(run('well'), 0);
});

test('a talk asks anew: it is not work', () => {
  const run = world();
  assert.equal(run('talk'), 4);
  assert.equal(run('talk'), 1);
});

test('two at once that fail: what was taken is kept', () => {
  const run = world();
  assert.equal(run('both-fail'), 3);
  assert.equal(run('both'), 0);
  assert.equal(run('both'), 0);
});
