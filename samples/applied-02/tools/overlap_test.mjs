// No background shape may cross the stamp ring's box in S3.
// Usage: node --experimental-strip-types tools/overlap_test.mjs [old]
import { BACKGROUND_S3, RING_BOX } from '../src/geometry.ts';

const OLD = [
  [40, 1080, 90, 216],
  [150, 1010, 70, 286],
  [240, 1120, 110, 176],
  [380, 960, 60, 336],
  [460, 1060, 100, 236],
  [590, 990, 80, 306],
  [690, 1100, 120, 196],
  [830, 930, 56, 366],
  [900, 1040, 100, 256],
  [648, 900, 6, 90],
];
const shapes = process.argv[2] === 'old' ? OLD : BACKGROUND_S3;
const { cx, cy, r, stroke } = RING_BOX;
const box = [
  cx - r - stroke / 2,
  cy - r - stroke / 2,
  cx + r + stroke / 2,
  cy + r + stroke / 2,
];
const hits = shapes.filter(
  ([x, y, w, h]) =>
    x < box[2] && x + w > box[0] && y < box[3] && y + h > box[1],
);
const out = {
  ring_box: box,
  shapes: shapes.length,
  overlapping: hits.length,
  verdict: hits.length ? 'fail' : 'pass',
};
console.log(JSON.stringify(out));
process.exit(hits.length ? 1 : 0);
