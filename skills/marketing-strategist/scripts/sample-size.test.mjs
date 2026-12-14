import assert from 'node:assert/strict';
import test from 'node:test';
import { sampleSize, marginOfError } from './sample-size.mjs';

test('plus or minus 5 points at 95 percent needs 385', () => {
  assert.equal(sampleSize({ margin: 0.05 }), 385);
  assert.equal(sampleSize({ margin: 0.05, population: 500 }), 218);
  assert.ok(Math.abs(marginOfError({ n: 400 }) - 0.049) < 0.001);
});

test('edge: a small population is capped at a census', () => {
  assert.equal(sampleSize({ margin: 0.02, population: 40 }), 40);
  assert.equal(marginOfError({ n: 40, population: 40 }), 0);
  assert.throws(() => sampleSize({ margin: 0 }));
  assert.throws(() => sampleSize({ margin: 0.05, confidence: 0.5 }));
});
