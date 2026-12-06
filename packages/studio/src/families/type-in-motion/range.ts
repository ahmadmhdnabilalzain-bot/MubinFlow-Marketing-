// T3 range-animator, the mathematics: a window sweeps across the units
// of a text (lines, words or letters) and says how far each unit is
// from rest. Pure functions, no browser: the component draws them.

export type Shape =
  | 'square' | 'ramp-up' | 'ramp-down' | 'triangle' | 'round' | 'smooth';

export interface Window {
  /** Percent of the text, 0 to 100, where the window starts and ends. */
  start: number;
  end: number;
  /** Percent the window is shifted by; animated, it makes it travel. */
  offset: number;
  shape: Shape;
  /** Percent of the window width that is a soft edge, 0 to 100. */
  smoothness: number;
}

const smoothstep = (x: number): number => x * x * (3 - 2 * x);

/** Height of a shape at x in 0..1 across the window. */
export function shapeAt(shape: Shape, x: number): number {
  const v = Math.min(1, Math.max(0, x));
  switch (shape) {
    case 'square': return 1;
    case 'ramp-up': return v;
    case 'ramp-down': return 1 - v;
    case 'triangle': return 1 - Math.abs(2 * v - 1);
    case 'round': return Math.sqrt(Math.max(0, 1 - (2 * v - 1) ** 2));
    default: return smoothstep(1 - Math.abs(2 * v - 1));
  }
}

/** Amount 0 to 1 for the unit at position pos (percent, 0 to 100). */
export function amountAt(w: Window, pos: number): number {
  const a = w.start + w.offset;
  const b = w.end + w.offset;
  const width = b - a;
  if (width <= 0 || pos < a || pos > b) return 0;
  const x = (pos - a) / width;
  const edge = Math.min(0.5, (w.smoothness / 100) / 2);
  const soft = edge > 0
    ? smoothstep(Math.min(1, Math.min(x, 1 - x) / edge)) : 1;
  return shapeAt(w.shape, x) * soft;
}

/** Centre of unit i of n, in percent of the text (0 to 100). */
export const positionOf = (i: number, n: number): number =>
  ((i + 0.5) / n) * 100;

/** Amount for every unit, in reading order. */
export function amounts(w: Window, n: number): number[] {
  return Array.from({ length: n }, (_, i) => amountAt(w, positionOf(i, n)));
}
