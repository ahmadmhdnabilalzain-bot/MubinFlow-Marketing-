import test from 'node:test';
import assert from 'node:assert/strict';
import { encodePng, decodePng } from './lib/texture/png.mjs';
import { stageBox, stageStats, verdict, SPINNER_PX }
  from './lib/stage-blank.mjs';
import { report } from './hx-blank.mjs';

// A picture of a size, one colour, with `paint(x, y)` -> [r,g,b] or
// null drawn over it.
function picture(w, h, base, paint = () => null, ch = 3) {
  const px = new Uint8Array(w * h * ch);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const c = paint(x, y) ?? base;
      px.set(ch === 4 ? [...c, 255] : c, (y * w + x) * ch);
    }
  }
  return decodePng(Buffer.from(encodePng(px, w, h, ch)));
}

const grade = (png) => verdict(stageStats(png));
const ring = (cx, cy, r) => (x, y) => {
  const d = Math.hypot(x - cx, y - cy);
  return d > r - 3 && d < r ? [230, 230, 230] : null;
};

test('a flat desktop stage is blank', () => {
  assert.equal(grade(picture(1100, 700, [8, 8, 8])), 'blank');
});

test('a small ring on a flat stage is a spinner', () => {
  assert.equal(grade(picture(1100, 700, [8, 8, 8], ring(590, 350, 10))),
    'spinner');
});

test('a drawn stage (a gradient) is drawn', () => {
  const g = picture(1100, 700, [8, 8, 8],
    (x, y) => [x % 256, y % 256, (x + y) % 256]);
  assert.equal(grade(g), 'drawn');
});

test('a big shape on a flat stage is drawn, not a spinner', () => {
  const big = picture(1100, 700, [8, 8, 8], (x, y) => (x > 450 && x < 700
    && y > 100 && y < 300 ? [200, 60, 20] : null));
  assert.equal(grade(big), 'drawn');
});

test('the colour tolerance holds: noise under it is still flat', () => {
  const noise = picture(1100, 700, [100, 100, 100],
    (x, y) => { const d = ((x * 7 + y * 3) % 7) - 3;
      return [100 + d, 100 + d, 100 + d]; });
  assert.equal(grade(noise), 'blank');
});

test('RGBA pictures and the 1280x800 and phone sizes are read', () => {
  assert.equal(grade(picture(1280, 800, [0, 0, 0], () => null, 4)),
    'blank');
  assert.equal(grade(picture(390, 844, [9, 9, 9], ring(195, 455, 9))),
    'spinner');
  assert.equal(grade(picture(780, 1688, [9, 9, 9])), 'blank');
});

test('only the stage counts: busy panels beside it do not', () => {
  const side = picture(1100, 700, [8, 8, 8], (x, y) => (x < 380
    || x > 790 ? [(x * y) % 256, 90, 40] : null));
  assert.equal(grade(side), 'blank');
});

test('a shape wider than the spinner limit is drawn, not a spinner', () => {
  const w = SPINNER_PX + 40;
  const wide = picture(1100, 700, [8, 8, 8], (x, y) => (x > 500
    && x < 500 + w && y > 300 && y < 340 ? [250, 250, 250] : null));
  assert.equal(grade(wide), 'drawn');
});

test('an unknown picture size has no stage', () => {
  assert.equal(stageBox(640, 400), null);
});

test('the report counts per part and lists each picture', () => {
  const rows = [
    { part: 'd', family: 'shaders', slug: 'a', kind: 'desktop',
      verdict: 'blank', near: 1 },
    { part: 'd', family: 'shaders', slug: 'b', kind: 'desktop',
      verdict: 'drawn', near: 0.2 },
    { part: 'd2', family: 'tools', slug: 'c', kind: 'phone',
      verdict: 'spinner', near: 0.99 },
  ];
  const md = report(rows);
  assert.match(md, /\| d \| desktop \| 2 \| 1 \| 0 \| 1 of 2 \|/);
  assert.match(md, /\| d2 \| phone \| 1 \| 0 \| 1 \| 1 of 1 \|/);
  assert.match(md, /- d shaders\/a desktop blank/);
  assert.doesNotMatch(md, /shaders\/b/);
});
