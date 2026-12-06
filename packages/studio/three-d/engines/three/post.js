// Tone mapping and output encoding, done on the CPU so the result is
// the same on any machine. Khronos PBR Neutral, then sRGB.
const START = 0.8 - 0.04, DESAT = 0.15;

function neutral(c) {
  const x = Math.min(c[0], c[1], c[2]);
  const off = x < 0.08 ? x - 6.25 * x * x : 0.04;
  const r = c[0] - off, g = c[1] - off, b = c[2] - off;
  const peak = Math.max(r, g, b);
  if (peak < START) return [r, g, b];
  const d = 1 - START;
  const np = 1 - (d * d) / (peak + d - START);
  const k = np / peak;
  const m = 1 - 1 / (DESAT * (peak - np) + 1);
  return [r * k * (1 - m) + np * m, g * k * (1 - m) + np * m,
    b * k * (1 - m) + np * m];
}

const srgb = (v) => v <= 0.0031308 ? 12.92 * v
  : 1.055 * Math.pow(v, 1 / 2.4) - 0.055;

/** Seeded triangular dither, so banding is broken the same way twice. */
function noise(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** acc: Float32 RGBA, bottom row first, premultiplied. Returns ImageData. */
export function finish(acc, w, h, exposure, seed, transparent) {
  const img = new ImageData(w, h);
  const rnd = noise(seed);
  const gain = Math.pow(2, exposure);
  for (let y = 0; y < h; y++) {
    const src = (h - 1 - y) * w * 4, dst = y * w * 4;
    for (let x = 0; x < w; x++) {
      const i = src + x * 4;
      const a = transparent ? Math.min(1, acc[i + 3]) : 1;
      const k = transparent && a > 0 ? gain / a : gain;
      const c = neutral([acc[i] * k, acc[i + 1] * k, acc[i + 2] * k]);
      for (let j = 0; j < 3; j++) {
        const v = srgb(Math.min(1, Math.max(0, c[j]))) * 255;
        img.data[dst + x * 4 + j] = Math.round(v + rnd() - rnd());
      }
      img.data[dst + x * 4 + 3] = Math.round(a * 255);
    }
  }
  return img;
}
