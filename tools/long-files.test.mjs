// The guard of the legs that run one file at a time: a file over ten
// minutes is named and fails the run.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { LONGEST_MS, tooLong } from './lib/long-files.mjs';

const done = (file, ms, nesting = 0) => ({ type: 'test:complete',
  data: { file, nesting, details: { duration_ms: ms } } });

test('a file is named by the sum of its tests, not by a subtest', () => {
  assert.equal(LONGEST_MS, 600_000);
  assert.deepEqual(tooLong([done('a', 400_000), done('a', 300_000),
    done('b', 500_000), done('b', 500_000, 1)]), [['a', 700_000]]);
});

test('the reporter names a long file and fails the run', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'long-'));
  const file = path.join(dir, 'slow.test.mjs');
  fs.writeFileSync(file, "import t from 'node:test';\nt('w', () => "
    + 'new Promise((r) => setTimeout(r, 50)));\n');
  const reporter = path.join(dir, 'r.mjs');
  const lib = new URL('./lib/long-files.mjs', import.meta.url).href;
  fs.writeFileSync(reporter, `import { tooLong } from '${lib}';
export default async function* r(s) { const all = [];
  for await (const e of s) if (e.type === 'test:complete') all.push(e);
  yield tooLong(all, 10).map(([f]) => f).join(); }\n`);
  const env = { ...process.env };
  delete env.NODE_TEST_CONTEXT;
  const out = execFileSync(process.execPath, ['--test',
    `--test-reporter=${reporter}`, '--test-reporter-destination=stdout',
    file], { env, encoding: 'utf8' });
  assert.equal(out, file);
});
