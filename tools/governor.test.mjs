// Rule 5ai in a running page: at most 60, and under 30 steps down.
import assert from 'node:assert/strict';
import { beforeEach, test } from 'node:test';
import * as gov from './lib/governor.mjs';

let queue = [];
globalThis.requestAnimationFrame = (f) => queue.push(f);
globalThis.cancelAnimationFrame = () => {};
beforeEach(() => { queue = []; gov.reset(); });

/** A screen refreshing every `ms`, one chain of frames on it. */
const run = (ms, ticks) => {
  let drawn = 0;
  const step = () => { drawn++; gov.nextFrame(step); };
  gov.nextFrame(step);
  for (let i = 1; i <= ticks; i++) {
    const due = queue; queue = [];
    for (const f of due) f(i * ms);
  }
  return drawn;
};

test('a 120 and a 144 hertz screen draw no more than 60', () => {
  assert.ok(run(1000 / 120, 120) <= 61);
  gov.reset(); queue = [];
  assert.ok(run(1000 / 144, 144) <= 61);
  assert.equal(gov.share(), 1);
});

test('planted: 20 frames a second steps down to a floor', () => {
  const told = [];
  gov.onStep((s) => told.push(s));
  run(50, 47);
  assert.equal(gov.share(), 0.75);
  run(50, 600);
  assert.equal(gov.share(), 0.25);
  assert.equal(told.at(-1), 0.25);
});

test('30 and 60 hold at full size', () => {
  run(1000 / 30, 300);
  assert.equal(gov.share(), 1);
  gov.reset(); queue = [];
  assert.ok(run(1000 / 60, 300) >= 299);
  assert.equal(gov.share(), 1);
});

test('a publish context hands the post\'s class to the file check',
  async () => {
    const seen = [];
    const ctx = { o: { check: async (i) => { seen.push(i); } } };
    const { classed } = await import('./lib/frame-rate.mjs');
    await classed(ctx, 'cinematic').o.check({ kind: 'video' });
    await classed(ctx, undefined).o.check({ kind: 'video' });
    assert.deepEqual(seen.map((i) => i.rateClass),
      ['cinematic', undefined]);
    assert.equal(classed({ o: {} }, 'film').o.check, undefined);
  });
