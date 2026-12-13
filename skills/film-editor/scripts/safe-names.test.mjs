import test from 'node:test';
import assert from 'node:assert/strict';
import { check, repair } from './safe-names.mjs';

test('space, colon and capitals are repaired', () => {
  assert.equal(repair('Mall Loop: V1.MP4'), 'mall_loop_v1.mp4');
});

test('a clash after repair is flagged', () => {
  const rows = check(['A b.mp4', 'a_b.mp4']);
  assert.ok(rows.every((r) => r.why.some((w) => /same name/.test(w))));
});
