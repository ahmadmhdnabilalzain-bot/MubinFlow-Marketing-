// A scan of a written film's frames, from small grey thumbnails: how
// bright each frame is, how far it is from the one before, where the
// picture cuts, and which frames stand alone (single-frame jumps). The
// rule for a jump is the studio's scene route's: both steps far above
// the run of the shot while the frames either side are close.
import { thumbs } from "./ff";

const W = 96;
const H = 54;

/** What the scan measured. `steps[i]` is frame i+1 against frame i. */
export type Scan = {
  fps: number;
  luma: number[];
  steps: number[];
  jumpsAtMs: number[];
  cutsAtMs: { atMs: number; score: number }[];
  shortShots: { shot: number; frames: number }[];
  flashes: { atMs: number; changedShare: number }[];
  flashesPerSecondMax: number;
};

/** Mean absolute difference of two thumbnails, 0 to 1. */
export function distance(a: Uint8Array, b: Uint8Array): number {
  let s = 0;
  for (let i = 0; i < a.length; i++) s += Math.abs((a[i] ?? 0) - (b[i] ?? 0));
  return s / (a.length * 255);
}

const median = (v: number[]) =>
  [...v].sort((x, y) => x - y)[Math.floor(v.length / 2)] ?? 0;

const mean = (a: Uint8Array) => a.reduce((s, x) => s + x, 0) / (a.length * 255);

const ms = (frame: number, fps: number) => Math.round(frame * 1000 / fps);

/** Frames that stand alone: far from both neighbours, which are close. */
export function findJumps(frames: Uint8Array[], steps: number[],
  factor = 6, floor = 0.012): number[] {
  const gate = Math.max(floor, factor * median(steps));
  const out: number[] = [];
  for (let i = 1; i < frames.length - 1; i++) {
    const before = steps[i - 1] ?? 0;
    const after = steps[i] ?? 0;
    const across = distance(frames[i - 1] as Uint8Array,
      frames[i + 1] as Uint8Array);
    if (before > gate && after > gate
      && across < 0.5 * Math.min(before, after)) out.push(i);
  }
  return out;
}

/** Cuts: steps far above the run of the shot, and above a floor. */
function cutsOf(steps: number[], factor = 6, floor = 0.15) {
  const gate = Math.max(floor, factor * median(steps));
  return steps.flatMap((s, i) => s > gate ? [{ frame: i + 1, score: s }]
    : []);
}

/** Shots shorter than `min` frames, between the cuts. */
function shortShotsOf(cuts: number[], total: number, min: number) {
  const edges = [0, ...cuts, total];
  return edges.slice(1).flatMap((e, i) => {
    const frames = e - (edges[i] as number);
    return frames < min && frames > 0 ? [{ shot: i, frames }] : [];
  });
}

/** Changes of brightness of 10% or more between frames, and the most
 * in any one second. A simple count, not a safety finding. */
function flashesOf(luma: number[], fps: number) {
  const flashes = luma.slice(1).flatMap((l, i) => {
    const d = Math.abs(l - (luma[i] as number));
    return d >= 0.1 ? [{ atMs: ms(i + 1, fps), changedShare: Math.min(1, d) }]
      : [];
  });
  const win = flashes.map((f, i) => flashes.filter((g) =>
    g.atMs >= f.atMs && g.atMs < f.atMs + 1000).length || i * 0);
  return { flashes: flashes.slice(0, 200),
    flashesPerSecondMax: win.length ? Math.max(...win) : 0 };
}

/** The scan of a file at a known frame rate. */
export async function scanFile(file: string, fps: number,
  minShotFrames = 6): Promise<Scan> {
  const t = await thumbs(file, W, H);
  const steps = t.slice(1).map((f, i) => distance(t[i] as Uint8Array, f));
  const luma = t.map(mean);
  const cuts = cutsOf(steps);
  const f = flashesOf(luma, fps);
  return { fps, luma, steps,
    jumpsAtMs: findJumps(t, steps).map((i) => ms(i, fps)).slice(0, 200),
    cutsAtMs: cuts.map((c) => ({ atMs: ms(c.frame, fps), score: c.score })),
    shortShots: shortShotsOf(cuts.map((c) => c.frame), t.length,
      minShotFrames),
    ...f };
}
