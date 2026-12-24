// The site is built only from documents the client has approved.
import './lib/own-site-fixture.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { standInOrder } from './lib/site-build-standin.mjs';
import { guidelinesOf } from './lib/plan-guidelines.mjs';
import { config } from './lib/pre-make.mjs';
import { buildMaker } from './lib/website-build-maker.mjs';
import { approvalFaults, SITE_APPROVED } from './lib/site-approval.mjs';

const client = (artifact) => ({ artifact, kind: 'sign-off', role: 'client',
  typed: 'yes' });
const order = (approved, signed = SITE_APPROVED) => ({ signed: [...signed],
  records: approved.map(client) });

test('the build is refused by name until all three are approved', () => {
  assert.deepEqual(approvalFaults(order(SITE_APPROVED)), []);
  assert.deepEqual(approvalFaults(order(SITE_APPROVED.slice(0, 2))),
    ['the client has not approved website-copy']);
  assert.equal(approvalFaults(order([])).length, 3);
});

test('the build maker itself refuses an unapproved order', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'gate-'));
  try {
    const { file, order, deps } = standInOrder(dir);
    order.records = order.records.filter((r) => r.typed !== 'stand-in');
    const make = buildMaker({ ...deps, live: true, look: null,
      ask: () => assert.fail('no seat is asked') });
    const r = await make({ step: 'website-build', order, file,
      jobNumber: 'INT-gate', guidelines: guidelinesOf(config()) });
    assert.equal(r.ok, false);
    assert.match(r.message, /the client has not approved website-brief/);
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
});
