// What the gateway asks of a website call's order: no picture or film
// before the concept has passed, no paid media without an order, and what
// the last comparison sent back is told to its seat. No page is carried.
import './lib/gate-testkit.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { barHttp, returnsNote, withOrderFile, withSectorBar }
  from './lib/sector-bar-door.mjs';
import { gatedCommand, withUsage } from './lib/usage.mjs';

const root = fs.mkdtempSync(path.join(os.tmpdir(), 'bar-door-'));
process.env.MF_SPEND_ROOT = path.join(root, 'spend');
const WEB = { service: 'website', step: 'website-build' };
const ORDER = { orderId: 'o-1', sector: 'software', signed: [],
  barReturns: [{ seat: 'web-developer', why: 'nothing moves at all' }] };

test('planted: no order file, or no passed concept, stops paid media', () => {
  for (const p of ['fal', 'anthropic', 'google', 'elevenlabs']) {
    assert.throws(() => barHttp(WEB, p), /carries no order file/);
  }
  barHttp(WEB, 'runpod'); // a machine, not a model
  barHttp({ ...WEB, preBrief: true }, 'fal');
  withSectorBar(() => ORDER, () => assert.throws(
    () => barHttp(WEB, 'fal'), /before the concept has passed/));
  const gone = path.join(root, 'none', 'order.json');
  assert.throws(() => withOrderFile(gone, () => barHttp(WEB, 'fal')),
    /order file .*none.*cannot be read/);
});

test('a seat is told what was sent back to it, and only it', async () => {
  const seen = [];
  const call = (role) => withSectorBar(() => ORDER, () => withUsage({
    job: 'INT-door', root, role, ...WEB }, () => gatedCommand({
    provider: 'anthropic', model: 'claude-sonnet-5-6', estimateUsd: 0.1,
    query: 'build' }, async (k) => {
    seen.push(k.prefix);
    return { costUsd: 0.01, text: 'done' };
  })));
  await call('web-developer');
  await call('copywriter');
  assert.match(seen[0], /sent these back to you\n- nothing moves at all/);
  assert.doesNotMatch(seen[1], /sent these back/);
  withSectorBar(() => ORDER, () => assert.equal(returnsNote({
    role: 'web-developer', service: 'logo' }), ''));
});
