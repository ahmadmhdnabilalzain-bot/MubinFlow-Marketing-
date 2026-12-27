// A test run's spend lines never reach the checkout's ledger, also from
// a child that dropped the test runner's own mark.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { checked } from './tmp.mjs';

const script = (out) => `const { NODE_TEST_CONTEXT, VITEST, ...e } =
  process.env;
require('node:fs').writeFileSync(${JSON.stringify(out)},
  String(e.MF_SPEND_ROOT) + '\\n' + process.env.TMPDIR);`;

async function spendOf(file) {
  const out = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 's-')), 'o');
  const { MF_SPEND_ROOT: _, ...env } = process.env;
  await checked(process.execPath, ['-e', script(out), file],
    { root: path.dirname(out), env, stdio: 'ignore' });
  return fs.readFileSync(out, 'utf8').split('\n');
}

test('a test run is given a spend folder inside its own', async () => {
  const [spend, tmp] = await spendOf('tools/x.test.mjs');
  assert.equal(spend, path.join(tmp, 'spend'));
});

test('a run that is no test keeps the real ledger', async () => {
  const [spend] = await spendOf('tools/some-run.mjs');
  assert.equal(spend, 'undefined');
});
