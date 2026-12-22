// A paid call deep inside an order keeps the order's folder, service and
// order id; a call for another job keeps none of them.
import test from 'node:test';
import assert from 'node:assert/strict';
import { usageContext, withUsage } from './lib/usage.mjs';

const outer = { job: 'INT-a', root: '/jobs', service: 'social-content',
  order: 'order-a', step: 'outer', role: 'copywriter' };

test('the same job inherits its folder, service and order', () => {
  const got = withUsage(outer, () => withUsage({ job: 'INT-a',
    step: 'social-picture', role: 'media-generation', root: undefined },
  usageContext));
  assert.equal(got.root, '/jobs');
  assert.equal(got.service, 'social-content');
  assert.equal(got.order, 'order-a');
  assert.equal(got.role, 'media-generation');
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
