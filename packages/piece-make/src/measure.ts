// Measuring a take or a film: sharpness (the finishing package's own
// edge measure), motion (mean change between frames), length, size.
import { sharpness } from "@payroll/marketing-finish";
import { grayFrames, probe } from "./ff";

export interface TakeMeasure {
  width: number; height: number; seconds: number;
  sharpness: number; motion: number;
}

const W = 216;
const FRAMES = 8;

const even = (n: number) => Math.max(2, Math.round(n / 2) * 2);

/** Mean absolute change between neighbouring frames, 0..255. */
export function motionOf(frames: Buffer[]): number {
  if (frames.length < 2) return 0;
  let sum = 0;
  for (let i = 1; i < frames.length; i++) {
    const a = frames[i - 1] as Buffer;
    const b = frames[i] as Buffer;
    let d = 0;
    for (let k = 0; k < a.length; k++) d += Math.abs(a[k]! - b[k]!);
    sum += d / a.length;
  }
  return sum / (frames.length - 1);
}

export async function measureTake(file: string): Promise<TakeMeasure> {
  const p = await probe(file);
  const h = even(W * p.height / p.width);
  const frames = await grayFrames(file, W, h, FRAMES,
    { seconds: p.seconds });
  return { width: p.width, height: p.height, seconds: p.seconds,
    sharpness: frames.length ? sharpness(frames, W, h) : 0,
    motion: motionOf(frames) };
}

/** The same measures on a single picture (motion is nil). */
export async function measureStill(file: string): Promise<TakeMeasure> {
  const p = await probe(file);
  const h = even(W * p.height / p.width);
  const frames = await grayFrames(file, W, h, 1, { seconds: 1 });
  return { width: p.width, height: p.height, seconds: 0,
    sharpness: frames.length ? sharpness(frames, W, h) : 0, motion: 0 };
}
