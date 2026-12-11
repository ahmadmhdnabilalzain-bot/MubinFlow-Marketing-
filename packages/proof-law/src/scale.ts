// Two numbers drive the whole system: BASE (px) and RATIO.
// The type scale is BASE * RATIO^step. The grid, the spacing and the
// page margin are the same two numbers: one unit is BASE, the gutter
// is one unit, the margin is RATIO squared units.
export const BASE = 18;
export const RATIO = 1.25;
export const COLUMNS = 12;

export type Step = -2 | -1 | 0 | 1 | 2 | 3 | 4 | 5 | 6;
export const STEPS: Step[] = [-2, -1, 0, 1, 2, 3, 4, 5, 6];

const round = (n: number, d = 3): number => Number(n.toFixed(d));

export function stepPx(step: number, base = BASE, ratio = RATIO): number {
  return round(base * Math.pow(ratio, step));
}

export function stepRem(step: number, base = BASE, ratio = RATIO): number {
  return round(stepPx(step, base, ratio) / 16);
}

export interface Grid {
  columns: number;
  gutter: number;
  margin: number;
  /** Width of one column when the content box is `width` px wide. */
  column: (width: number) => number;
}

export function makeGrid(base = BASE, ratio = RATIO): Grid {
  const gutter = base;
  const margin = round(base * ratio * ratio);
  return {
    columns: COLUMNS, gutter, margin,
    column: (width) => round((width - gutter * (COLUMNS - 1)) / COLUMNS),
  };
}

// Arabic runs larger than Latin at one size: its x-height is lower.
export const ARABIC_SCALE = 1.1;
export const LEADING = { en: 1.55, ar: 1.85 } as const;
export const HEADING_LEADING = { en: 1.08, ar: 1.4 } as const;
