// A paid call deep inside an order keeps the order's folder, service and
// order id; a call for another job keeps none of them.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { capRefusal, setCap, usageContext, withUsage } from
  './lib/usage.mjs';

const outer = { job: 'INT-a', root: '/jobs', service: 'social-content',
  order: 'order-a', step: 'outer', role: 'copywriter' };

test('the same job inherits its folder, service and order', () => {
  const got = withUsage(outer, () => withUsage({ job: 'INT-a',
    step: 'social-picture', role: 'generation-specialist', root: undefined },
  usageContext));
  assert.equal(got.root, '/jobs');
  assert.equal(got.service, 'social-content');
  assert.equal(got.order, 'order-a');
  assert.equal(got.role, 'generation-specialist');
});

test('a step and a role are never inherited', () => {
  const got = withUsage(outer, () => withUsage({ job: 'INT-a' },
    usageContext));
  assert.equal(got.step, undefined);
  assert.equal(got.role, undefined);
});

test('another job inherits nothing', () => {
  const got = withUsage(outer, () => withUsage({ job: 'INT-b', step: 's' },
    usageContext));
  assert.equal(got.root, process.env.MF_JOBS_ROOT);
  assert.notEqual(got.order, 'order-a');
});

test('no money limit: the leftover cap goes, the film is not refused',
  async () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'cap-'));
    const spend = { cap: 'none', until: 'order-finished', by: 'owner',
      said: 'dont put limits on cost' };
    const ctx = { job: 'INT-a', step: 's', role: 'r', dir };
    setCap(dir, 0.01);
    assert.match(capRefusal({ ...ctx, spend }, 'fal', 5), /cap is USD/);
    setCap(dir, null);
    assert.equal(capRefusal({ ...ctx, spend }, 'fal', 5), null);
    // with no rule of the owner's a missing cap still refuses
    assert.match(capRefusal(ctx, 'fal', 5), /holds no cap/);
  });

// the intake names a list of services, before any brief stands
const intake = { job: 'INT-intake-demo', preBrief: true, step: 'outer',
  services: ['website', 'paid-social'] };
const within = (ctx) => withUsage(intake,
  () => withUsage(ctx, () => usageContext()));

test('the same job keeps its services and that no brief stands', () => {
  for (const ctx of [{ step: 'talk-points' },
    { job: intake.job, step: 'talk-points' }]) {
    const got = within(ctx);
    assert.deepEqual(got.services, intake.services);
    assert.equal(got.preBrief, true);
  }
});

test('a named service is not overruled by the outer list', () => {
  const got = within({ step: 's', service: 'website' });
  assert.equal(got.service, 'website');
  assert.equal(got.services, undefined);
});

test('another job keeps neither the list nor the mark', () => {
  const got = within({ job: 'INT-b', step: 's' });
  assert.equal(got.services, undefined);
  assert.equal(got.preBrief, undefined);
});

test('the packs a seat opens never take the place of the service', () => {
  const packs = ['always', 'website'];
  const order = { ...outer, service: 'website' };
  const seat = { job: 'INT-a', step: 's', services: packs };
  const at = withUsage(order, () => withUsage(seat, usageContext));
  assert.equal(at.service, 'website');
  assert.deepEqual(at.services, packs);
  const deeper = withUsage(order, () => withUsage(seat, () =>
    withUsage({ job: 'INT-a', step: 't' }, usageContext)));
  assert.equal(deeper.service, 'website');
  assert.equal(deeper.services, undefined);
});
