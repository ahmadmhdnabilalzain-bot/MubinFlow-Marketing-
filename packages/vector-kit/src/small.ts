// Small-size check: render at set sizes and flag what is lost against the
// largest render. Detail is lost when a stem falls under a pixel, when
// separate marks (dots, letters) fuse, or when a counter closes.
import { type Raster, renderPng } from "./render";

export const SIZES = [16, 24, 32, 96] as const;

export type Flag = "stem-too-thin" | "marks-fused" | "counters-closed";

export type SizeReport = {
  size: number; minStemPx: number; marks: number; counters: number;
  flags: Flag[];
};

type Grid = { w: number; h: number; ink: Uint8Array };

function binary(r: Raster, cut = 128): Grid {
  const ink = new Uint8Array(r.width * r.height);
  for (let i = 0; i < ink.length; i++) {
    ink[i] = r.rgba[i * 4 + 3]! >= cut ? 1 : 0;
  }
  return { w: r.width, h: r.height, ink };
}

/** Count connected regions of `value` (4-connected); background regions
 *  touching the border are the outside and are not counted. */
function regions(g: Grid, value: 0 | 1): number {
  const seen = new Uint8Array(g.ink.length);
  let n = 0;
  for (let s = 0; s < g.ink.length; s++) {
    if (seen[s] || g.ink[s] !== value) continue;
    const outside = flood(g, seen, s, value);
    if (value === 1 || !outside) n++;
  }
  return n;
}

function flood(g: Grid, seen: Uint8Array, start: number, v: number): boolean {
  const stack = [start];
  seen[start] = 1;
  let outside = false;
  while (stack.length) {
    const i = stack.pop()!, x = i % g.w, y = (i / g.w) | 0;
    if (x === 0 || y === 0 || x === g.w - 1 || y === g.h - 1) outside = true;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]] as const) {
      const nx = x + dx, ny = y + dy;
      if (nx < 0 || ny < 0 || nx >= g.w || ny >= g.h) continue;
      const j = ny * g.w + nx;
      if (!seen[j] && g.ink[j] === v) { seen[j] = 1; stack.push(j); }
    }
  }
  return outside;
}

/** Stem width in px: the 10th percentile of horizontal ink run lengths,
 *  read from the antialiased coverage. Only trusted on a large render,
 *  where edge fringes are small against the stem. */
function minStem(r: Raster): number {
  const runs: number[] = [];
  for (let y = 0; y < r.height; y++) {
    let run = 0;
    for (let x = 0; x <= r.width; x++) {
      const a = x < r.width ? r.rgba[(y * r.width + x) * 4 + 3]! / 255 : 0;
      if (a > 0.05) run += a; else if (run > 0) { runs.push(run); run = 0; }
    }
  }
  runs.sort((a, b) => a - b);
  return runs.length ? runs[Math.floor(runs.length * 0.1)]! : 0;
}

function measure(r: Raster, size: number) {
  const g = binary(r);
  return { size, minStemPx: minStem(r), marks: regions(g, 1),
    counters: regions(g, 0) };
}

export async function smallSizeCheck(svg: string,
  sizes: readonly number[] = SIZES, minStemPx = 1): Promise<SizeReport[]> {
  const rasters = await Promise.all(sizes.map((s) => renderPng(svg, s)));
  const ms = rasters.map((r, i) => measure(r, sizes[i]!));
  const ref = ms[ms.length - 1]!;
  return ms.map((m) => {
    const flags: Flag[] = [];
    m.minStemPx = (ref.minStemPx * m.size) / ref.size;
    if (m.minStemPx < minStemPx) flags.push("stem-too-thin");
    if (m.marks < ref.marks) flags.push("marks-fused");
    if (m.counters < ref.counters) flags.push("counters-closed");
    return { ...m, flags };
  });
}
