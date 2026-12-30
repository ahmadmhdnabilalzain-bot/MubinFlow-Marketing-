// The files a package runs one at a time (tools/test-alone.mjs): every
// test that opens a browser, and no file that is not there.
import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const BROWSER =
  /chromium|launch\(|playwright|from "(\.\/|\.\.\/)+(tests\/)?serve"/;
const PACKAGES = ['site-runtime', 'site-shaders', 'shader-library'];

const testsOf = (dir) => execFileSync('git', ['ls-files', '--cached',
  '--others', '--exclude-standard', dir], { encoding: 'utf8' })
  .split('\n').filter((f) => /\.test\.tsx?$/.test(f))
  .map((f) => path.relative(dir, f));

for (const name of PACKAGES) {
  const dir = `packages/${name}`;
  const read = (f) => fs.readFileSync(`${dir}/${f}`, 'utf8');

  test(`${name}: every test that opens a browser runs alone`, () => {
    const browser = testsOf(dir).filter((f) => BROWSER.test(read(f)));
    assert.deepEqual(JSON.parse(read('alone.json')).sort(),
      browser.sort());
  });

  test(`${name}: both passes run, split by the one list`, () => {
    assert.equal(JSON.parse(read('package.json')).scripts.test,
      'node ../../tools/test-alone.mjs');
    const config = read('vitest.config.ts');
    assert.match(config, /include: alone \}/);
    assert.match(config, /\.\.\.\(only \? \[\] : alone\)/);
  });
}
