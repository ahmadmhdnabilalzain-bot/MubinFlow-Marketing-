import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { findLongLines, listFiles, isChecked } from './check-lines.mjs';

const SCRIPT = fileURLToPath(new URL('./check-lines.mjs', import.meta.url));

test('an 81-character line fails', () => {
  const hits = findLongLines('a'.repeat(81), 80, 'x.md');
  assert.deepEqual(hits, [{ line: 1, length: 81 }]);
});

test('an 80-character line passes', () => {
  assert.deepEqual(findLongLines('a'.repeat(80), 80, 'x.md'), []);
});

test('a trailing carriage return is not counted', () => {
  assert.deepEqual(findLongLines('a'.repeat(80) + '\r\nb', 80, 'x.md'), []);
});

test('line numbers are 1-based', () => {
  const text = `ok\n${'a'.repeat(90)}\nok`;
  assert.equal(findLongLines(text, 80, 'x.md')[0].line, 2);
});

test('a long "- url:" line passes only in sources.md', () => {
  const text = `- url: https://example.com/${'a'.repeat(100)}`;
  assert.deepEqual(findLongLines(text, 80, 'a/b/sources.md'), []);
  assert.equal(findLongLines(text, 80, 'a/b/other.md').length, 1);
});

test('a long "- title:" line in sources.md still fails', () => {
  const text = `- title: ${'a'.repeat(100)}`;
  assert.equal(findLongLines(text, 80, 'sources.md').length, 1);
});

test('isChecked filters by extension and lock files', () => {
  assert.ok(isChecked('a.mjs'));
  assert.ok(isChecked('dir/a.md'));
  assert.ok(!isChecked('a.txt'));
  assert.ok(!isChecked('package-lock.json'));
  assert.ok(!isChecked('yarn.lock'));
});

function tempRoot() {
  return fs.mkdtempSync(path.join(os.tmpdir(), 'lines-'));
}

function put(root, rel, text) {
  const abs = path.join(root, rel);
  fs.mkdirSync(path.dirname(abs), { recursive: true });
  fs.writeFileSync(abs, text);
}

test('listFiles skips ignored directories', () => {
  const root = tempRoot();
  try {
    put(root, 'a/keep.md', 'x');
    put(root, 'a/node_modules/skip.md', 'x');
    put(root, 'a/dist/skip.md', 'x');
    put(root, 'a/skip.txt', 'x');
    const names = listFiles(path.join(root, 'a')).map((f) =>
      path.relative(root, f));
    assert.deepEqual(names, [path.join('a', 'keep.md')]);
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
});

test('CLI exits 1 and names file and line, 0 when clean', () => {
  const root = tempRoot();
  try {
    put(root, 'tools/ok.mjs', 'short\n');
    const run = () => spawnSync(process.execPath,
      [SCRIPT, '--root', root], { encoding: 'utf8' });
    const clean = run();
    assert.equal(clean.status, 0);
    assert.match(clean.stdout, /line length ok \(max 80\)/);
    put(root, 'skills/p/a.md', `ok\n${'a'.repeat(81)}\n`);
    const bad = run();
    assert.equal(bad.status, 1);
    assert.match(bad.stderr, /skills\/p\/a\.md:2 exceeds 80 characters/);
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
});
