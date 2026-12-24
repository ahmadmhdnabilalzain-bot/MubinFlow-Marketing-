// A `step` with no --job-number runs in the job of its own order, so the
// judging hold knows which order it is (4oj, 4pq).
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';
import { tempDir } from './lib/cards-test-kit.mjs';
import { holdJob } from './lib/hold-job.mjs';
import { main } from './visual-flow.mjs';

/** A sign-off `step` for an order, its job folder holding `record` as
 * the order it belongs to (none when null); what the flow printed. */
async function step(orderId, record = orderId) {
  const jobs = tempDir('hold-job-');
  const file = path.join(jobs, 'order.json');
  const rec = path.join(jobs, 'rec.json');
  fs.writeFileSync(file, JSON.stringify({ orderId, records: [] }));
  fs.writeFileSync(rec, JSON.stringify({ kind: 'sign-off',
    artifact: 'website-concept' }));
  const own = path.join(jobs, 'internal', `INT-${orderId}`);
  fs.mkdirSync(path.join(own, 'order-file'), { recursive: true });
  if (record) {
    fs.writeFileSync(path.join(own, 'order-file', 'order-id.json'),
      JSON.stringify({ orderId: record }));
  }
  const [log, was, root] = [console.log, process.exitCode,
    process.env.MF_JOBS_ROOT];
  const said = [];
  console.log = (...a) => said.push(a.join(' '));
  process.env.MF_JOBS_ROOT = jobs;
  try {
    await main(['step', file, rec]);
  } catch (e) {
    // past the hold, this bare order may fail for other reasons
    said.push(e.message);
  } finally {
    console.log = log;
    process.exitCode = was;
    if (root === undefined) delete process.env.MF_JOBS_ROOT;
    else process.env.MF_JOBS_ROOT = root;
  }
  return said.join('\n');
}

test('an order the owner lifted passes the hold at sign-off', async () => {
  assert.doesNotMatch(await step('mubinflow-ae-site'), /judging is held/);
});

test('an order not lifted is refused by name', async () => {
  assert.match(await step('other-order'),
    /judging is held.*order other-order is not lifted/);
});

/** `launch` for an order whose job folder names it. */
test('a delivery command names its order to the hold', async () => {
  const jobs = tempDir('hold-job-');
  const file = path.join(jobs, 'order.json');
  fs.writeFileSync(file, JSON.stringify({ orderId: 'other-order',
    records: [] }));
  const own = path.join(jobs, 'internal', 'INT-other-order', 'order-file');
  fs.mkdirSync(own, { recursive: true });
  fs.writeFileSync(path.join(own, 'order-id.json'),
    JSON.stringify({ orderId: 'other-order' }));
  assert.equal(await holdJob('launch', ['launch', file],
    () => ({ orderId: 'other-order' }), file) !== undefined, true);
});

test('an order folder without its record is still refused', async () => {
  assert.match(await step('mubinflow-ae-site', null),
    /judging is held.*no order named/);
});
