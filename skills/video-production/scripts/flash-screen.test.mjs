import { test } from 'node:test';
import assert from 'node:assert/strict';
import { screen, luminance } from './flash-screen.mjs';

const strobe = Array.from({ length: 75 }, (_, i) =>
  (Math.floor(i / 2.5) % 2 ? 235 : 16));
const fade = Array.from({ length: 75 }, (_, i) =>
  16 + 219 * (0.5 + 0.5 * Math.sin((2 * Math.PI * i) / 50)));

test('a ten-per-second strobe is flagged', () => {
  const r = screen(strobe, 25);
  assert.equal(r.verdict, 'FLAG');
  assert.ok(r.worst > 3);
});

test('a slow sine fade is not flagged', () => {
  assert.equal(screen(fade, 25).verdict, 'pass');
});

test('edge: a bright-only change (darker frame above 0.80) is ignored', () => {
  const bright = Array.from({ length: 50 }, (_, i) => (i % 2 ? 235 : 225));
  assert.equal(luminance(235) > 0.8, true);
  assert.equal(screen(bright, 25).changes, 0);
});
