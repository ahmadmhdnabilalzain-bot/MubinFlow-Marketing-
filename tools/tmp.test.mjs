// The test runner's temporary folder: made for the run, removed after
// it whether the run passed or failed, and the exit code is kept.
import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { checked, LIMIT, limited, withTmp } from './tmp.mjs';

const leave = (code) => ['-e', 'const fs=require("fs"),os=require("os");'
  + 'fs.mkdtempSync(os.tmpdir()+"/left-");'
  + `process.exit(${code})`];

for (const code of [0, 3]) {
  test(`what a run leaves is removed, exit ${code} kept`, async () => {
    const base = fs.mkdtempSync(path.join(os.tmpdir(), 'wt-'));
    try {
      assert.equal(await withTmp(process.execPath, leave(code),
        { base, stdio: 'ignore' }), code);
      assert.deepEqual(fs.readdirSync(base), []);
    } finally { fs.rmSync(base, { recursive: true, force: true }); }
  });
}

test('every suite script runs inside it', () => {
  const read = (f) => fs.readFileSync(new URL(f, import.meta.url), 'utf8');
  const { scripts } = JSON.parse(read('../package.json'));
  for (const s of ['test:tools', 'test:packs', 'test:ts', 'test:core',
    'journeys']) {
    // a script may hand its files to another script that runs inside it
    const via = /^npm run ([\w:-]+) -- /.exec(scripts[s]);
    assert.match(scripts[via?.[1] ?? s], /^node tools\/tmp\.mjs /, s);
  }
});

const git = (cwd, ...a) => execFileSync('git', ['-c', 'user.name=t',
  '-c', 'user.email=t@example.invalid', ...a], { cwd, stdio: 'pipe' });

/** A repository of one tracked file, already edited by its owner. */
function planted() {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'repo-'));
  git(root, 'init', '-q');
  fs.writeFileSync(path.join(root, 'kept.json'), '{}\n');
  git(root, 'add', 'kept.json');
  git(root, 'commit', '-qm', 'one');
  fs.writeFileSync(path.join(root, 'kept.json'), '{"mine":1}\n');
  return root;
}
const run = (root, code, file = 'tools/x.test.mjs') => checked(
  process.execPath, ['-e', code, file], { root, stdio: 'ignore' });

test('a tools test that changes a tracked file fails the run', async () => {
  const root = planted();
  const got = await run(root,
    'require("fs").writeFileSync("' + root + '/kept.json","{}x")');
  assert.equal(got.code, 1);
  assert.deepEqual(got.changed, ['kept.json']);
});

const write = (root, f) => 'require("fs").writeFileSync("' + root + '/'
  + f + '","x")';

test('a new file left behind fails the run, an ignored one not', async () => {
  const root = planted();
  fs.writeFileSync(path.join(root, '.git', 'info', 'exclude'), 'cache\n');
  assert.equal((await run(root, write(root, 'cache'))).code, 0);
  const got = await run(root, write(root, 'gaps.jsonl'));
  assert.equal(got.code, 1);
  assert.deepEqual(got.changed, ['gaps.jsonl']);
});

test('package, core and journey runs are held to it too', async () => {
  for (const file of ['tools/package-suites.mjs', 'tools/test-core.mjs',
    'vitest.journeys.config.ts']) {
    const root = planted();
    assert.equal((await run(root, write(root, 'left'), file)).code, 1, file);
  }
});

test('work already in hand does not fail a clean run', async () => {
  const got = await run(planted(), '0');
  assert.deepEqual(got, { code: 0, changed: [] });
});

test('a run of other commands is not held to it', async () => {
  const root = planted();
  const got = await run(root,
    'require("fs").writeFileSync("' + root + '/kept.json","{}x")',
    'build');
  assert.equal(got.code, 0);
});

test('a tools run carries a time limit per file', () => {
  assert.deepEqual(limited(['--test', 'a.mjs']), ['--test', LIMIT, 'a.mjs']);
  assert.deepEqual(limited(['--test', '--test-timeout=5']),
    ['--test', '--test-timeout=5']);
  assert.deepEqual(limited(['x.mjs']), ['x.mjs']);
});

test('a tools test that writes the shared list fails the run', async () => {
  const root = planted();
  // ignored by git, so only its own check can see it
  fs.writeFileSync(path.join(root, '.gitignore'), 'jobs/\n');
  git(root, 'add', '.gitignore');
  git(root, 'commit', '-qm', 'two');
  const got = await run(root, 'const fs=require("fs");'
    + `fs.mkdirSync("${root}/jobs/team-talks",{recursive:true});`
    + `fs.writeFileSync("${root}/jobs/held.json","[]")`);
  assert.equal(got.code, 1);
  assert.deepEqual(got.changed.sort(),
    ['jobs/held.json', 'jobs/team-talks']);
});
