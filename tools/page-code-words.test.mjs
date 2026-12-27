// The review reads what the site's own code can put on the screen. The
// runtime our builder wrote is known by its bytes, never by its name: the
// engine's error lines are not claims, a maker's file under any name is.
import { test } from 'node:test';
import { execFileSync } from 'node:child_process';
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

test('the record is kept under the jobs root, across restarts', () => {
  const jobs = fs.mkdtempSync(path.join(os.tmpdir(), 'jobs-'));
  const was = process.env.MF_JOBS_ROOT;
  process.env.MF_JOBS_ROOT = jobs;
  try {
    const dir = built();
    assert.ok(fs.readdirSync(path.join(jobs, '.engine')).length > 0);
    // another process, as after a restart or a new deploy
    const got = execFileSync(process.execPath, ['--input-type=module', '-e',
      `const { codeWords } = await import(${JSON.stringify(new URL(
        './lib/page-code-words.mjs', import.meta.url).href)});`
      + `console.log(codeWords(${JSON.stringify(dir)}).length)`]);
    assert.equal(String(got).trim(), '0');
  } finally {
    if (was === undefined) delete process.env.MF_JOBS_ROOT;
    else process.env.MF_JOBS_ROOT = was;
  }
});

/** A page that loads `file` as the builder's tag does. */
const tag = (dir, file) => put(dir, 'index.html', `<script src="${file}" `
  + `defer integrity="${sri(fs.readFileSync(path.join(dir, file)))}">`
  + '</script>');

test('a runtime the record does not know says: build it again', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'words-'));
  // as built by an older builder, or with the record lost
  put(dir, 'mf-runtime.js', `${LIB}//older`);
  tag(dir, 'mf-runtime.js');
  assert.throws(() => codeWords(dir), { rebuild: true,
    message: /build it again: .*mf-runtime\.js/ });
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
