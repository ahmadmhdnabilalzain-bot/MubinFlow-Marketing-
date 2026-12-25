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
  assert.ok(!isChecked('fonts/display.typeface.json'));
  assert.ok(isChecked('fonts/display.json'));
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

function cli(root) {
  return spawnSync(process.execPath, [SCRIPT, '--root', root],
    { encoding: 'utf8' });
}

test('docs and protocol are checked, owner words are not', () => {
  const root = tempRoot();
  try {
    const long = `${'a'.repeat(81)}\n`;
    put(root, 'docs/history/chat-owner-words.md', long);
    assert.equal(cli(root).status, 0);
    put(root, 'docs/standards/s.md', long);
    const docs = cli(root);
    assert.equal(docs.status, 1);
    assert.match(docs.stderr, /docs\/standards\/s\.md:1 exceeds/);
    assert.doesNotMatch(docs.stderr, /chat-owner/);
    fs.rmSync(path.join(root, 'docs/standards'), { recursive: true });
    put(root, 'protocol/p.md', long);
    assert.match(cli(root).stderr, /protocol\/p\.md:1 exceeds/);
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
});

test('Markdown and JSON files at the repository root are checked', () => {
  const root = tempRoot();
  try {
    const long = `${'a'.repeat(81)}\n`;
    put(root, 'notes.txt', long);
    put(root, 'pnpm-lock.yaml', long);
    assert.equal(cli(root).status, 0);
    put(root, 'HANDOVER.md', long);
    put(root, 'package.json', `{"a": "${'b'.repeat(90)}"}\n`);
    const bad = cli(root);
    assert.equal(bad.status, 1);
    assert.match(bad.stderr, /^HANDOVER\.md:1 exceeds/m);
    assert.match(bad.stderr, /^package\.json:1 exceeds/m);
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
});

test('listFiles skips a directory the caller names', () => {
  const root = tempRoot();
  try {
    put(root, 'a/keep.md', 'x');
    put(root, 'a/skip/no.md', 'x');
    const skip = (abs) => abs.endsWith(path.join('a', 'skip'));
    const names = listFiles(path.join(root, 'a'), skip).map((f) =>
      path.relative(root, f));
    assert.deepEqual(names, [path.join('a', 'keep.md')]);
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
});

test('a copied skill is not checked, our own text beside it is', () => {
  const root = tempRoot();
  try {
    const long = `${'a'.repeat(81)}\n`;
    put(root, 'skills/external/copied/SKILL.md', long);
    assert.equal(cli(root).status, 0);
    put(root, 'skills/external/_bridge/SKILL.md', long);
    const out = cli(root);
    assert.equal(out.status, 1);
    assert.match(out.stderr, /external\/_bridge\/SKILL\.md:1 exceeds/);
    assert.doesNotMatch(out.stderr, /copied/);
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
});

test('root-level site folders are checked, node_modules is not', () => {
  const root = tempRoot();
  put(root, 'site-x/src/a.ts', 'a'.repeat(81));
  put(root, 'site/b.css', 'b'.repeat(81));
  put(root, 'site/node_modules/c.js', 'c'.repeat(81));
  put(root, 'site/dist/d.html', 'd'.repeat(81));
  put(root, 'site/package-lock.json', 'e'.repeat(81));
  put(root, 'other/f.md', 'f'.repeat(81));
  const r = spawnSync(process.execPath, [SCRIPT, '--root', root],
    { encoding: 'utf8' });
  assert.equal(r.status, 1);
  assert.match(r.stderr, /site-x\/src\/a\.ts:1/);
  assert.match(r.stderr, /site\/b\.css:1/);
  assert.ok(!/node_modules|dist|package-lock|other/.test(r.stderr));
});

test('every tests folder is checked: root, apps, packages, tools', () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'cl-'));
  const long = `${'a'.repeat(81)}\n`;
  const files = ['tests/journeys/a.test.ts', 'apps/web/tests/b.test.ts',
    'packages/p/tests/c.test.ts', 'tools/d.test.mjs', 'vitest.x.config.ts'];
  for (const f of files) {
    fs.mkdirSync(path.dirname(path.join(root, f)), { recursive: true });
    fs.writeFileSync(path.join(root, f), long);
  }
  const r = spawnSync(process.execPath, [SCRIPT, '--root', root],
    { encoding: 'utf8' });
  assert.equal(r.status, 1);
  for (const f of files) assert.match(r.stderr, new RegExp(`${f}:1 `), f);
  fs.rmSync(root, { recursive: true, force: true });
});

test('the same folders pass when every line fits', () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'cl-'));
  fs.mkdirSync(path.join(root, 'tests'), { recursive: true });
  fs.writeFileSync(path.join(root, 'tests/a.test.ts'), 'ok\n');
  const r = spawnSync(process.execPath, [SCRIPT, '--root', root],
    { encoding: 'utf8' });
  assert.equal(r.status, 0);
  fs.rmSync(root, { recursive: true, force: true });
});
