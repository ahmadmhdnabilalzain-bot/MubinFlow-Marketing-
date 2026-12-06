// Speed: a constant percent, or a ramp with the studio's easing
// curves (copied from the studio's easing.ts: it does not export them
// yet). `speedMap` gives, for a clip, how long it runs and a table of
// (source second, result second) pieces that FFmpeg's setpts follows.
import type { Clip, Ramp } from "./timeline";

type Bez = readonly [number, number, number, number];
const CURVES: Record<string, Bez> = {
  linear: [0, 0, 1, 1], standard: [0.2, 0, 0, 1],
  decelerate: [0, 0, 0, 1], accelerate: [0.3, 0, 1, 1],
  sineInOut: [0.37, 0, 0.63, 1],
};

const axis = (a: number, b: number, s: number) => {
  const u = 1 - s;
  return 3 * u * u * s * a + 3 * u * s * s * b + s * s * s;
};

/** Eased value of progress p, as the studio's cubic-bezier presets. */
export function ease(name: string, p: number): number {
  const c = CURVES[name] ?? CURVES.linear as Bez;
  const x = Math.min(1, Math.max(0, p));
  if (x === 0 || x === 1) return x;
  let lo = 0;
  let hi = 1;
  for (let i = 0; i < 40; i++) {
    const s = (lo + hi) / 2;
    if (axis(c[0], c[2], s) < x) lo = s;
    else hi = s;
  }
  return axis(c[1], c[3], (lo + hi) / 2);
}

/** Percent of source speed at result time t (seconds into the clip). */
export function speedAt(base: number, r: Ramp | undefined, t: number) {
  if (!r) return base;
  const w = r.seconds;
  if (t < r.at) return base;
  const down = ease(r.ease, (t - r.at) / w);
  const back = r.at + w + r.holdSeconds;
  if (!r.back || t < back) return base + (r.to - base) * down;
  return r.to + (base - r.to) * ease(r.ease, (t - back) / w);
}

export type SpeedMap = { seconds: number; pieces: [number, number][] };

/** Walks the clip in steps of 1/240 s: result seconds for the source
 * span `len`, and the (source, result) points, thinned to where the
 * slope changes. */
export function speedMap(c: Clip, len: number): SpeedMap {
  const dt = 1 / 240;
  let src = 0;
  let t = 0;
  const raw: [number, number][] = [[0, 0]];
  while (src < len && t < 3600) {
    src += (speedAt(c.speed, c.ramp, t) / 100) * dt;
    t += dt;
    raw.push([Math.min(src, len), t]);
  }
  return { seconds: t, pieces: thin(raw) };
}

/** Keeps few points: a point is dropped while every point it
 * replaces lies within 1.5 ms of the straight line between the points
 * kept either side (under a tenth of a frame). */
function thin(raw: [number, number][]): [number, number][] {
  const near = (a: [number, number], b: [number, number],
    from: number, to: number) => raw.slice(from + 1, to).every((p) => {
    const k = (b[1] - a[1]) / Math.max(1e-9, b[0] - a[0]);
    return Math.abs(a[1] + (p[0] - a[0]) * k - p[1]) < 0.0015;
  });
  const out: [number, number][] = [raw[0] as [number, number]];
  let from = 0;
  for (let i = 2; i < raw.length; i++) {
    if (!near(raw[from] as [number, number], raw[i] as [number, number],
      from, i)) {
      out.push(raw[i - 1] as [number, number]);
      from = i - 1;
    }
  }
  out.push(raw.at(-1) as [number, number]);
  return out;
}

/** The setpts expression mapping source time (in seconds from the
 * trim start) to result time; constant speed is the plain divide. */
export function setptsFor(c: Clip, m: SpeedMap): string {
  if (!c.ramp) return `PTS*${(100 / c.speed).toFixed(6)}`;
  const p = m.pieces;
  let e = `${p.at(-1)![1].toFixed(5)}`;
  for (let i = p.length - 2; i >= 0; i--) {
    const [s0, t0] = p[i] as [number, number];
    const [s1, t1] = p[i + 1] as [number, number];
    const k = s1 > s0 ? (t1 - t0) / (s1 - s0) : 0;
    e = `if(lt(T,${s1.toFixed(5)}),${t0.toFixed(5)}+(T-${s0.toFixed(5)})`
      + `*${k.toFixed(6)},${e})`;
  }
  return `'(${e})/TB'`;
}
