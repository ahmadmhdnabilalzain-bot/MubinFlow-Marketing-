// A step the order port runs knows its job: the flow's `step` reads the
// order from the job's folder, so the owner's lift for that order is
// found (4oj). Without it a director's sign-off says "no order named".
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { websiteOrderPort } from './lib/website-order-port.mjs';
import { runOrderId } from './lib/judging-hold.mjs';
import { writeOrderId } from './lib/usage.mjs';

test('the flow run by a port step is told its job', async () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'port-job-'));
  writeOrderId(path.join(root, 'internal', 'INT-acme'), 'acme-site');
  const file = path.join(root, 'order.json');
  fs.writeFileSync(file, JSON.stringify({ orderId: 'acme-site',
    jobNumber: 'INT-acme' }));
  const had = process.env.MF_JOBS_ROOT;
  process.env.MF_JOBS_ROOT = root;
  const seen = [];
  const flow = { main: async () => { seen.push(runOrderId()); } };
  try {
    const port = websiteOrderPort('acme', { 'acme-site': file }, flow);
    await port.run('acme', 'acme-site', 'council-record');
  } finally {
    if (had === undefined) delete process.env.MF_JOBS_ROOT;
    else process.env.MF_JOBS_ROOT = had;
  }
  assert.ok(seen.length > 0);
  assert.deepEqual([...new Set(seen)], ['acme-site']);
});
