// Construction grids: circles, golden proportion, modular cells.
// The grid is data first (so a test can read it) and a guide SVG second.
import { P } from "./paper";

export const PHI = (1 + Math.sqrt(5)) / 2;

export type Pt = { x: number; y: number };
export type Circle = { cx: number; cy: number; r: number };
export type Rect = { x: number; y: number; w: number; h: number };

/** Concentric circles on a square, with axes and 45 degree diagonals. */
export function constructionGrid(size: number, rings = 4) {
  const c = size / 2;
  const circles: Circle[] = [];
  for (let i = 1; i <= rings; i++) {
    circles.push({ cx: c, cy: c, r: (c * i) / rings });
  }
  const lines: [Pt, Pt][] = [
    [{ x: 0, y: c }, { x: size, y: c }], [{ x: c, y: 0 }, { x: c, y: size }],
    [{ x: 0, y: 0 }, { x: size, y: size }],
    [{ x: size, y: 0 }, { x: 0, y: size }],
  ];
  return { size, circles, lines };
}

/** The older name, kept so earlier calls still work. */
export const circleGrid = constructionGrid;

/** Golden rectangle cut into squares, spiralling inwards. */
export function goldenGrid(width: number, steps = 6): Rect[] {
  const squares: Rect[] = [];
  let r: Rect = { x: 0, y: 0, w: width, h: width / PHI };
  for (let i = 0; i < steps; i++) {
    const [sq, rest] = cut(r, i % 4);
    squares.push(sq);
    r = rest;
  }
  return squares;
}

function cut(r: Rect, side: number): [Rect, Rect] {
  const s = side % 2 === 0 ? r.h : r.w;
  if (side === 0) return [{ x: r.x, y: r.y, w: s, h: s },
    { x: r.x + s, y: r.y, w: r.w - s, h: r.h }];
  if (side === 1) return [{ x: r.x, y: r.y, w: s, h: s },
    { x: r.x, y: r.y + s, w: r.w, h: r.h - s }];
  if (side === 2) return [{ x: r.x + r.w - s, y: r.y, w: s, h: s },
    { x: r.x, y: r.y, w: r.w - s, h: r.h }];
  return [{ x: r.x, y: r.y + r.h - s, w: s, h: s },
    { x: r.x, y: r.y, w: r.w, h: r.h - s }];
}

/** Equal cells with a gutter; cells are listed row by row. */
export function modularGrid(w: number, h: number, cols: number,
  rows: number, gutter = 0): Rect[] {
  const cw = (w - gutter * (cols - 1)) / cols;
  const ch = (h - gutter * (rows - 1)) / rows;
  const cells: Rect[] = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      cells.push({ x: c * (cw + gutter), y: r * (ch + gutter), w: cw, h: ch });
    }
  }
  return cells;
}

/** Where two guide circles cross, found with paper.js. */
export function crossings(a: Circle, b: Circle): Pt[] {
  const p = P();
  const pa = new p.Path.Circle(new p.Point(a.cx, a.cy), a.r);
  const pb = new p.Path.Circle(new p.Point(b.cx, b.cy), b.r);
  const out = pa.getIntersections(pb).map((i) => ({
    x: i.point.x, y: i.point.y }));
  pa.remove(); pb.remove();
  return out;
}

export function snap(v: number, step: number): number {
  return Math.round(v / step) * step;
}

export function guideSvg(g: ReturnType<typeof constructionGrid>): string {
  const cs = g.circles.map((c) =>
    `<circle cx="${c.cx}" cy="${c.cy}" r="${c.r}"/>`).join("");
  const ls = g.lines.map(([a, b]) =>
    `<path d="M${a.x} ${a.y}L${b.x} ${b.y}"/>`).join("");
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${g.size} ` +
    `${g.size}" fill="none" stroke="#08f" stroke-width="0.5">${cs}${ls}</svg>`;
}
