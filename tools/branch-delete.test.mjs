import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { run } from './branch-delete.mjs';

const sh = (cwd, ...a) =>
  execFileSync('git', a, { cwd, encoding: 'utf8' }).trim();

function fixture() {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'bd-'));
  const bare = path.join(root, 'remote.git');
  const work = path.join(root, 'work');
  sh(root, 'init', '--bare', '-b', 'main', bare);
  sh(root, 'clone', bare, work);
  sh(work, 'config', 'user.email', 't@example.com');
  sh(work, 'config', 'user.name', 't');
  // a machine that signs its commits must not reach the fixture
  sh(work, 'config', 'commit.gpgsign', 'false');
  fs.writeFileSync(path.join(work, 'a.txt'), 'a');
  sh(work, 'add', '.');
  sh(work, 'commit', '-m', 'init');
  sh(work, 'push', 'origin', 'main');
  sh(work, 'checkout', '-b', 'stale');
  sh(work, 'push', 'origin', 'stale');
  sh(work, 'checkout', 'main');
  return { work, bare };
}

const remoteHas = (f, b) => sh(f.bare, 'branch', '--list', b) !== '';

test('refuses without a reason', () => {
  const f = fixture();
  assert.equal(run(['stale'], f.work).code, 1);
  assert.equal(run(['stale', '--reason', '  '], f.work).code, 1);
  assert.ok(remoteHas(f, 'stale'));
});

test('refuses main and the integration branch', () => {
  const f = fixture();
  for (const b of ['main', 'claude/magical-wright-yhgtbn']) {
    assert.equal(run([b, '--reason', 'x'], f.work).code, 1);
  }
  assert.ok(remoteHas(f, 'main'));
});

test('dry run touches nothing', () => {
  const f = fixture();
  const r = run(['stale', '--reason', 'old', '--dry-run'], f.work);
  assert.equal(r.code, 0);
  assert.ok(remoteHas(f, 'stale'));
  assert.ok(sh(f.work, 'branch', '--list', 'stale'));
  assert.ok(!fs.existsSync(path.join(f.work, 'org/branch-deletes.jsonl')));
});

test('delete removes remote and local, logs one line', () => {
  const f = fixture();
  const head = sh(f.work, 'rev-parse', 'stale');
  const r = run(['stale', '--reason', 'merged'], f.work);
  assert.equal(r.code, 0);
  assert.ok(!remoteHas(f, 'stale'));
  assert.equal(sh(f.work, 'branch', '--list', 'stale'), '');
  const log = path.join(f.work, 'org/branch-deletes.jsonl');
  const lines = fs.readFileSync(log, 'utf8').trim().split('\n');
  assert.equal(lines.length, 1);
  const e = JSON.parse(lines[0]);
  assert.deepEqual(Object.keys(e), ['date', 'branch', 'reason', 'head']);
  assert.equal(e.branch, 'stale');
  assert.equal(e.reason, 'merged');
  assert.equal(e.head, head);
  assert.ok(!Number.isNaN(Date.parse(e.date)));
});
