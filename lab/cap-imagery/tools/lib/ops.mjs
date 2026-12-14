// Pixel treatments on raw RGB buffers. All pure, all seeded.
import { rng, hex } from './rng.mjs';

const lum = (r, g, b) => (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;

// Map luminance to a two-colour ramp (shadow -> light), with a gamma.
export function duotone(px, shadow, light, gamma = 1) {
  const [s, l] = [hex(shadow), hex(light)];
  for (let i = 0; i < px.length; i += 3) {
    const t = Math.pow(lum(px[i], px[i + 1], px[i + 2]), gamma);
    for (let c = 0; c < 3; c++) px[i + c] = s[c] + (l[c] - s[c]) * t;
  }
  return px;
}

// Rotated-grid halftone: dot radius follows darkness. Writes ink on paper.
export function halftone(px, w, h, o) {
  const { cell = 7, angle = 0.45, ink, paper } = o;
  const [k, p] = [hex(ink), hex(paper)];
  const [ca, sa] = [Math.cos(angle), Math.sin(angle)];
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const u = (x * ca + y * sa) / cell, v = (-x * sa + y * ca) / cell;
      const d = Math.hypot(u - Math.round(u), v - Math.round(v));
      const i = (y * w + x) * 3;
      const dark = 1 - lum(px[i], px[i + 1], px[i + 2]);
      const on = d < Math.sqrt(dark) * 0.62 ? 1 : 0;
      for (let c = 0; c < 3; c++) px[i + c] = p[c] + (k[c] - p[c]) * on;
    }
  }
  return px;
}

// Risograph grain: speckle + slight mis-registration noise on ink.
export function grain(px, seed, amount = 22) {
  const r = rng(seed);
  for (let i = 0; i < px.length; i += 3) {
    const n = (r() + r() - 1) * amount;
    for (let c = 0; c < 3; c++) px[i + c] = clamp(px[i + c] + n);
  }
  return px;
}

export const clamp = (v) => (v < 0 ? 0 : v > 255 ? 255 : v);

// Shift one channel sideways: the print-plate misregistration look.
export function misregister(px, w, h, dx, dy, ch = 0) {
  const src = Uint8ClampedArray.from(px);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const sx = Math.min(w - 1, Math.max(0, x - dx));
      const sy = Math.min(h - 1, Math.max(0, y - dy));
      px[(y * w + x) * 3 + ch] = src[(sy * w + sx) * 3 + ch];
    }
  }
  return px;
}

// Percentile levels: stretch luminance so duotones keep real contrast.
export function levels(px, lo = 0.02, hi = 0.98, gamma = 1) {
  const hist = new Uint32Array(256);
  for (let i = 0; i < px.length; i += 3) {
    hist[Math.round(lum(px[i], px[i + 1], px[i + 2]) * 255)]++;
  }
  const n = px.length / 3;
  const at = (q) => { let a = 0, i = 0;
    while (a < q * n && i < 255) a += hist[i++]; return i; };
  const [a, b] = [at(lo), Math.max(at(hi), at(lo) + 1)];
  for (let i = 0; i < px.length; i++) {
    px[i] = 255 * Math.pow(clamp((px[i] - a) * 255 / (b - a)) / 255, gamma);
  }
  return px;
}
