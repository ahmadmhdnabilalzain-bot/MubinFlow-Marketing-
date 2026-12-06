// The kit a scene loads as <script src="__kit/studio-kit.js">. It
// puts `StudioKit` on window: the studio's motion core, the helpers
// the public skills teach (spring, track, kf, ease, lerp, clamp, seg,
// rng), a camera and word splitting. Built by src/scenes/kit-build.
import * as core from '../src/core';
import { camera, stepResponse } from './camera';
import { hasArabic, splitText, splitWords, wordStarts, wrapWords }
  from './words';

type Key = [number, number, number?, number?];
const clamp = (x: number, a = 0, b = 1): number =>
  Math.min(b, Math.max(a, x));
const lerp = (a: number, b: number, k: number): number => a + (b - a) * k;
const seg = (t: number, a: number, b: number): number =>
  clamp((t - a) / (b - a));
const ease = (x: number): number => {
  const c = clamp(x);
  return c < 0.5 ? 4 * c * c * c : 1 - ((-2 * c + 2) ** 3) / 2;
};

/** A value that springs to each new target in turn. */
const track = (v0: number, keys: Key[]) => (t: number): number => {
  let v = v0;
  let p = v0;
  for (const [tk, val, w, z] of keys) {
    v += (val - p) * stepResponse(t - tk, w ?? 14, z ?? 0.82);
    p = val;
  }
  return v;
};

/** Eased keyframes: kf([[t0, v0], [t1, v1, easeFn?], ...]). */
const kf = (keys: [number, number, ((x: number) => number)?][]) =>
  (t: number): number => {
    const first = keys[0] as [number, number];
    if (t <= first[0]) return first[1];
    for (let i = 1; i < keys.length; i++) {
      const [a, va] = keys[i - 1] as [number, number];
      const [b, vb, e = ease] = keys[i] as
        [number, number, ((x: number) => number)?];
      if (t <= b) return lerp(va, vb, e((t - a) / (b - a)));
    }
    return (keys[keys.length - 1] as [number, number])[1];
  };

const spring = (t: number, w = 14, z = 0.82): number =>
  stepResponse(t, w, z);

/** A seeded generator in 0..1 (mulberry32). */
const rng = (seed: number) => {
  let s = seed | 0;
  return (): number => {
    s = (s + 0x6D2B79F5) | 0;
    let r = Math.imul(s ^ (s >>> 15), 1 | s);
    r ^= r + Math.imul(r ^ (r >>> 7), 61 | r);
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
};

(window as unknown as { StudioKit: unknown }).StudioKit = {
  core, spring, track, kf, ease, lerp, clamp, seg, rng, camera,
  hasArabic, splitText, splitWords, wrapWords, wordStarts,
};
