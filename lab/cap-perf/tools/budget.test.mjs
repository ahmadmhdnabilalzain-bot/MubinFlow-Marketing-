// Unit test of the pixel-ratio controller with synthetic frame times.
// node --test tools/budget.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { createBudget } from '../src/lib/budget.js';

const rig = (dpr) => {
  const stage = { dpr, setDpr(v) { stage.dpr = v; } };
  return { stage, b: createBudget(stage, {}) };
};
const feed = (b, ms, n) => { for (let i = 0; i < n; i += 1) b.tick(ms); };

test('steps down on slow frames and stops at the floor', () => {
  const { stage, b } = rig(2);
  feed(b, 40, 400);
  assert.ok(stage.dpr < 0.76 && stage.dpr >= 0.75);
});
test('steps up slowly when calm, never above the start', () => {
  const { stage, b } = rig(2);
  feed(b, 40, 60);
  const low = stage.dpr;
  feed(b, 16.6, 3000);
  assert.ok(stage.dpr > low && stage.dpr <= 2);
});
test('ignores a hidden-tab gap', () => {
  const { stage, b } = rig(2);
  feed(b, 5000, 100);
  assert.equal(stage.dpr, 2);
});
test('locks after repeated flapping', () => {
  const { b } = rig(2);
  for (let i = 0; i < 6; i += 1) { feed(b, 40, 40); feed(b, 16.6, 400); }
  assert.equal(b.locked, true);
});
