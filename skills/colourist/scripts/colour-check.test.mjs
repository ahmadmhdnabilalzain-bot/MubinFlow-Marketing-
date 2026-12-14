import test from 'node:test';
import assert from 'node:assert/strict';
import { checkTags, contrast, parseColour } from './colour-check.mjs';

const sdr = { pix_fmt: 'yuv420p', color_range: 'tv',
  color_space: 'bt709', color_transfer: 'bt709',
  color_primaries: 'bt709' };

test('a fully tagged SDR HD stream passes', () => {
  const r = checkTags({ streams: [sdr] });
  assert.equal(r.ok, true);
  assert.deepEqual(r.issues, []);
});

test('edge: untagged, HDR on 8-bit and full range are all flagged', () => {
  const untagged = checkTags({ pix_fmt: 'yuv420p', color_range: 'unknown',
    color_space: 'unknown', color_transfer: 'unknown',
    color_primaries: 'unknown' });
  assert.equal(untagged.ok, false);
  assert.equal(untagged.issues.length, 4);
  const hdr8 = checkTags({ ...sdr, color_transfer: 'smpte2084',
    color_primaries: 'bt2020', color_space: 'bt2020nc' });
  assert.ok(hdr8.issues.some((x) => x.includes('need 10-bit')));
  const full = checkTags({ ...sdr, pix_fmt: 'yuvj420p',
    color_range: 'pc' });
  assert.ok(full.issues.some((x) => x.includes('full range')));
});

test('a 10-bit PQ set is ok and a mixed set is not', () => {
  const pq = { pix_fmt: 'yuv420p10le', color_range: 'tv',
    color_space: 'bt2020nc', color_transfer: 'smpte2084',
    color_primaries: 'bt2020' };
  assert.equal(checkTags(pq).ok, true);
  const mixed = checkTags({ ...pq, color_primaries: 'bt709' });
  assert.equal(mixed.ok, false);
});

test('white on black is 21:1; black on white the same', () => {
  const r = contrast(parseColour('#ffffff'), parseColour('#000000'));
  assert.equal(r.ratio, 21);
  assert.equal(r.ok, true);
});

test('edge: 4.5:1 boundary, #767676 passes and #777777 fails', () => {
  const white = parseColour('255,255,255');
  assert.equal(contrast(parseColour('#767676'), white).ok, true);
  assert.equal(contrast(parseColour('#777777'), white).ok, false);
  assert.equal(contrast(parseColour('#777777'), white, true).ok, true);
});

test('gold with white text fails the pack example', () => {
  const r = contrast(parseColour('#ffffff'), parseColour('212,175,55'));
  assert.equal(r.ratio, 2.1);
  assert.equal(r.ok, false);
});
