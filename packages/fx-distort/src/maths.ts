// The distortion maps as plain code. Each takes the output point
// (u, v in 0 to 1, v up, as the shader sees it) and gives the point
// of the source to read. The shaders in effects.ts are the same
// formulas; the tests hold the two together on the GPU.
export type V2 = readonly [number, number];
export const TAU = Math.PI * 2;

/** Aspect-corrected offset from a centre: x in heights, y in heights. */
const off = (u: number, v: number, a: number, c: V2): V2 =>
  [(u - c[0]) * a, v - c[1]];
const back = (d: V2, a: number, c: V2): V2 =>
  [d[0] / a + c[0], d[1] + c[1]];
const rot = (d: V2, g: number): V2 => [
  d[0] * Math.cos(g) - d[1] * Math.sin(g),
  d[0] * Math.sin(g) + d[1] * Math.cos(g)];

export interface Swirl { centre: V2; radius: number; strength: number }
export function swirlMap(u: number, v: number, a: number, p: Swirl): V2 {
  const d = off(u, v, a, p.centre);
  const t = Math.min(1, Math.max(0, 1 - Math.hypot(d[0], d[1]) / p.radius));
  return back(rot(d, p.strength * t * t), a, p.centre);
}

export interface Polar { centre: V2; amount: number; unwrap: number }
const RIM = 0.5;
export function polarMap(u: number, v: number, a: number, p: Polar): V2 {
  const d = off(u, v, a, p.centre);
  let m: V2;
  if (p.unwrap >= 0.5) {
    const th = (u - 0.5) * TAU, r = v * RIM;
    m = back([r * Math.sin(th), r * Math.cos(th)], a, p.centre);
  } else {
    const th = Math.atan2(d[0], d[1]);
    m = [th / TAU + 0.5, Math.hypot(d[0], d[1]) / RIM];
  }
  return [u + (m[0] - u) * p.amount, v + (m[1] - v) * p.amount];
}

export interface Stretch { centre: V2; angle: number; amount: number;
  width: number }
export function stretchMap(u: number, v: number, a: number,
  p: Stretch): V2 {
  const d = off(u, v, a, p.centre), g = p.angle * Math.PI / 180;
  const ax: V2 = [Math.cos(g), Math.sin(g)], pe: V2 = [-ax[1], ax[0]];
  const along = d[0] * ax[0] + d[1] * ax[1];
  const across = d[0] * pe[0] + d[1] * pe[1];
  const w = Math.exp(-((across / p.width) ** 2));
  const l = along / (1 + p.amount * w);
  return back([ax[0] * l + pe[0] * across, ax[1] * l + pe[1] * across],
    a, p.centre);
}

export interface Liquify { amount: number; scale: number; speed: number }
export function liquifyMap(u: number, v: number, a: number, time: number,
  p: Liquify): V2 {
  const x = u * a, y = v, k = p.scale * TAU, t = time * p.speed;
  const ox = Math.sin(y * k + t) + 0.5 * Math.sin(y * k * 2.1 - t * 1.7
    + 1.3);
  const oy = Math.cos(x * k * 1.13 + t * 1.3) + 0.5 * Math.cos(x * k * 2.3
    + t * 0.9 + 2.1);
  return [u + ox * p.amount / a, v + oy * p.amount];
}

export interface Flow { amount: number; scale: number; speed: number;
  smear: number }
const ANG = [0.6, 2.1, 3.9];
export const FLOW_TAPS = 5;
/** Flow velocity (a curl: it never bunches up) at a point. */
export function flowVelocity(u: number, v: number, a: number, time: number,
  p: Flow): V2 {
  let vx = 0, vy = 0;
  ANG.forEach((th, i) => {
    const dx = Math.cos(th), dy = Math.sin(th);
    const arg = (u * a * dx + v * dy) * p.scale * TAU
      + time * p.speed * (1 + i * 0.37) + i * 1.9;
    vx += Math.cos(arg) * dy;
    vy -= Math.cos(arg) * dx;
  });
  return [vx / 3 * p.amount / a, vy / 3 * p.amount];
}
/** The points a flow pixel reads: taps along the flow, spread by smear. */
export function flowTaps(u: number, v: number, a: number, time: number,
  p: Flow): V2[] {
  const f = flowVelocity(u, v, a, time, p);
  return Array.from({ length: FLOW_TAPS }, (_, j) => {
    const s = 1 + p.smear * (j / (FLOW_TAPS - 1) - 0.5) * 2;
    return [u + f[0] * s, v + f[1] * s] as V2;
  });
}
