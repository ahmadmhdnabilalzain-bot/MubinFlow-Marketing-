// The picture model never writes an app screen: the real file is laid
// onto the panel by code, and a region that does not match its source
// file fails.
import test from 'node:test';
import assert from 'node:assert/strict';
import { layScreens, screenMatches, sharp } from './lib/screen-lay.mjs';

const W = 400; const H = 300;
/** A picture of hard-edged bars, like lines of text. */
const bars = (w, h, seed) => {
  const data = Buffer.alloc(w * h * 3, 245);
  for (let y = 0; y < h; y += 1) {
    for (let x = 0; x < w; x += 1) {
      const ink = (y % 20 < 8) && (((x * 7 + Math.floor(y / 20) * seed)
        % 53) < 24);
      if (ink) data.fill(30, (y * w + x) * 3, (y * w + x) * 3 + 3);
    }
  }
  return sharp(data, { raw: { width: w, height: h, channels: 3 } })
    .png().toBuffer();
};
const grey = () => sharp({ create: { width: W, height: H, channels: 3,
  background: '#b0b0b0' } }).png().toBuffer();
const quad = [[60, 40], [330, 60], [320, 240], [70, 220]];

test('the laid screen matches its file; another file does not',
  async () => {
    const src = await bars(640, 400, 11);
    const out = await layScreens(await grey(), [{ source: src, quad }]);
    const ok = await screenMatches(out, { source: src, quad });
    assert.equal(ok.matches, true, JSON.stringify(ok));
    const other = await screenMatches(out, { source: await bars(640, 400,
      23), quad });
    assert.equal(other.matches, false, JSON.stringify(other));
  });

test('a redrawn, softened screen fails', async () => {
  const src = await bars(640, 400, 11);
  const out = await layScreens(await grey(), [{ source: src, quad }]);
  const soft = await sharp(out).blur(3).png().toBuffer();
  assert.equal((await screenMatches(soft, { source: src, quad })).matches,
    false);
});

test('what stands in front of a screen is left as it was', async () => {
  const hide = [[[250, 150], [380, 150], [380, 280], [250, 280]]];
  const src = await bars(640, 400, 11);
  const panel = { source: src, quad, hide };
  const out = await layScreens(await grey(), [panel]);
  const { data, info } = await sharp(out).raw().toBuffer(
    { resolveWithObject: true });
  assert.equal(data[(200 * info.width + 290) * info.channels], 0xb0);
  assert.equal((await screenMatches(out, panel)).matches, true);
});

test("the old picture's content does not show through as light",
  async () => {
    const block = await sharp({ create: { width: 140, height: 90,
      channels: 3, background: '#111111' } }).png().toBuffer();
    const base = await sharp(await grey()).composite([{ input: block,
      left: 130, top: 95 }]).png().toBuffer();
    const src = await sharp({ create: { width: 640, height: 400,
      channels: 3, background: '#f0f0f0' } }).png().toBuffer();
    const out = await layScreens(base, [{ source: src, quad }]);
    const { data, info } = await sharp(out).raw().toBuffer(
      { resolveWithObject: true });
    const at = (x, y) => data[(y * info.width + x) * info.channels];
    assert.ok(Math.abs(at(200, 140) - at(110, 80)) < 8,
      `${at(200, 140)} against ${at(110, 80)}`);
  });
