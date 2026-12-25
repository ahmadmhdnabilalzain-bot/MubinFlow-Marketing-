// A craft map must not say a topic is held or thin in a page that is gone.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';

const ROOT = path.resolve(import.meta.dirname, '..');
const DIR = 'docs/assessment/craft-map';
const REF = /[A-Za-z0-9_][A-Za-z0-9_./-]*\.md\b/g;

/** Every ending of every tracked path: a map may name a page by its tail. */
function tails(files) {
  return new Set(files.flatMap((f) => f.split('/')
    .map((_, i, parts) => parts.slice(i).join('/'))));
}

/** List entries, each with its wrapped lines joined. */
function entries(text) {
  const out = [];
  let open = false;
  for (const line of text.split('\n')) {
    if (/^\s*- /.test(line)) {
      out.push(line.trim());
      open = true;
    } else if (open && line.trim() && !/^\s*(#|\d+\. |\|)/.test(line)) {
      out[out.length - 1] += ` ${line.trim()}`;
    } else open = false;
  }
  return out;
}

function gone(text, known) {
  return entries(text).filter((e) => /\b(held|thin)\b/i.test(e))
    .flatMap((e) => (e.match(REF) ?? [])
      .filter((r) => !known.has(r.replace(/^[./]+/, ''))));
}

const known = tails(execFileSync('git', ['ls-files'],
  { cwd: ROOT, maxBuffer: 1 << 27 }).toString().split('\n'));

test('no craft map claims a page that is not there', () => {
  const found = fs.readdirSync(path.join(ROOT, DIR)).flatMap((f) =>
    gone(fs.readFileSync(path.join(ROOT, DIR, f), 'utf8'), known)
      .map((r) => `${f}: ${r}`));
  assert.deepEqual(found, []);
});

test('planted: a held entry names a missing page, wrapped or not', () => {
  const have = tails(['skills/a/frameworks/here.md']);
  assert.deepEqual(gone('- Topic: held\n  (frameworks/gone.md)', have),
    ['frameworks/gone.md']);
  assert.deepEqual(gone('- Topic: held (frameworks/here.md)', have), []);
  assert.deepEqual(gone('- Topic: missing, add new.md', have), []);
});
