// Small-size check: render at set sizes and flag what is lost. Stroke,
// gap and counter widths are measured in both directions on one large
// render and scaled to each size; marks and counters are counted on the
// real render at each size, so fusing shows up where it happens.
import { binary, components, percentile, runs, type Grid,
  type Run } from "./measure";
import { type Raster, renderPng, renderPngWidth } from "./render";

export const SIZES = [16, 24, 32, 80] as const;
/** Height in px of the render the widths are measured on. */
export const MEASURE_PX = 400;

export type Flag = "stem-too-thin" | "marks-fused" | "counters-closed"
  | "gap-too-thin" | "counter-too-small";

export type SizeReport = {
  /** Pixels along `axis`: the height, or the width for a width test. */
  size: number; axis: "height" | "width";
  /** Thinnest stroke in px: the smaller of the two directions. */
  minStemPx: number; minStrokeHPx: number; minStrokeVPx: number;
  /** Narrowest paper between two inks, or null if there is none. */
  minGapPx: number | null;
  /** Smallest enclosed counter, as its narrowest width; null if none. */
  minCounterPx: number | null;
  marks: number; counters: number; flags: Flag[];
};

export type SmallOptions = {
  /** Also test the mark at these widths in px (a lockup at 80 px wide).
   *  Each is reported with `axis: "width"`. */
  widths?: readonly number[];
};

type Geometry = { strokeH: number; strokeV: number;
  gap: number | null; counter: number | null };

const LOW = 0.03;

/** Anti-aliasing edge: a run this short, at the measure size, is noise. */
const EDGE_PX = 2;

/** Narrowest gap as an eye reads it. A counter (paper walled in on all
 *  sides) reads at its body: the median run across it, in the direction
 *  where it is narrower, so a round counter is not judged by the thin
 *  chords where its curve meets a row. Open paper between two inks reads
 *  at its nearest approach: the low percentile of its bounded runs, with
 *  anti-aliasing edge runs dropped. Null if there is no such paper. */
function narrowestGap(g: Grid): number | null {
  const c = components(g, 0);
  const bounded = (d: "h" | "v") =>
    runs(g, 0, d, c.labels).filter((r) => r.bounded);
  const h = bounded("h"), v = bounded("v");
  const found: number[] = [];
  for (let id = 0; id < c.count; id++) {
    const mine = (r: Run) => r.id === id;
    const lens = [h, v].map((l) => l.filter(mine).map((r) => r.len))
      .filter((l) => l.length);
    if (!lens.length) continue;
    if (c.border[id]) {
      const open = lens.flat().filter((n) => n > EDGE_PX);
      const low = percentile(open, LOW);
      if (low !== null) found.push(low);
    } else found.push(Math.min(...lens.map(median)));
  }
  return found.length ? Math.min(...found) : null;
}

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
  return { strokeH: lowest(runs(g, 1, "h")) ?? 0,
    strokeV: lowest(runs(g, 1, "v")) ?? 0,
    gap: narrowestGap(g), counter: smallestCounter(g) };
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

function report(r: Raster, axis: "height" | "width", size: number,
  geo: Geometry, ref: { marks: number; counters: number },
  minPx: number): SizeReport {
  const now = count(r), flags: Flag[] = [];
  const sh = scaled(geo.strokeH, r.height)!;
  const sv = scaled(geo.strokeV, r.height)!;
  const gap = scaled(geo.gap, r.height), cn = scaled(geo.counter, r.height);
  const stem = Math.min(sh, sv);
  if (stem < minPx) flags.push("stem-too-thin");
  if (gap !== null && gap < minPx) flags.push("gap-too-thin");
  if (cn !== null && cn < minPx) flags.push("counter-too-small");
  if (now.marks < ref.marks) flags.push("marks-fused");
  if (now.counters < ref.counters) flags.push("counters-closed");
  return { size, axis, minStemPx: stem, minStrokeHPx: sh,
    minStrokeVPx: sv, minGapPx: gap, minCounterPx: cn, ...now, flags };
}

/** Test at each height in `sizes` and, with `opts.widths`, at each width.
 *  Widths follow the heights in the result. */
export async function smallSizeCheck(svg: string,
  sizes: readonly number[] = SIZES, minPx = 1,
  opts: SmallOptions = {}): Promise<SizeReport[]> {
  const big = await renderPng(svg, MEASURE_PX);
  const geo = geometry(big), ref = count(big);
  const widths = opts.widths ?? [];
  const [hs, ws] = await Promise.all([
    Promise.all(sizes.map((s) => renderPng(svg, s))),
    Promise.all(widths.map((w) => renderPngWidth(svg, w)))]);
  return [
    ...hs.map((r, i) => report(r, "height", sizes[i]!, geo, ref, minPx)),
    ...ws.map((r, i) => report(r, "width", widths[i]!, geo, ref, minPx))];
}
