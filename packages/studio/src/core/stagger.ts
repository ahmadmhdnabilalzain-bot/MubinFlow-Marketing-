// M2: start frames for a set of items. Each item gets a distance from
// the origin (`from`), scaled 0..1, passed through a curve, and
// multiplied by the spread. Pure; random uses a seed.
import { bezier, ease, type Bezier, type EaseName } from '../easing';
import { shuffled } from './rng';

export type StaggerFrom =
  | 'first' | 'last' | 'centre' | 'edges' | 'random' | number;

export interface StaggerGrid {
  readonly rows: number;
  readonly columns: number;
  /** x: columns only; y: rows only; both: straight-line distance. */
  readonly axis?: 'x' | 'y' | 'both';
}

export interface StaggerOptions {
  readonly count: number;
  /** Frames between neighbours (times the farthest distance). */
  readonly each?: number;
  /** Total spread in frames; replaces `each`. */
  readonly amount?: number;
  readonly from?: StaggerFrom;
  readonly grid?: StaggerGrid;
  /** A preset name, a bezier, or a function on 0..1. Default linear. */
  readonly ease?: EaseName | Bezier | ((p: number) => number);
  /** Right-to-left scripts: first and last swap sides. */
  readonly reverse?: boolean;
  readonly seed?: number;
  /** Frames each item takes: gives the frame the last one finishes. */
  readonly itemLength?: number;
}

export interface StaggerResult {
  /** Exact start of each item, in frames (may be fractional). */
  readonly starts: number[];
  /** Starts rounded to whole frames: what a renderer should use. */
  readonly frames: number[];
  readonly spread: number;
  /** Frame the last item finishes (rounded starts + itemLength). */
  readonly lastFinish: number;
}

type Cell = readonly [number, number];

const cells = (o: StaggerOptions): Cell[] => {
  const g = o.grid;
  return Array.from({ length: o.count }, (_, i): Cell =>
    g ? [Math.floor(i / g.columns), i % g.columns] : [0, i]);
};

function origin(o: StaggerOptions): Cell | null {
  const g = o.grid ?? { rows: 1, columns: o.count };
  const from = o.from ?? 'first';
  const flip = Boolean(o.reverse);
  const left = flip ? g.columns - 1 : 0;
  const right = flip ? 0 : g.columns - 1;
  if (typeof from === 'number') {
    return [Math.floor(from / g.columns), from % g.columns];
  }
  if (from === 'first') return [0, left];
  if (from === 'last') return [g.rows - 1, right];
  if (from === 'centre') return [(g.rows - 1) / 2, (g.columns - 1) / 2];
  return null;
}

function distance(a: Cell, b: Cell, axis: 'x' | 'y' | 'both'): number {
  const dr = axis === 'x' ? 0 : a[0] - b[0];
  const dc = axis === 'y' ? 0 : a[1] - b[1];
  return Math.hypot(dr, dc);
}

function distances(o: StaggerOptions): number[] {
  const axis = o.grid?.axis ?? 'both';
  const all = cells(o);
  const from = o.from ?? 'first';
  if (from === 'random') {
    return shuffled(o.count, o.seed ?? 1);
  }
  if (from === 'edges') {
    const g = o.grid ?? { rows: 1, columns: o.count };
    const mid: Cell = [(g.rows - 1) / 2, (g.columns - 1) / 2];
    const far = Math.max(...all.map((c) => distance(c, mid, axis)));
    return all.map((c) => far - distance(c, mid, axis));
  }
  const at = origin(o) as Cell;
  return all.map((c) => distance(c, at, axis));
}

function curveOf(e: StaggerOptions['ease']): (p: number) => number {
  if (e === undefined) return (p) => p;
  if (typeof e === 'function') return e;
  if (typeof e === 'string') return (p) => ease(e, p);
  return (p) => bezier(e, p);
}

/** Start frames for `count` items. See StaggerOptions. */
export function stagger(o: StaggerOptions): StaggerResult {
  if (!Number.isInteger(o.count) || o.count < 1) {
    throw new RangeError('stagger: count must be a whole number >= 1');
  }
  if (o.grid && o.grid.rows * o.grid.columns < o.count) {
    throw new RangeError('stagger: grid has fewer cells than items');
  }
  if (o.each !== undefined && o.amount !== undefined) {
    throw new RangeError('stagger: give each or amount, not both');
  }
  const d = distances(o);
  const far = Math.max(...d);
  const spread = o.amount ?? (o.each ?? 3) * far;
  const curve = curveOf(o.ease);
  const starts = d.map((v) => (far > 0 ? spread * curve(v / far) : 0));
  const frames = starts.map((s) => Math.round(s));
  const len = o.itemLength ?? 0;
  return { starts, frames, spread, lastFinish: Math.max(...frames) + len };
}
