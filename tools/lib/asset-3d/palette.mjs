// The fixed MubinFlow palette (site-v2/src/css/tokens.css, LEDGER 4if),
// converted from OKLCH to sRGB hex so models and renders carry it.

function toLinear(l, c, h) {
  const a = c * Math.cos((h * Math.PI) / 180);
  const b = c * Math.sin((h * Math.PI) / 180);
  const l_ = (l + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m_ = (l - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s_ = (l - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return [
    4.0767416621 * l_ - 3.3077115913 * m_ + 0.2309699292 * s_,
    -1.2684380046 * l_ + 2.6097574011 * m_ - 0.3413193965 * s_,
    -0.0041960863 * l_ - 0.7034186147 * m_ + 1.707614701 * s_,
  ];
}

const enc = (v) => {
  const x = Math.min(1, Math.max(0, v));
  return x <= 0.0031308 ? 12.92 * x : 1.055 * x ** (1 / 2.4) - 0.055;
};

export function oklchHex(l, c, h) {
  const rgb = toLinear(l, c, h).map((v) => Math.round(enc(v) * 255));
  return '#' + rgb.map((v) => v.toString(16).padStart(2, '0')).join('');
}

export const MARKETING_PALETTE = Object.freeze({
  ink: oklchHex(0.194, 0.016, 256.8),
  ink2: oklchHex(0.286, 0.023, 256.4),
  paper: oklchHex(0.972, 0.003, 247.9),
  text2: oklchHex(0.414, 0.025, 257.5),
  text3: oklchHex(0.5, 0.024, 257.5),
  onInk2: oklchHex(0.776, 0.021, 257.5),
  mark: oklchHex(0.854, 0.15, 88.7),
});

// Warm natural tones for food, wood and sand: derived, not brand roles.
export const MARKETING_NATURALS = Object.freeze({
  sand: oklchHex(0.82, 0.06, 80),
  dune: oklchHex(0.7, 0.1, 62),
  wood: oklchHex(0.5, 0.07, 55),
  leaf: oklchHex(0.55, 0.1, 150),
  sea: oklchHex(0.62, 0.09, 215),
  coral: oklchHex(0.66, 0.14, 35),
  cream: oklchHex(0.93, 0.03, 85),
});

export const MARKETING_BASE_COLOURS = Object.freeze(
  Object.values({ ...MARKETING_PALETTE, ...MARKETING_NATURALS }),
);
