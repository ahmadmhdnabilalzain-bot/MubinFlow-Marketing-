// The crop path of a reframe, planned from boxes alone (no film).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cropSize, fillGaps, planRatio, planAll, smooth, MARGIN }
  from './lib/reframe-path.mjs';

const walk = (n, w = 240, h = 320) => Array.from({ length: n }, (_, i) =>
  [100 + 8 * i, 300 + 60 * Math.sin(i / 10), w, h]);

test('the biggest crop of each ratio inside a 1920 x 1080 frame', () => {
  assert.deepEqual(cropSize(1920, 1080, '9:16'), { w: 606, h: 1080 });
  assert.deepEqual(cropSize(1920, 1080, '4:5'), { w: 864, h: 1080 });
  assert.deepEqual(cropSize(1920, 1080, '1:1'), { w: 1080, h: 1080 });
  assert.deepEqual(cropSize(1080, 1920, '1:1'), { w: 1080, h: 1080 });
});
test('the crop keeps the subject and its margin on every frame', () => {
  const boxes = walk(150);
  const p = planRatio({ boxes, fps: 30, W: 1920, H: 1080, ratio: '9:16' });
  assert.equal(p.ok, true);
  const mx = p.crop.w * MARGIN;
  p.path.forEach((c, i) => {
    assert.ok(boxes[i][0] - c.x >= mx - 1 && c.x + p.crop.w - boxes[i][0]
      - boxes[i][2] >= mx - 1, `frame ${i}`);
  });
  assert.ok(p.measures.maxStepPx < 14, 'the path is smooth');
});
test('the path is smoother than the subject it follows', () => {
  const jitter = walk(120).map((b, i) => [b[0] + (i % 2 ? 25 : -25), ...b
    .slice(1)]);
  const p = planRatio({ boxes: jitter, fps: 30, W: 1920, H: 1080,
    ratio: '1:1' });
  const raw = Math.max(...jitter.slice(1).map((b, i) => Math.abs(b[0]
    - jitter[i][0])));
  assert.ok(p.measures.maxStepPx < raw / 2, `${p.measures.maxStepPx}`);
  assert.deepEqual(smooth([0, 0, 9, 0, 0], 3).map(Math.round),
    [0, 3, 3, 3, 0]);
});
test('a subject wider than a crop refuses that ratio in words', () => {
  const p = planRatio({ boxes: walk(30, 700, 300), fps: 30, W: 1920,
    H: 1080, ratio: '9:16' });
  assert.equal(p.ok, false);
  assert.match(p.reasons[0], /700 by 300 pixels.*9:16 crop of 606/);
});
test('refused as a whole only when no ratio can hold the subject', () => {
  const ratios = ['9:16', '4:5', '1:1'];
  const some = planAll({ boxes: walk(30, 700, 300), fps: 30, W: 1920,
    H: 1080, ratios });
  assert.deepEqual([some.ok, some.plans.map((x) => x.ratio),
    some.refused.map((x) => x.ratio)], [true, ['4:5', '1:1'], ['9:16']]);
  const none = planAll({ boxes: walk(30, 1300, 300), fps: 30, W: 1920,
    H: 1080, ratios });
  assert.equal(none.ok, false);
  assert.match(none.reasons[0], /leaves every safe crop/);
});
test('short gaps are bridged, long ones and a lost subject refused', () => {
  const a = [0, 0, 9, 9], b = [10, 0, 9, 9];
  const pad = Array(40).fill(a);
  const ok = fillGaps([...pad, null, null, b, ...pad], 30, 100, 100);
  assert.deepEqual(ok.why, []);
  assert.deepEqual(ok.boxes[41].map(Math.round), [7, 0, 9, 9]);
  const long = fillGaps([...Array(80).fill(a), ...Array(15).fill(null),
    ...Array(80).fill(b)], 30, 100, 100);
  assert.match(long.why.join(), /lost for 0\.5 seconds/);
  assert.match(fillGaps([null, null], 30, 100, 100).why[0], /never found/);
});
