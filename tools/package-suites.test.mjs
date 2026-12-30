// Every package with a test script runs in CI: in exactly one shard of
// package-suites, or in test-core or the studio job. A new one cannot
// fall out.
import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { argsOf, COVERED, MINUTES, PARTS, measured, shardsOf, units,
  uncovered }
  from './package-suites.mjs';
import { SUITES } from './test-core.mjs';

const yml = fs.readFileSync('.github/workflows/check.yml', 'utf8');
const job = yml.split(/^ {2}package-suites:\n/m)[1]
  .split(/^ {2}[\w-]+:\n/m)[0];
const COUNT = /shard: \[([\d,\s]+)\]/.exec(job)[1].split(',').length;
const JOB = Number(/^ {4}timeout-minutes: (\d+)$/m.exec(job)[1]);
// the tests' own limit, on the step that runs them
const LIMIT = Number(/^ {8}timeout-minutes: (\d+)$/m.exec(job)[1]);

/** pnpm's own word for what the workspace holds. */
const withTests = () => JSON.parse(execFileSync('pnpm',
  ['-r', 'list', '--depth', '-1', '--json'], { encoding: 'utf8' }))
  // the root is the whole repository, not a package of the workspace
  .filter((p) => path.resolve(p.path) !== process.cwd())
  .filter((p) => JSON.parse(fs.readFileSync(`${p.path}/package.json`,
    'utf8')).scripts?.test).map((p) => p.name).sort();

test('every package with a test script is run, each part once', () => {
  const shards = shardsOf(uncovered(), measured(), COUNT);
  const run = shards.flatMap((s) => s.names);
  assert.deepEqual([...run].sort(), units(uncovered()).sort());
  const names = new Set(run.map((u) => u.split(' ')[0]));
  assert.deepEqual([...names, ...COVERED].sort(), withTests());
});

test('a split package: every part i/n once, passed on to vitest', () => {
  for (const [name, n] of Object.entries(PARTS)) {
    const parts = units([name]);
    assert.equal(new Set(parts).size, n);
    assert.deepEqual(parts.map((u) => argsOf(u)[2]),
      parts.map((_, i) => `--shard=${i + 1}/${n}`));
    const dir = name === '@payroll/marketing-web' ? 'apps/web'
      : `packages/${name.replace('@payroll/marketing-', '')}`;
    const script = JSON.parse(fs.readFileSync(`${dir}/package.json`,
      'utf8')).scripts.test;
    assert.equal(script, 'vitest run --passWithNoTests');
  }
});

test('planted: a package never measured still lands in a shard', () => {
  const names = [...uncovered(), '@payroll/brand-new'];
  const hit = shardsOf(names, measured(), COUNT)
    .filter((s) => s.names.includes('@payroll/brand-new'));
  assert.equal(hit.length, 1);
});

test('the job runs every shard it declares; the measured tests of a '
  + 'shard take at most half its limit', () => {
  assert.ok(job.includes(`\${{ matrix.shard }}/${COUNT}`));
  assert.ok(LIMIT <= 22 && MINUTES < LIMIT);
  // room for a slow setup, seen to take 16 minutes
  assert.ok(JOB >= LIMIT + 16 && JOB <= 40);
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

test('the browser stands where the suites look for it', () => {
  assert.ok(job.includes(
    '"$MARKETING_SITE_CHROMIUM" /opt/pw-browsers/chromium'));
  assert.match(job, /CHROMIUM_PATH=\$MARKETING_SITE_CHROMIUM/);
  assert.match(job, /test -x "\$MARKETING_SITE_CHROMIUM"/);
});

test('the job installs the Python a package test runs', () => {
  assert.match(job, /case "\$units" in \*marketing-image-score\*\)/);
  assert.match(job, /steps\.python\.outputs\.needed == 'yes'/);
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
  assert.equal(LIMIT, 22);
});

test('every core suite has a job of its own, and none is left out', () => {
  const core = yml.split(/^ {2}package-tests:\n/m)[1]
    .split(/^ {2}[\w-]+:\n/m)[0];
  const named = /suite: \[([\w, -]+)\]/.exec(core)[1].split(', ');
  assert.deepEqual(named.map((n) => `@payroll/${n}`), SUITES);
  assert.match(core, /CORE_SUITE: \$\{\{ matrix\.suite \}\}/);
  assert.match(core, /fail-fast: false/);
});

test('another commit can be run: its tree, this list-maker', () => {
  assert.match(yml, /workflow_dispatch:\n {4}inputs:\n {6}ref:/);
  assert.match(job, /ref: \$\{\{ inputs\.ref \|\| github\.sha \}\}/);
  const copied = /for f in ([\s\S]*?); do/.exec(job)[1];
  // everything the list-maker reads from its own folder is brought along
  const maker = fs.readFileSync('tools/package-suites.mjs', 'utf8');
  const reads = /(?:\.\/|tools\/)([\w-]+\.(?:mjs|json))/g;
  for (const [, f] of maker.matchAll(reads)) {
    assert.ok(copied.includes(f), f);
  }
  assert.ok(copied.includes('package-suites.mjs'));
});
