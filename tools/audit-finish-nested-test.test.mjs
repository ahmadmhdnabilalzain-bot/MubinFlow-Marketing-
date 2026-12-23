// A tools test that runs another test file in a child Node must really
// run it: a `node --test` child started from a test inherits
// NODE_TEST_CONTEXT, runs nothing and exits 0.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { runScriptTests } from './lib/script-test.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));

const planted = (body) => {
  const file = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'nest-')),
    'planted.test.mjs');
  fs.writeFileSync(file, body);
  return file;
};
const HEAD = "import { test } from 'node:test';\n";

test('a passing script test is counted', () => {
  const file = planted(`${HEAD}test('a', () => {});\n`);
  assert.equal(runScriptTests(file), 1);
});

test('planted: a failing script test fails the caller', () => {
  const file = planted(`${HEAD}test('a', () => { throw new Error('x'); });\n`);
  assert.throws(() => runScriptTests(file), /fail 1/);
});

test('planted: a file with no test in it fails the caller', () => {
  assert.throws(() => runScriptTests(planted('export default 1;\n')));
  assert.throws(() => runScriptTests());
});

/** A spawn of `--test` in a file that never clears the variable. */
const SPAWN = /\b(?:spawn|execFile)(?:Sync)?\([^;]*?['"]--test['"]/;
const unsafe = (text) => SPAWN.test(text)
  && !text.includes('NODE_TEST_CONTEXT');

test('no tools test spawns a test run that would run nothing', () => {
  const self = path.basename(fileURLToPath(import.meta.url));
  const bad = fs.readdirSync(HERE).filter((f) => f.endsWith('.test.mjs')
    && f !== self
    && unsafe(fs.readFileSync(path.join(HERE, f), 'utf8')));
  assert.deepEqual(bad, []);
  assert.ok(unsafe("spawnSync('node', ['--test', f])"));
  assert.ok(unsafe("execFileSync('node',\n  ['--test', f])"));
  assert.ok(!unsafe("assert.match(leg, /'--test'/);"));
});
