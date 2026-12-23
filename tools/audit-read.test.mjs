import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { batch, done, next, state } from './audit-read.mjs';

function repo() {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'audit-read-'));
  execFileSync('git', ['init', '-q'], { cwd: root });
  const lists = path.join(root, 'docs/briefs/attachments/audit-read');
  fs.mkdirSync(lists, { recursive: true });
  fs.writeFileSync(path.join(lists, 'u.txt'), 'a.mjs\nb.mjs\ngone.mjs\n');
  fs.writeFileSync(path.join(root, 'a.mjs'), 'one\ntwo\n');
  fs.writeFileSync(path.join(root, 'b.mjs'), 'x'.repeat(80_000));
  return root;
}

test('a file is read only after its batch is marked', () => {
  const root = repo();
  assert.deepEqual(state('u', root), { listed: 2, gone: 1,
    left: ['a.mjs', 'b.mjs'] });
  const got = next('u', path.join(root, 'out'), root);
  assert.deepEqual(got.files, ['a.mjs']);
  assert.match(fs.readFileSync(got.out, 'utf8'), /1 one\n2 two/);
  assert.equal(state('u', root).left.length, 2);
  assert.equal(done('u', root), 1);
  assert.deepEqual(state('u', root).left, ['b.mjs']);
  assert.throws(() => done('u', root), /no batch/);
});

test('a file larger than a batch still comes, alone', () => {
  const root = repo();
  assert.deepEqual(batch(['b.mjs', 'a.mjs'], root), ['b.mjs']);
});

test('a unit without a list is refused', () => {
  assert.throws(() => state('none', repo()), /no list/);
});
