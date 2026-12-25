// Every package with a test script runs in CI: in exactly one shard of
// package-suites, or in test-core or the studio job. A new one cannot
// fall out.
import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { ALONE, COVERED, MINUTES, measured, shardsOf, uncovered }
  from './package-suites.mjs';

const yml = fs.readFileSync('.github/workflows/check.yml', 'utf8');
const job = yml.split(/^ {2}package-suites:\n/m)[1]
  .split(/^ {2}[\w-]+:\n/m)[0];
const COUNT = /shard: \[([\d, ]+)\]/.exec(job)[1].split(',').length;
const LIMIT = Number(/timeout-minutes: (\d+)/.exec(job)[1]);

/** pnpm's own word for what the workspace holds. */
const withTests = () => JSON.parse(execFileSync('pnpm',
  ['-r', 'list', '--depth', '-1', '--json'], { encoding: 'utf8' }))
  // the root is the whole repository, not a package of the workspace
  .filter((p) => path.resolve(p.path) !== process.cwd())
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
});

test('measured: the tests of a shard take at most half its limit; not '
  + 'measured: the shards are even by number', () => {
  const seconds = measured();
  const shards = shardsOf(uncovered(), seconds, COUNT);
  const shared = shards.filter((s) => !ALONE.includes(s.names[0]));
  if (Object.keys(seconds).length === 0) {
    const sizes = shared.map((s) => s.names.length);
    assert.ok(Math.max(...sizes) - Math.min(...sizes) <= 1, `${sizes}`);
    return;
  }
  for (const s of shared) assert.ok(s.total <= LIMIT * 30, `${s.total} s`);
});

test('the jobs named as covering still run what they cover', () => {
  assert.match(yml, /run: npm run test:core/);
  assert.match(yml, /--filter @payroll\/marketing-studio test/);
});

test('no model is reachable from the job', () => {
  assert.match(job, /ANTHROPIC_BASE_URL: http:\/\/127\.0\.0\.1:9\n/);
  assert.match(job, /NO_PROXY: 127\.0\.0\.1\n/);
});

test('the browser stands where the suites look for it', () => {
  assert.ok(job.includes(
    '"$MARKETING_SITE_CHROMIUM" /opt/pw-browsers/chromium'));
  assert.match(job, /CHROMIUM_PATH=\$MARKETING_SITE_CHROMIUM/);
  assert.match(job, /test -x "\$MARKETING_SITE_CHROMIUM"/);
});

test('a long package has a shard to itself, inside the job limit', () => {
  const shards = shardsOf(uncovered(), measured(), COUNT);
  for (const name of ALONE) {
    const own = shards.find((s) => s.names.includes(name));
    assert.deepEqual(own.names, [name]);
  }
  assert.ok(MINUTES.alone < LIMIT && MINUTES.shared < MINUTES.alone);
});

test('the job installs the Python a package test runs', () => {
  assert.ok(job.includes('-r packages/image-score/py/requirements.txt'));
  const python = uncovered().filter((name) => {
    const dir = `packages/${name.replace('@payroll/marketing-', '')}`;
    return fs.existsSync(`${dir}/package.json`) && /test:py/.test(JSON
      .parse(fs.readFileSync(`${dir}/package.json`, 'utf8')).scripts.test);
  });
  assert.deepEqual(python, ['@payroll/marketing-image-score']);
});

test('a slow package mirror is tried again, never given more time', () => {
  const setup = fs.readFileSync('.github/actions/checks-setup/action.yml',
    'utf8');
  assert.match(setup, /for try in 1 2 3; do/);
  assert.match(setup, /timeout 150 apt-get install -y --download-only/);
  assert.equal(LIMIT, 25);
});
