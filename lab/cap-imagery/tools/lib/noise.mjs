import { rng } from './rng.mjs';

// 2D value noise, seeded; returns f(x, y) in 0..1, smooth.
export function noise2(seed) {
  const r = rng(seed);
  const N = 256, t = Float32Array.from({ length: N * N }, () => r());
  const at = (x, y) => t[((y & 255) << 8) | (x & 255)];
  const sm = (u) => u * u * (3 - 2 * u);
  return (x, y) => {
    const [xi, yi] = [Math.floor(x), Math.floor(y)];
    const [u, v] = [sm(x - xi), sm(y - yi)];
    const a = at(xi, yi) + (at(xi + 1, yi) - at(xi, yi)) * u;
    const b = at(xi, yi + 1) + (at(xi + 1, yi + 1) - at(xi, yi + 1)) * u;
    return a + (b - a) * v;
  };
}

export const fbm = (f, x, y, o = 3) => {
  let s = 0, a = 0.5;
  for (let i = 0; i < o; i++) { s += a * f(x, y); x *= 2; y *= 2; a /= 2; }
  return s;
};
