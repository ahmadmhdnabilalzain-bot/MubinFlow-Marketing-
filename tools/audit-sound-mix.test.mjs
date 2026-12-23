// A layer mixed in late keeps all of its samples.
import test from 'node:test';
import assert from 'node:assert/strict';
import { add, buf, SR } from './lib/sound/dsp.mjs';

test('a layer added after a delay is heard to its end', () => {
  const out = add(buf(0.1), buf(0.3).fill(1), 0.2);
  assert.equal(out.length, Math.round(0.2 * SR) + Math.round(0.3 * SR));
  assert.equal(out[out.length - 1], 1);
});

test('a shorter late layer leaves the base length', () => {
  assert.equal(add(buf(0.5), buf(0.1), 0.1).length, buf(0.5).length);
});
