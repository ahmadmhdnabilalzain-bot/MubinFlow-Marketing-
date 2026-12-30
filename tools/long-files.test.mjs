// The guard of the legs that run one file at a time: a file over ten
// minutes is named and fails the run, and files that share a kit are
// each timed on their own.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { LONGEST_MS, tooLong } from './lib/long-files.mjs';

const summary = (file, ms) => ({ type: 'test:summary',
  data: { file, duration_ms: ms } });

test('a file over ten minutes is named, the whole run is not', () => {
  assert.equal(LONGEST_MS, 600_000);
  assert.deepEqual(tooLong([summary('a', 700_000), summary('b', 500_000),
    summary(undefined, 1_200_000)]), [['a', 700_000]]);
});

test('two files of one kit are each timed, and named by themselves', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'long-'));
  const put = (name, text) => {
    fs.writeFileSync(path.join(dir, name), text);
    return path.join(dir, name);
  };
  put('kit.mjs', "import t from 'node:test';\nexport const k = (ms) => "
    + "t('w', () => new Promise((r) => setTimeout(r, ms)));\n");
  const slow = put('slow.test.mjs', "import { k } from './kit.mjs';\n"
    + 'k(900);\n');
  const quick = put('quick.test.mjs', "import { k } from './kit.mjs';\n"
    + 'k(1);\n');
  const lib = new URL('./lib/long-files.mjs', import.meta.url).href;
  const reporter = put('r.mjs', `import { tooLong } from '${lib}';
export default async function* r(s) { const all = [];
  for await (const e of s) if (e.type === 'test:summary') all.push(e);
  yield tooLong(all, 800).map(([f]) => f).join(); }\n`);
  const env = { ...process.env };
  delete env.NODE_TEST_CONTEXT;
  const out = execFileSync(process.execPath, ['--test',
    '--test-concurrency=1', `--test-reporter=${reporter}`,
    '--test-reporter-destination=stdout', quick, slow],
  { env, encoding: 'utf8' });
  assert.equal(out, slow);
});
