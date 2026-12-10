// Small vector helpers. Z is up, units are metres.
export type V3 = [number, number, number];

export const add = (a: V3, b: V3): V3 =>
  [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
export const sub = (a: V3, b: V3): V3 =>
  [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
export const scale = (a: V3, k: number): V3 => [a[0] * k, a[1] * k, a[2] * k];
export const dot = (a: V3, b: V3): number =>
  a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const len = (a: V3): number => Math.sqrt(dot(a, a));
export const cross = (a: V3, b: V3): V3 => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];

export function norm(a: V3): V3 {
  const l = len(a);
  return l === 0 ? [0, 0, 0] : scale(a, 1 / l);
}

export const rad = (d: number): number => (d * Math.PI) / 180;

/** Round away float noise so job files are stable. */
export const r6 = (n: number): number => Math.round(n * 1e6) / 1e6;
export const rv = (a: V3): V3 => [r6(a[0]), r6(a[1]), r6(a[2])];
