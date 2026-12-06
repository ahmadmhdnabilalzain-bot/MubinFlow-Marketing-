// Where a source's shots change: the mean difference between
// neighbouring thumbnails, against a level taken from the source's
// own steadiness. Hard cuts are found; a slow dissolve is not, and
// the answer says so.
import { rgbFrames } from "./ff";

export type Shot = { start: number; end: number; startFrame: number;
  endFrame: number };

export type ShotScan = { shots: Shot[]; cutsAt: number[]; fps: number;
  detector: string; limits: string };

const RATE = 30;

function steps(data: Uint8Array[]): number[] {
  return data.slice(1).map((f, i) => {
    const p = data[i] as Uint8Array;
    let s = 0;
    for (let k = 0; k < f.length; k++) s += Math.abs(f[k]! - p[k]!);
    return s / f.length / 255;
  });
}

const median = (v: number[]) =>
  [...v].sort((a, b) => a - b)[Math.floor(v.length / 2)] ?? 0;

/** Shots of `file`; a shot is at least `minFrames` long. */
export async function detectShots(file: string, seconds: number,
  minFrames = 6): Promise<ShotScan> {
  const raw = await rgbFrames(file, { w: 64, h: 36, rate: RATE });
  const d = steps(raw.data);
  const level = Math.max(0.04, 10 * median(d));
  const cuts: number[] = [];
  d.forEach((v, i) => {
    const last = cuts.at(-1);
    if (v >= level && (last === undefined || i + 1 - last >= minFrames)) {
      cuts.push(i + 1);
    }
  });
  const edges = [0, ...cuts, raw.data.length];
  const shots = edges.slice(1).map((e, i) => ({
    startFrame: edges[i] as number, endFrame: e,
    start: (edges[i] as number) / RATE,
    end: i === edges.length - 2 ? seconds : e / RATE }));
  return { shots, cutsAt: cuts.map((c) => c / RATE), fps: RATE,
    detector: `mean step of 64 x 36 thumbnails at ${RATE} frames a second, `
      + `at least ${level.toFixed(3)}`,
    limits: "hard cuts only: a slow dissolve or a whip is not found" };
}
