// The branch the open pull request to main comes from is never deleted,
// whatever its name; when that cannot be asked, nothing is deleted.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { run } from './branch-delete.mjs';

const sh = (cwd, ...a) =>
  execFileSync('git', a, { cwd, encoding: 'utf8' }).trim();

function fixture() {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'bdi-'));
  const bare = path.join(root, 'remote.git');
  const work = path.join(root, 'work');
  sh(root, 'init', '--bare', '-b', 'main', bare);
  sh(root, 'clone', bare, work);
  sh(work, 'config', 'user.email', 't@example.com');
  sh(work, 'config', 'user.name', 't');
  sh(work, 'config', 'commit.gpgsign', 'false');
  fs.writeFileSync(path.join(work, 'a.txt'), 'a');
  sh(work, 'add', '.');
  sh(work, 'commit', '-m', 'init');
  sh(work, 'push', 'origin', 'main');
  sh(work, 'push', 'origin', 'main:claude/next-lead');
  return { root, work };
}

/** Runs `run` with a stand-in `gh` first on PATH. */
function withGh(script, root, fn) {
  const bin = path.join(root, 'bin');
  fs.mkdirSync(bin, { recursive: true });
  fs.writeFileSync(path.join(bin, 'gh'), `#!/bin/sh\n${script}\n`,
    { mode: 0o755 });
  const was = process.env.PATH;
  process.env.PATH = `${bin}:${was}`;
  try { return fn(); } finally { process.env.PATH = was; }
}

const DRY = ['claude/next-lead', '--reason', 'old', '--dry-run'];
const hosted = (work) => sh(work, 'remote', 'set-url', 'origin',
  'https://github.com/example/example.git');

test('the open pull request to main protects its branch', () => {
  const f = fixture();
  hosted(f.work);
  const r = withGh('echo claude/next-lead', f.root,
    () => run(DRY, f.work));
  assert.equal(r.code, 1);
  assert.match(r.message, /refusing to delete claude\/next-lead/);
});

test('another branch is still deleted', () => {
  const f = fixture();
  hosted(f.work);
  const r = withGh('echo claude/other', f.root, () => run(DRY, f.work));
  assert.equal(r.code, 0);
});

test('no answer from GitHub deletes nothing, and says why', () => {
  const f = fixture();
  hosted(f.work);
  const r = withGh('exit 1', f.root, () => run(DRY, f.work));
  assert.equal(r.code, 1);
  assert.match(r.message, /open pull request/);
});

test('a local remote holds no pull requests', () => {
  const f = fixture();
  assert.equal(run(DRY, f.work).code, 0);
});
