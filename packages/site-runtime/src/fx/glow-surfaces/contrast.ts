// WCAG contrast of text over a surface that a glow is lightening or
// tinting. The glow alpha is capped so body text always holds.
export type Rgb = readonly [number, number, number];

const lin = (c: number): number => {
  const s = c / 255;
  return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
};
export const luminance = (c: Rgb): number =>
  0.2126 * lin(c[0]) + 0.7152 * lin(c[1]) + 0.0722 * lin(c[2]);

export function contrast(a: Rgb, b: Rgb): number {
  const la = luminance(a), lb = luminance(b);
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
}

// `glow` laid over `base` at `alpha`.
export const blend = (base: Rgb, glow: Rgb, alpha: number): Rgb => [
  base[0] + (glow[0] - base[0]) * alpha,
  base[1] + (glow[1] - base[1]) * alpha,
  base[2] + (glow[2] - base[2]) * alpha,
];

// The strongest alpha at or below `want` that keeps `min` contrast
// between the text and the glowing surface (found by bisection; the
// peak of the glow is where the contrast is lowest).
export function safeAlpha(text: Rgb, base: Rgb, glow: Rgb, want: number,
  min = 4.5): number {
  const ok = (a: number) => contrast(text, blend(base, glow, a)) >= min;
  if (!ok(0)) return 0;
  if (ok(want)) return want;
  let lo = 0, hi = want;
  for (let i = 0; i < 24; i++) {
    const mid = (lo + hi) / 2;
    if (ok(mid)) lo = mid; else hi = mid;
  }
  return Math.round(lo * 1000) / 1000;
}
