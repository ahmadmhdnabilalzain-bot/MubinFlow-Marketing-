// Small-size check: render at set sizes and flag what is lost. Stroke,
// gap and counter widths are measured in both directions on one large
// render and scaled to each size; marks and counters are counted on the
// real render at each size, so fusing shows up where it happens.
import { binary, components, percentile, runs, type Grid } from "./measure";
import { type Raster, renderPng } from "./render";

export const SIZES = [16, 24, 32, 80] as const;
/** Height in px of the render the widths are measured on. */
export const MEASURE_PX = 400;

export type Flag = "stem-too-thin" | "marks-fused" | "counters-closed"
  | "gap-too-thin" | "counter-too-small";

export type SizeReport = {
  size: number;
  /** Thinnest stroke in px: the smaller of the two directions. */
  minStemPx: number; minStrokeHPx: number; minStrokeVPx: number;
  /** Narrowest paper between two inks, or null if there is none. */
  minGapPx: number | null;
  /** Smallest enclosed counter, as its narrowest width; null if none. */
  minCounterPx: number | null;
  marks: number; counters: number; flags: Flag[];
};

type Geometry = { strokeH: number; strokeV: number;
  gap: number | null; counter: number | null };

const LOW = 0.03;

function lowest(list: { len: number }[]): number | null {
  return percentile(list.map((r) => r.len), LOW);
}

function median(v: number[]): number {
  return percentile(v, 0.5) ?? 0;
}

/** Narrowest width of each enclosed counter, then the smallest of them. */
function smallestCounter(g: Grid): number | null {
  const c = components(g, 0);
  const h = runs(g, 0, "h", c.labels), v = runs(g, 0, "v", c.labels);
  let best: number | null = null;
  for (let id = 0; id < c.count; id++) {
    if (c.border[id]) continue;
    const mine = (r: { id: number }) => r.id === id;
    const w = Math.min(median(h.filter(mine).map((r) => r.len)),
      median(v.filter(mine).map((r) => r.len)));
    if (best === null || w < best) best = w;
  }
  return best;
}

function geometry(r: Raster): Geometry {
  const g = binary(r);
  const gaps = [...runs(g, 0, "h"), ...runs(g, 0, "v")]
    .filter((x) => x.bounded);
  return { strokeH: lowest(runs(g, 1, "h")) ?? 0,
    strokeV: lowest(runs(g, 1, "v")) ?? 0,
    gap: lowest(gaps), counter: smallestCounter(g) };
}

function count(r: Raster) {
  const g = binary(r);
  const ink = components(g, 1).count;
  const paper = components(g, 0);
  return { marks: ink,
    counters: paper.border.filter((touches) => !touches).length };
}

function scaled(v: number | null, size: number): number | null {
  return v === null ? null : (v * size) / MEASURE_PX;
}

export async function smallSizeCheck(svg: string,
  sizes: readonly number[] = SIZES, minPx = 1): Promise<SizeReport[]> {
  const big = await renderPng(svg, MEASURE_PX);
  const geo = geometry(big), ref = count(big);
  const rasters = await Promise.all(sizes.map((s) => renderPng(svg, s)));
  return rasters.map((r, i) => {
    const size = sizes[i]!, now = count(r), flags: Flag[] = [];
    const sh = scaled(geo.strokeH, size)!, sv = scaled(geo.strokeV, size)!;
    const gap = scaled(geo.gap, size), cn = scaled(geo.counter, size);
    const stem = Math.min(sh, sv);
    if (stem < minPx) flags.push("stem-too-thin");
    if (gap !== null && gap < minPx) flags.push("gap-too-thin");
    if (cn !== null && cn < minPx) flags.push("counter-too-small");
    if (now.marks < ref.marks) flags.push("marks-fused");
    if (now.counters < ref.counters) flags.push("counters-closed");
    return { size, minStemPx: stem, minStrokeHPx: sh, minStrokeVPx: sv,
      minGapPx: gap, minCounterPx: cn, ...now, flags };
  });
}
