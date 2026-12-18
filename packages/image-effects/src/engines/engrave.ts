// The line editor: the picture drawn as engraved lines whose weight
// follows tone; straight, wavy or following the contours; printed in
// one ink or carved out of it. Serves engraving, linocut, wave-lines.
import { mapPixels, mixRgb } from '../fx';
import { blurPlane, clamp, hash2, lumaMap, noise2 } from '../raster';
import type { MarketingEngine } from './types';

export const engraveEngine: MarketingEngine = (src, p) => {
  const w = src.width, h = src.height;
  const lum = blurPlane(lumaMap(src), w, h, 2);
  const spacing = p.num('lineSpacing', 9);
  const ang = p.num('lineAngle', -35) * Math.PI / 180;
  const lo = p.num('minimumWeight', 0.04), hi = p.num('maximumWeight', 0.7);
  const jit = p.num('strokeJitter', 0.3), seed = p.num('jitterSeed', 37);
  const style = p.str('lineStyle');
  const amp = p.num('waveAmplitude', style === 'Wave' ? 20 : 0);
  const fre = p.num('waveFrequency', 2);
  const contrast = 1 + p.contrast();
  const ink = p.col('ink'), paper = p.col('paper');
  const carve = p.str('carveMode') === 'Carve';
  const two = p.str('edgeMode') === 'Two-ink';
  const out = mapPixels(src, (x, y) => {
    const [tx, ty] = [Math.cos(ang), Math.sin(ang)];
    const along = x * tx + y * ty, across = -x * ty + y * tx;
    const l = clamp(((lum[y * w + x] ?? 0) - 0.5) * contrast + 0.5);
    let shift = 0;
    if (style === 'Wave') shift = Math.sin(along / 60 * fre) * amp;
    else if (style === 'Contour-following') shift = (l - 0.5) * spacing * 3;
    else if (style === 'Circular') {
      shift = Math.hypot(x - w / 2, y - h / 2) - across;
    }
    const line = Math.floor((across + shift) / spacing);
    const d = Math.abs(((across + shift) / spacing) - line - 0.5);
    const wob = 1 + (noise2(along / 30, line * 3.1, seed) - 0.5) * jit;
    const dark = carve ? l : 1 - l;
    const weight = (lo + (hi - lo) * dark) * wob;
    const edge = two ? 0.002 : 0.12;
    const k = clamp((weight / 2 - d) / edge + 0.5);
    void hash2;
    return mixRgb(paper, ink, k);
  });
  return { raster: out };
};
