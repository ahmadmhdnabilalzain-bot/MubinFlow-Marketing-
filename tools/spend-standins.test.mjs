// A stand-in run never writes the repository's spend ledger, also when a
// probe is run by hand with plain node (no test runner to divert it).
import test from 'node:test';
import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const SPEND = path.join(ROOT, 'spend');
const ledger = () => fs.readdirSync(SPEND).sort().map((f) =>
  [f, fs.statSync(path.join(SPEND, f)).size]);

// the probes whose stand-ins go through the real usage door
for (const id of ['concept-judge', 'open-talk']) {
  test(`the ${id} stand-ins leave spend/ as it was`, async () => {
    const env = { ...process.env };
    for (const k of ['NODE_TEST_CONTEXT', 'VITEST', 'MF_SPEND_ROOT']) {
      delete env[k];
    }
    const before = ledger();
    await promisify(execFile)(process.execPath, ['--import', 'tsx', '-e',
      `await (await import('./tools/talk-probes/${id}.mjs')).default()`],
    { cwd: ROOT, env, maxBuffer: 64 * 1024 * 1024, timeout: 240_000 });
    assert.deepEqual(ledger(), before);
  });
}
