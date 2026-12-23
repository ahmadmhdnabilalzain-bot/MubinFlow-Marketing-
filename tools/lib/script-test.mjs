// Runs script test files in a child Node and returns how many tests
// passed. A `node --test` child started from inside a test inherits
// NODE_TEST_CONTEXT, runs nothing and exits 0, so the variable is
// cleared and a run with no passing test fails.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';

export function runScriptTests(...files) {
  assert.ok(files.length, 'no test file named');
  const env = { ...process.env };
  delete env.NODE_TEST_CONTEXT;
  const r = spawnSync(process.execPath,
    ['--test', '--test-reporter=tap', ...files],
    { encoding: 'utf8', env, timeout: 120_000 });
  const out = `${r.stdout}\n${r.stderr}`;
  const count = (k) => Number(new RegExp(`^# ${k} (\\d+)$`, 'm')
    .exec(r.stdout)?.[1] ?? 0);
  assert.equal(r.status, 0, `fail ${count('fail')}\n${out.slice(-800)}`);
  // a file with no test() in it is counted by node as one passing test
  const bare = files.filter((f) => r.stdout.includes(`# Subtest: ${f}\n`));
  assert.deepEqual(bare, [], 'a file held no test');
  assert.ok(count('pass') > 0, `no test ran\n${out.slice(-800)}`);
  return count('pass');
}
