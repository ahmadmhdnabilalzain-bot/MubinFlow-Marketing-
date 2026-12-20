// Logo gate: small sizes (LEDGER 4ta; owner items 99, 106, 121, 144).
// The mark rendered at 16, 32 and 12 px is compared with its own large
// render, shrunk to the same size and enlarged back: a structural
// similarity (SSIM) below the floor means the details smudge.
import { inkMask, area, lumaOnWhite, render, renderH, resample, ssim }
  from './logo-ban-raster.mjs';

const fault = (ban, code, msg) => `ban-${ban} ${code}: ${msg}`;
export const SIZES = [
  { px: 16, ban: 106, name: 'favicon' },
  { px: 32, ban: 106, name: 'mobile navbar' },
  { px: 12, ban: 144, name: '12 px tall' },
];
/** The floors, set on the library in docs/verification/w-n3. */
export const FLOOR = { 16: 0.6, 32: 0.72, 12: 0.58 };
const BIG = 256;

/** SSIM of the mark at `px` tall against its own large render. */
export async function ownSimilarity(svg, px) {
  const big = await renderH(svg, BIG, '#ffffff');
  const small = await render(svg, Math.max(1, Math.round(big.w * px
    / BIG)), px, '#ffffff');
  const up = resample(lumaOnWhite(small), small.w, small.h, big.w, big.h);
  return ssim(up, lumaOnWhite(big), big.w, big.h);
}

/** Items 106, 99, 121, 144: the mark stays distinct at each size. */
export async function sizeFaults(svg, floor = FLOOR) {
  const out = [];
  for (const s of SIZES) {
    const v = await ownSimilarity(svg, s.px);
    if (v < floor[s.px]) out.push(fault(s.ban, 'smudges', `at ${s.px} px `
      + `(${s.name}) the mark keeps ${v.toFixed(2)} of its structure, `
      + `floor ${floor[s.px]}`));
    const tiny = inkMask(await renderH(svg, s.px));
    if (area(tiny) < s.px * 0.5) out.push(fault(121, 'vanishes', `at ${
      s.px} px almost no ink is left`));
  }
  return out;
}
