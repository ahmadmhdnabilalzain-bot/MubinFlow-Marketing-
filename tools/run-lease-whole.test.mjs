// A runner that lends a job its lease can also renew it (first real
// social post, 22 December): twenty stand-ins lacked the renewal, so any
// run longer than a third of a lease crashed, and no short test saw it.
import './lib/own-site-fixture.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true })
  .flatMap((e) => (e.name === 'node_modules' ? []
    : e.isDirectory() ? walk(path.join(dir, e.name))
      : [path.join(dir, e.name)]));

test('every open lease in a tool can be renewed', () => {
  const lenders = walk('tools').filter((f) => /\.mjs$/.test(f)
    && !f.endsWith('run-lease-whole.test.mjs'))
    .map((f) => [f, fs.readFileSync(f, 'utf8')])
    .filter(([, text]) => /acquireRunLease:/.test(text));
  assert.ok(lenders.length > 0, 'no tool that lends a lease was found');
  assert.deepEqual(lenders.filter(([, text]) => !/renewRunLease:/.test(text))
    .map(([f]) => f), []);
});

test('a run started by hand does not sit out the retry wait', async () => {
  const { clearWait } = await import('./lib/social-run.mjs');
  const { memoryRecords } = await import(
    '../packages/worker-service/src/records.ts');
  const { OWN } = await import('./lib/social-own-order.mjs');
  const records = memoryRecords();
  const key = `${OWN.client}/social-order:${OWN.order}`;
  const waits = { failures: 1, state: 'retrying', slot: 's',
    nextTryAt: '2999-01-01T00:00:00Z' };
  // the order's own wait, a changed piece's, and another order's
  for (const k of [key, `${key}:revise:p1:0`, `${key}0`]) {
    await records.put('job-state', k, waits);
  }
  assert.equal(await clearWait(records), true);
  for (const k of [key, `${key}:revise:p1:0`]) {
    assert.deepEqual(await records.get('job-state', k),
      { failures: 0, state: 'retrying', slot: 's' });
  }
  assert.deepEqual(await records.get('job-state', `${key}0`), waits);
  assert.equal(await clearWait(records), false);
});
