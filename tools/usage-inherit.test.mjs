// A paid call deep inside an order keeps the order's folder, service and
// order id; a call for another job keeps none of them.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {
  capRefusal, setCap, usageContext, withUsage, spendNote,
} from './lib/usage.mjs';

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

test('no money limit: the leftover cap goes, the film is not refused',
  async () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'cap-'));
    const spend = { cap: 'none', until: 'order-finished', by: 'owner',
      said: 'dont put limits on cost' };
    const ctx = { job: 'INT-a', step: 's', role: 'r', dir };
    setCap(dir, 0.01);
    assert.match(spendNote({ ...ctx, spend }, 'fal', 5), /figure is USD/);
    setCap(dir, null);
    assert.equal(spendNote({ ...ctx, spend }, 'fal', 5), null);
    // 4ys: with no figure at all the call is neither refused nor flagged
    assert.equal(capRefusal(ctx, 'fal', 5), null);
    assert.equal(spendNote(ctx, 'fal', 5), null);
  });
