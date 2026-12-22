// The test runner's temporary folder: made for the run, removed after
// it whether the run passed or failed, and the exit code is kept.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { withTmp } from './with-tmp.mjs';

const leave = (code) => ['-e', 'const fs=require("fs"),os=require("os");'
  + 'fs.mkdtempSync(os.tmpdir()+"/left-");'
  + `process.exit(${code})`];

for (const code of [0, 3]) {
  test(`what a run leaves is removed, exit ${code} kept`, async () => {
    const base = fs.mkdtempSync(path.join(os.tmpdir(), 'wt-'));
    try {
      assert.equal(await withTmp(process.execPath, leave(code),
        { base, stdio: 'ignore' }), code);
      assert.deepEqual(fs.readdirSync(base), []);
    } finally { fs.rmSync(base, { recursive: true, force: true }); }
  });
}

test('every suite script runs inside it', () => {
  const read = (f) => fs.readFileSync(new URL(f, import.meta.url), 'utf8');
  const { scripts } = JSON.parse(read('../package.json'));
  for (const s of ['test:tools', 'test:packs', 'test:ts', 'test:core',
    'journeys']) {
    assert.match(scripts[s], /^node tools\/with-tmp\.mjs /, s);
  }
});
