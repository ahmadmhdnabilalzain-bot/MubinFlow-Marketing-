// The small maths every chart shares: a tidy top for an axis, points
// on a line, and arcs. Pure functions, so the tests can prove them.
export type Pt = [number, number];

/** A tidy top for an axis: 1, 2, 5 or 10 times a power of ten. */
export function niceMax(v: number): number {
  if (!(v > 0)) return 1;
  const p = 10 ** Math.floor(Math.log10(v));
  const f = v / p;
  return (f <= 1 ? 1 : f <= 2 ? 2 : f <= 5 ? 5 : 10) * p;
}

/** The points of a line: equal steps across, each value as a height.
 * `rtl` mirrors the line so time still runs from the reading start. */
export function linePoints(values: number[], w: number, h: number,
  top: number, rtl = false): Pt[] {
  const n = values.length;
  return values.map((v, i) => {
    const x = ((i + 0.5) / n) * w;
    return [Math.round((rtl ? w - x : x) * 10) / 10,
      Math.round((h - (v / top) * h) * 10) / 10] as Pt;
  });
}

export const linePath = (pts: Pt[]): string =>
  pts.map(([x, y], i) => `${i ? "L" : "M"}${x} ${y}`).join(" ");

/** The line closed down to the floor, for an area. */
export function areaPath(pts: Pt[], h: number): string {
  if (pts.length === 0) return "";
  const last = pts[pts.length - 1]!, first = pts[0]!;
  return `${linePath(pts)} L${last[0]} ${h} L${first[0]} ${h} Z`;
}

/** A point on a circle; 0 degrees is straight up, turning clockwise. */
export function polar(cx: number, cy: number, r: number, deg: number): Pt {
  const a = ((deg - 90) * Math.PI) / 180;
  return [Math.round((cx + r * Math.cos(a)) * 100) / 100,
    Math.round((cy + r * Math.sin(a)) * 100) / 100];
}

/** The outline of a ring slice between two angles. */
export function slicePath(cx: number, cy: number, r0: number, r1: number,
  a0: number, a1: number): string {
  const big = a1 - a0 > 180 ? 1 : 0;
  const [x0, y0] = polar(cx, cy, r1, a0), [x1, y1] = polar(cx, cy, r1, a1);
  const [x2, y2] = polar(cx, cy, r0, a1), [x3, y3] = polar(cx, cy, r0, a0);
  return `M${x0} ${y0} A${r1} ${r1} 0 ${big} 1 ${x1} ${y1} `
    + `L${x2} ${y2} A${r0} ${r0} 0 ${big} 0 ${x3} ${y3} Z`;
}

/** Shares of a whole as angles; the last slice ends at 360. */
export function sliceAngles(values: number[]): [number, number][] {
  const sum = values.reduce((a, b) => a + b, 0) || 1;
  let at = 0;
  return values.map((v, i) => {
    const a0 = at;
    at = i === values.length - 1 ? 360 : at + (v / sum) * 360;
    return [a0, at] as [number, number];
  });
}

/** A whole number percentage of a total. */
export const pct = (v: number, total: number): number =>
  total > 0 ? Math.round((v / total) * 100) : 0;
