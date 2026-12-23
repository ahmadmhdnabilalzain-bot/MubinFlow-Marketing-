// No money figure stops work on an order (LEDGER 4ys): the spend is
// recorded. An internal job with no order keeps its ceiling.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { capRefusal, writeCap, writeOrderId } from './lib/usage.mjs';

const world = () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'order-spend-'));
  writeCap(dir, 0.01);
  return { job: 'INT-spend', step: 's', role: 'r', dir };
};

test('a cap left on an order job does not stop it', () => {
  const ctx = world();
  assert.match(capRefusal(ctx, 'fal', 5), /cap is USD/);
  assert.equal(capRefusal({ ...ctx, order: 'order-1' }, 'fal', 5), null);
  writeOrderId(ctx.dir, 'order-1');
  assert.equal(capRefusal(ctx, 'fal', 5), null);
});

test('an order with no cap file is not refused for that', () => {
  const ctx = world();
  fs.rmSync(path.join(ctx.dir, 'order-file'), { recursive: true });
  assert.match(capRefusal(ctx, 'fal', 1), /holds no cap/);
  assert.equal(capRefusal({ ...ctx, order: 'order-1' }, 'fal', 1), null);
});
