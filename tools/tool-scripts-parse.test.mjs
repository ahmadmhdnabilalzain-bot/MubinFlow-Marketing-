// Every script under tools/ parses. A script nothing imports (a live or
// scenario run) can otherwise sit broken until the day it is needed.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('..', import.meta.url));

const parses = (file) => {
  try {
    execFileSync(process.execPath, ['--check', file],
      { cwd: ROOT, stdio: 'pipe' });
    return true;
  } catch { return false; }
};

test('every .mjs and .cjs script under tools/ parses', () => {
  const files = execFileSync('git', ['ls-files', 'tools/*.mjs',
    'tools/*.cjs'], { cwd: ROOT, encoding: 'utf8' }).split('\n')
    .filter(Boolean);
  assert.ok(files.length > 500, `only ${files.length} files found`);
  assert.deepEqual(files.filter((f) => !parses(f)), []);
});
