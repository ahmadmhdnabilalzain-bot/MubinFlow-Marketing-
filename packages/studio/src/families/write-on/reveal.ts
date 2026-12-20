// Write-on, the reveal: the mathematics of how a line of text is
// written on. Pure functions of a progress from 0 to 1. The line is
// read from its start: left to right for Latin, right to left for
// Arabic. Two things run with the progress: a trace that draws each
// shape's edge, shape after shape in reading order, and a sweep that
// fills the line behind it.
import type { Lang } from '../../props';
import type { Contour } from './outline';

export type Dir = 'ltr' | 'rtl';

export const dirOf = (lang: Lang): Dir => (lang === 'ar' ? 'rtl' : 'ltr');

const unit = (v: number): number => Math.min(1, Math.max(0, v));

/** Share of the whole progress at which the trace has ended; the fill
 * sweep starts a quarter in, so the pen leads the fill. */
export const TRACE_END = 0.75;
export const FILL_START = 0.25;

/** Progress of the trace, 0 to 1, from the whole progress. */
export const traceOf = (p: number): number => unit(p / TRACE_END);

/** Progress of the fill sweep, 0 to 1, from the whole progress. */
export const fillOf = (p: number): number =>
  unit((p - FILL_START) / (1 - FILL_START));

/** Contour indices in reading order: by the middle of each shape, the
 * smallest x first for Latin, the largest first for Arabic. Shapes
 * level with each other keep the order they had. */
export function readingOrder(cs: readonly Contour[], dir: Dir): number[] {
  const mid = (c: Contour): number => (c.x0 + c.x1) / 2;
  const sign = dir === 'rtl' ? -1 : 1;
  return cs.map((_, i) => i).sort((a, b) =>
    sign * (mid(cs[a] as Contour) - mid(cs[b] as Contour)) || a - b);
}

/** Rank of each contour (0 is written first), by index. */
export function ranksOf(cs: readonly Contour[], dir: Dir): number[] {
  const rank = new Array<number>(cs.length).fill(0);
  readingOrder(cs, dir).forEach((ci, r) => { rank[ci] = r; });
  return rank;
}

/** How much of one shape's edge is drawn, 0 to 1, when the trace is at
 * t. Each shape has a window of the trace, later for a later rank, the
 * windows overlap, and the last one ends exactly at 1. */
export function drawnAt(rank: number, count: number, t: number): number {
  if (count <= 1) return unit(t);
  const w = 0.5 + 0.5 / count;
  const start = (rank / (count - 1)) * (1 - w);
  return unit((t - start) / w);
}

/** The part of the line the fill has reached, as x from and width, in
 * the outline's units: from the start of the line, whichever side
 * that is. */
export function sweepBox(
  dir: Dir, f: number, width: number,
): { x: number; w: number } {
  const w = unit(f) * width;
  return { x: dir === 'rtl' ? width - w : 0, w };
}

/** Opacity of the traced edge: full while writing, gone as the fill
 * completes, so the last frame holds only the fill. */
export const edgeOpacity = (p: number): number => 1 - unit((p - 0.85) / 0.15);
