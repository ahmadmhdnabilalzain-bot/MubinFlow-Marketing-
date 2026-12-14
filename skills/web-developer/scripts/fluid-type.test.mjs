import test from 'node:test';
import assert from 'node:assert/strict';
import { fluid, check } from './fluid-type.mjs';

test('24 to 48 px between 320 and 1440 matches the measured sizes', () => {
  const r = fluid(24, 48, 320, 1440);
  assert.equal(r.css, 'clamp(1.5rem, 1.071rem + 2.143vw, 3rem)');
  assert.equal(check(24, 48, 320, 1440).ok, true);
});

test('edge: a ratio above 2.5 or a flat range is refused', () => {
  const r = check(16, 48, 320, 1440);
  assert.equal(r.ok, false);
  assert.match(r.fails[0], /2\.5/);
  assert.throws(() => fluid(16, 20, 800, 800), /below/);
  assert.equal(check(16, 16, 320, 1440).ok, true);
});
