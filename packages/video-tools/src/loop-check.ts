// Loop check: does a clip meant to loop close without a visible seam?
// Playing last frame -> first frame must look like any other step, and
// the motion must keep its direction across it. The measures reuse the
// motion checks' reader, so nothing is decoded twice. Direction is one
// global translation per frame pair (a least-squares optical flow on
// the grey thumbnails): it sees pans, slides and drifts, not spins or
// zooms, which read as still and are never failed on direction.
import { resolve } from "node:path";
import { distance } from "../../studio/src/scenes/jumps";
import {
  frameRate, MIN_FRAMES, readThumbs, steps, STILL_MAX, THUMB_H, THUMB_W,
} from "./motion-checks";
import type { Finding, Measure } from "./motion-checks";

/** A seam step this many times the fastest usual step is a jump. */
export const SEAM_FACTOR = 2;
/** ...and at least this much of full scale, so noise never fails. */
export const SEAM_MIN_STEP = 0.01;
/** Usual step: this share of interior steps sit at or under it. */
export const USUAL_SHARE = 0.95;
/** The interior moves when its median step is above this. */
export const LIVE_MEDIAN = 0.002;
/** A flow shorter than this many thumbnail pixels is not a direction. */
export const FLOW_MIN = 0.05;
/** Incoming against outgoing: a cosine under this is a reversal. */
export const FLOW_COS_MIN = 0;

export type Flow = { dx: number; dy: number };

export type LoopReport = {
  file: string;
  fps: number;
  frames: number;
  /** Seam step: last frame to first frame, 0 to 1 of range. */
  seamStep: number;
  /** The usual (95th share) interior step it is judged against. */
  usualStep: number;
  /** Jump or stalled frame at the seam. */
  seam: Measure;
  /** Motion direction before and after the seam. */
  direction: Measure;
  /** Flow entering the seam and leaving it, thumbnail px per frame. */
  incoming: Flow;
  outgoing: Flow;
};

const held = (reason: string): Measure =>
  ({ verdict: "held for machine check", findings: [], reason });
const done = (f: Finding[]): Measure =>
  ({ verdict: f.length ? "fail" : "pass", findings: f });
const pct = (v: number) => `${(v * 100).toFixed(2)}%`;
const round3 = (v: number) => Math.round(v * 1000) / 1000;

/** The value at or under which `share` of the list sits. */
export function usual(d: number[], share = USUAL_SHARE): number {
  const s = [...d].sort((a, b) => a - b);
  return s[Math.min(s.length - 1, Math.floor(s.length * share))] ?? 0;
}

const px = (f: Uint8Array, x: number, y: number): number =>
  f[y * THUMB_W + x] as number;

/** One global translation from frame a to frame b (thumbnail px). */
export function globalFlow(a: Uint8Array, b: Uint8Array): Flow {
  let xx = 0, xy = 0, yy = 0, xt = 0, yt = 0;
  for (let y = 1; y < THUMB_H - 1; y++) {
    for (let x = 1; x < THUMB_W - 1; x++) {
      const ix = (px(a, x + 1, y) - px(a, x - 1, y) +
        px(b, x + 1, y) - px(b, x - 1, y)) / 4;
      const iy = (px(a, x, y + 1) - px(a, x, y - 1) +
        px(b, x, y + 1) - px(b, x, y - 1)) / 4;
      const it = px(b, x, y) - px(a, x, y);
      xx += ix * ix; xy += ix * iy; yy += iy * iy;
      xt += ix * it; yt += iy * it;
    }
  }
  const det = xx * yy - xy * xy;
  if (det < 1e-6) return { dx: 0, dy: 0 };
  return { dx: (-yy * xt + xy * yt) / det, dy: (xy * xt - xx * yt) / det };
}

const speed = (f: Flow) => Math.hypot(f.dx, f.dy);

/** Seam step against the usual interior step; a stalled seam frame. */
export function checkSeam(d: number[], seam: number, fps: number,
  last: number): Measure {
  if (d.length + 1 < MIN_FRAMES) return held("too few frames");
  const ref = usual(d);
  const median = usual(d, 0.5);
  const out: Finding[] = [];
  if (seam >= SEAM_MIN_STEP && seam > SEAM_FACTOR * ref) {
    out.push({
      frame: last, endFrame: 0, seconds: round3(last / fps),
      detail: `jump at the seam: frame ${last} to frame 0 steps ` +
        `${pct(seam)}; usual step ${pct(ref)}, limit ` +
        `${pct(Math.max(SEAM_MIN_STEP, SEAM_FACTOR * ref))}`,
    });
  } else if (seam <= STILL_MAX && median > LIVE_MEDIAN) {
    out.push({
      frame: last, endFrame: 0, seconds: round3(last / fps),
      detail: `stalled seam: frame ${last} repeats frame 0 ` +
        `(step ${pct(seam)}) while the clip moves ${pct(median)} a ` +
        "frame; the loop holds one frame",
    });
  }
  return done(out);
}

/** Motion entering the seam against motion leaving it. */
export function checkDirection(inc: Flow, out: Flow, last: number,
  fps: number, frames: number): Measure {
  if (frames < MIN_FRAMES) return held("too few frames");
  const si = speed(inc), so = speed(out);
  if (si < FLOW_MIN || so < FLOW_MIN) return done([]);
  const cos = (inc.dx * out.dx + inc.dy * out.dy) / (si * so);
  if (cos >= FLOW_COS_MIN) return done([]);
  const v = (f: Flow) => `(${f.dx.toFixed(2)}, ${f.dy.toFixed(2)})`;
  return done([{
    frame: last, endFrame: 0, seconds: round3(last / fps),
    detail: `direction reverses at the seam: in ${v(inc)}, out ` +
      `${v(out)} px a frame; cosine ${cos.toFixed(2)}`,
  }]);
}

/** Both loop measures on one file. */
export async function loopCheck(file: string): Promise<LoopReport> {
  // Absolute, so a name that starts with a dash is never read as an
  // option by the probe.
  const at = resolve(file);
  const fps = frameRate(at);
  const t = await readThumbs(at);
  const n = t.length;
  const base = { file, fps, frames: n };
  const none: Flow = { dx: 0, dy: 0 };
  if (n < MIN_FRAMES) {
    return { ...base, seamStep: 0, usualStep: 0, incoming: none,
      outgoing: none, seam: held("too few frames"),
      direction: held("too few frames") };
  }
  const d = steps(t);
  const seamStep = distance(t[n - 1] as Uint8Array, t[0] as Uint8Array);
  const incoming = globalFlow(t[n - 2] as Uint8Array,
    t[n - 1] as Uint8Array);
  const outgoing = globalFlow(t[0] as Uint8Array, t[1] as Uint8Array);
  return {
    ...base, seamStep: round3(seamStep), usualStep: round3(usual(d)),
    incoming, outgoing,
    seam: checkSeam(d, seamStep, fps, n - 1),
    direction: checkDirection(incoming, outgoing, n - 1, fps, n),
  };
}
