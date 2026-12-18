// Small maths shared by the cursors: damping, a seeded random, colour
// text. Everything here is pure, so the tests run it without a browser.
export const clamp = (v: number, lo: number, hi: number): number =>
  Math.min(hi, Math.max(lo, v));
export const lerp = (a: number, b: number, t: number): number =>
  a + (b - a) * t;
/** Frame-rate independent ease toward a target; `k` is the rate. */
export const damp = (a: number, b: number, k: number, dt: number): number =>
  lerp(a, b, 1 - Math.exp(-k * dt));
export const TAU = Math.PI * 2;

/** A seeded random in [0, 1): the same seed gives the same run. */
export function marketingRandom(seed: number): () => number {
  let a = (seed >>> 0) || 1;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const NUM = (s: Record<string, unknown>, k: string): number => {
  const v = s[k];
  if (typeof v !== "number") throw new Error(`setting ${k} is not a number`);
  return v;
};
export const num = NUM;

export function rgb(hex: string): [number, number, number] {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
export function rgba(hex: string, a: number): string {
  const [r, g, b] = rgb(hex);
  return `rgba(${r},${g},${b},${clamp(a, 0, 1).toFixed(3)})`;
}
/** Mix two hex colours; t = 0 is a, t = 1 is b. */
export function mix(a: string, b: string, t: number): string {
  const x = rgb(a), y = rgb(b);
  const c = x.map((v, i) => Math.round(lerp(v, y[i]!, clamp(t, 0, 1))));
  return `#${c.map((v) => v.toString(16).padStart(2, "0")).join("")}`;
}
