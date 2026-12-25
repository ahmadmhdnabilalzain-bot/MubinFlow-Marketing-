// Every package with a test script runs in CI: in exactly one shard of
// package-suites, or in test-core or the studio job. A new one cannot
// fall out.
import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import { COVERED, measured, shardsOf, uncovered }
  from './package-suites.mjs';

const yml = fs.readFileSync('.github/workflows/check.yml', 'utf8');
const job = yml.split(/^ {2}package-suites:\n/m)[1]
  .split(/^ {2}[\w-]+:\n/m)[0];
const COUNT = /shard: \[([\d, ]+)\]/.exec(job)[1].split(',').length;
const LIMIT = Number(/timeout-minutes: (\d+)/.exec(job)[1]);

/** pnpm's own word for what the workspace holds. */
const withTests = () => JSON.parse(execFileSync('pnpm',
  ['-r', 'list', '--depth', '-1', '--json'], { encoding: 'utf8' }))
  .filter((p) => JSON.parse(fs.readFileSync(`${p.path}/package.json`,
    'utf8')).scripts?.test).map((p) => p.name).sort();

test('every package with a test script is run exactly once', () => {
  const shards = shardsOf(uncovered(), measured(), COUNT);
  const run = [...shards.flatMap((s) => s.names), ...COVERED].sort();
  assert.deepEqual(run, withTests());
  assert.equal(new Set(run).size, run.length);
});

test('planted: a package never measured still lands in a shard', () => {
  const names = [...uncovered(), '@payroll/brand-new'];
  const hit = shardsOf(names, measured(), COUNT)
    .filter((s) => s.names.includes('@payroll/brand-new'));
  assert.equal(hit.length, 1);
});

test('the job runs every shard it declares, under its time limit', () => {
  assert.ok(job.includes(`\${{ matrix.shard }}/${COUNT}`));
  assert.ok(LIMIT <= 25);
  // the measured tests take at most half the limit: set-up and a slower
  // runner take the rest
  for (const s of shardsOf(uncovered(), measured(), COUNT)) {
    assert.ok(s.total <= LIMIT * 30, `${s.total} s`);
  }
});

test('the jobs named as covering still run what they cover', () => {
  assert.match(yml, /run: npm run test:core/);
  assert.match(yml, /--filter @payroll\/marketing-studio test/);
});

test('no model is reachable from the job', () => {
  assert.match(job, /ANTHROPIC_BASE_URL: http:\/\/127\.0\.0\.1:9\n/);
  assert.match(job, /NO_PROXY: 127\.0\.0\.1\n/);
});
