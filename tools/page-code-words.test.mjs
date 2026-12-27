// The review reads what the site's own code can put on the screen. The
// runtime our builder wrote is known by its bytes, never by its name: the
// engine's error lines are not claims, a maker's file under any name is.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { codeWords } from './lib/page-code-words.mjs';
import { splitRuntime, sri } from './lib/web-split.mjs';

const LIB = 'const e = "THREE.Matrix4: version 163 is not supported here";';
const claim = (n) => `const n = "Guaranteed ${n}% returns every year";`;
const big = `${LIB}\n//${'x'.repeat(300 * 1024)}`;

function built() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'words-'));
  splitRuntime(dir, 'mf-runtime.js', LIB, false);
  splitRuntime(dir, 'mf-en-index.js', big, true);
  return dir;
}
const put = (dir, f, text) => {
  fs.mkdirSync(path.dirname(path.join(dir, f)), { recursive: true });
  fs.writeFileSync(path.join(dir, f), text);
};

test('the engine files our builder wrote are not read', () => {
  assert.deepEqual(codeWords(built()), []);
});

test('a maker\'s own file is read whatever its name', () => {
  const dir = built();
  put(dir, 'vendor/x.js', claim(40));
  put(dir, 'mf-own.late.js', claim(50));
  assert.deepEqual(codeWords(dir), [claim(50), claim(40)]
    .map((c) => c.slice(11, -2)));
});

test('a list handed in with the build skips nothing', () => {
  const dir = built();
  put(dir, 'own.js', claim(70));
  put(dir, '.engine.json', JSON.stringify({ 'own.js': sri(claim(70)) }));
  assert.deepEqual(codeWords(dir), ['Guaranteed 70% returns every year']);
});

test('an engine file changed after it was written is read', () => {
  const dir = built();
  put(dir, 'mf-runtime.js', claim(60));
  assert.deepEqual(codeWords(dir), ['Guaranteed 60% returns every year']);
});
