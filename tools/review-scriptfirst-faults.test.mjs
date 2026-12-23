// Review (LEDGER 4xa): a client's edit of the on-screen text of a video
// must be carried by the plan, as the voice lines are, or be returned;
// it may not be approved while the plan keeps the old words.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';

const root = new URL('..', import.meta.url).pathname;
const r = spawnSync(process.execPath, ['--import', 'tsx',
  'tools/lib/review-scriptfirst-cases.mjs'], { cwd: root,
  encoding: 'utf8', timeout: 120_000 });
const got = r.status === 0 ? JSON.parse(r.stdout.trim().split('\n')
  .at(-1)) : null;

test('the case ran', () => { assert.equal(r.status, 0, r.stderr); });
test('an unchanged script has no faults', () => {
  assert.deepEqual(got.same, []);
  assert.deepEqual(got.textKept, []);
});
test('planted: an edited on-screen text the plan dropped is a fault',
  () => { assert.ok(got.textDropped.length > 0); });
