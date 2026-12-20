// The mathematics of a ranking bar race: steps of values, one fixed
// scale, a rank that is unique in every frame, and the slot each
// rank sits in. No nodes here; race.ts draws what this decides.
import { clamp, ease, lerp } from '../../easing';

export interface Timing {
  /** Frames from one step to the next. */
  stepFrames: number;
  /** Frames before the first step moves. */
  delay: number;
}

/** "10, 20; 12, 25" to [[10, 20], [12, 25]]: one row of numbers a
 * step, steps split by semicolons. Throws a sentence otherwise. */
export function parseSteps(s: string): number[][] {
  const steps = s.split(';').map((x) => x.split(',').map((y) => y.trim()));
  const bad = steps.some((r) => r.some((x) => x === '' || !/^-?\d*\.?\d+$/
    .test(x)));
  if (bad) {
    throw new Error('values must be numbers separated by commas, one '
      + 'line of them for each step, steps separated by semicolons');
  }
  return steps.map((r) => r.map(Number));
}

/** One scale for the whole race: the given top, else the largest value
 * of any step. Bars start at zero and the scale never moves. */
export const scaleOf = (steps: number[][], given?: number): number =>
  given ?? Math.max(...steps.flat());

/** Where the race is at a frame: step index and eased share to the
 * next. Before the delay it is step 0; after the last it holds. */
export function stepAt(t: Timing, n: number, frame: number)
  : { k: number; e: number } {
  const x = clamp((frame - t.delay) / t.stepFrames, 0, n - 1);
  const k = Math.min(Math.floor(x), Math.max(0, n - 2));
  return { k, e: n < 2 ? 0 : ease('standard', x - k) };
}

/** Every row's value at a frame, moved between the two steps it is
 * between. Always inside the range of the data. */
export function valuesAt(steps: number[][], t: Timing, frame: number)
  : number[] {
  const { k, e } = stepAt(t, steps.length, frame);
  const a = steps[k] as number[];
  const b = (steps[k + 1] ?? a) as number[];
  return a.map((v, i) => lerp(v, b[i] as number, e));
}

/** Rank 0 is the largest. Equal values keep their listed order, so
 * no two rows ever share a rank. */
export function ranksOf(values: number[]): number[] {
  const order = values.map((v, i) => i)
    .sort((x, y) => (values[y] as number) - (values[x] as number) || x - y);
  const out = new Array<number>(values.length).fill(0);
  order.forEach((row, rank) => { out[row] = rank; });
  return out;
}

/** The index of the step the race is nearest, for the step title. */
export function titleIndex(t: Timing, n: number, frame: number): number {
  return Math.round(clamp((frame - t.delay) / t.stepFrames, 0, n - 1));
}

/** Frame at which the race has reached its last step. */
export const endOf = (t: Timing, n: number): number =>
  t.delay + (n - 1) * t.stepFrames;

export interface Slot {
  top: number;
  height: number;
}

/** The horizontal band of row slots: one slot a rank, never touching
 * the next, so two bars cannot overlap whatever their values. */
export function slotOf(rank: number, rows: number, area: number)
  : Slot {
  const pitch = area / rows;
  return { top: rank * pitch + pitch * 0.12, height: pitch * 0.76 };
}
