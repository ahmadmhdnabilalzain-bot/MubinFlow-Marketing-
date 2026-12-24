// No money figure stops work on an order (LEDGER 4ys): the spend is
// recorded. An internal job past its figure is flagged, never stopped.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import {
  capRefusal, writeCap, writeOrderId, spendNote,
} from './lib/usage.mjs';

const world = () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'order-spend-'));
  writeCap(dir, 0.01);
  return { job: 'INT-spend', step: 's', role: 'r', dir };
};

test('a cap left on an order job does not stop it', () => {
  const ctx = world();
  writeOrderId(ctx.dir, 'order-1');
  assert.equal(capRefusal(ctx, 'fal', 5), null);
});

test('4ys: an internal job past its figure is flagged, not refused', () => {
  const ctx = world();
  assert.equal(capRefusal(ctx, 'fal', 5), null);
  assert.match(spendNote(ctx, 'fal', 5), /figure is USD/);
  fs.rmSync(path.join(ctx.dir, 'order-file'), { recursive: true });
  assert.equal(capRefusal(ctx, 'fal', 1), null);
});
