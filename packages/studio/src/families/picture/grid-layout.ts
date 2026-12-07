// Tile boxes of a split grid, as pure numbers. A tile is a box on the
// layout grid; right-to-left mirrors the columns so the first tile is
// at the reading start.
export interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}

/** Rows of the layout: how many tiles each row holds, top to bottom. */
export const ROWS: Readonly<Record<number, readonly number[]>> = {
  2: [1, 1], 3: [1, 2], 4: [2, 2], 6: [2, 2, 2],
};

export const TILE_COUNTS = Object.keys(ROWS).map(Number);

export interface GridIn {
  count: number;
  width: number;
  height: number;
  gutter: number;
  margin: number;
  rtl: boolean;
}

/** Boxes in reading order. Tiles share the width of their row and the
 * height of the grid equally, with one gutter between neighbours. */
export function gridBoxes(g: GridIn): Box[] {
  const rows = ROWS[g.count];
  if (!rows) throw new RangeError(`no layout for ${g.count} tiles`);
  const innerW = g.width - 2 * g.margin;
  const innerH = g.height - 2 * g.margin;
  const rowH = (innerH - g.gutter * (rows.length - 1)) / rows.length;
  const out: Box[] = [];
  rows.forEach((n, r) => {
    const w = (innerW - g.gutter * (n - 1)) / n;
    for (let c = 0; c < n; c++) {
      const col = g.rtl ? n - 1 - c : c;
      out.push({ x: g.margin + col * (w + g.gutter),
        y: g.margin + r * (rowH + g.gutter), w, h: rowH });
    }
  });
  return out;
}

/** Linear blend of two boxes. */
export function mixBox(a: Box, b: Box, t: number): Box {
  const m = (u: number, v: number): number => u + (v - u) * t;
  return { x: m(a.x, b.x), y: m(a.y, b.y), w: m(a.w, b.w), h: m(a.h, b.h) };
}
