// Colour for the texture pack: OKLCH to linear sRGB, and the fixed
// MubinFlow palette (org/own-site tokens, LEDGER 4if) as linear triples.
// Maps are built in linear light and encoded to sRGB on the way out.

const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);

// OKLCH to linear sRGB, clipped to the gamut.
export function oklch(L, C, H) {
  const h = (H * Math.PI) / 180;
  const a = C * Math.cos(h);
  const b = C * Math.sin(h);
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return [
    clamp01(4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s),
    clamp01(-1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s),
    clamp01(-0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s),
  ];
}

export function toSrgb8(v) {
  const c = clamp01(v);
  const e = c <= 0.0031308 ? c * 12.92 : 1.055 * c ** (1 / 2.4) - 0.055;
  return Math.round(e * 255);
}

// The fixed palette, as in org/own-site/tokens.css.
export const PALETTE = {
  ink: oklch(0.194, 0.016, 256.8),
  ink2: oklch(0.286, 0.023, 256.4),
  paper: oklch(0.972, 0.003, 247.9),
  text2: oklch(0.414, 0.025, 257.5),
  text3: oklch(0.5, 0.024, 257.5),
  onInk2: oklch(0.776, 0.021, 257.5),
  mark: oklch(0.854, 0.15, 88.7),
};

export function mix3(a, b, t) {
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t,
    a[2] + (b[2] - a[2]) * t];
}
export const scale3 = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
