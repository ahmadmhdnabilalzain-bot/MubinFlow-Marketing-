// vectorise: a raster sketch or generated picture to tidy SVG, with
// the node count reported. For sketches and textures only: a logo mark
// is rebuilt on the grid (see skills/logo-designer), never traced.
import { asCircle } from "./circle";
import { nodeCountOf, writePath, type Sub } from "./geometry";
import {
  mergeCollinear, sharpenCorners, snapAxes, straighten, type Tally,
} from "./simplify";
import { readShapes, readSize, writeSvg } from "./svg";
import { trace, type Kind } from "./trace";

export type Options = {
  kind?: Kind;
  speckle?: number;
  /** Handle or node distance, in px, still counted as straight. */
  straightTol?: number;
  /** Degrees from an axis that a line is pulled onto the axis. */
  snapDeg?: number;
  /** Longest chamfer, in px, put back to a sharp corner. */
  cornerLen?: number;
  /** Largest stray from the fitted circle, as a fraction of radius. */
  circleTol?: number;
};

export type Report = {
  nodesBefore: number;
  nodesAfter: number;
  paths: number;
  circles: number;
  straightened: number;
  merged: number;
  snapped: number;
  use: string;
};

export type Result = { svg: string; report: Report };

export const USE_NOTE = "For sketches and textures. A traced path is "
  + "not a final mark: rebuild the logo on the grid.";

export function simplifySvg(raw: string, o: Options = {}): Result {
  const tol = o.straightTol ?? 0.6;
  const t: Tally = { straightened: 0, merged: 0, snapped: 0 };
  const body: string[] = [];
  let before = 0, after = 0, circles = 0;
  for (const sh of readShapes(raw)) {
    before += nodeCountOf(sh.subs);
    const circle = sh.subs.length === 1
      ? asCircle(sh.subs[0]!, o.circleTol ?? 0.03) : null;
    if (circle) {
      circles++;
      after += 4;
      const { cx, cy, r } = circle;
      const n = (v: number) => +v.toFixed(2);
      body.push(`<circle cx="${n(cx)}" cy="${n(cy)}" r="${n(r)}" `
        + `fill="${sh.fill}"/>`);
      continue;
    }
    let subs: Sub[] = straighten(sh.subs, tol, t);
    subs = mergeCollinear(subs, tol, t);
    subs = sharpenCorners(subs, o.cornerLen ?? 12, t);
    subs = snapAxes(subs, o.snapDeg ?? 2, t);
    subs = mergeCollinear(subs, tol, t);
    after += nodeCountOf(subs);
    body.push(`<path d="${writePath(subs)}" fill="${sh.fill}"/>`);
  }
  const report: Report = {
    nodesBefore: before, nodesAfter: after, paths: body.length - circles,
    circles, ...t, use: USE_NOTE,
  };
  return { svg: writeSvg(readSize(raw), body), report };
}

export function vectorise(png: Buffer, o: Options = {}): Result {
  return simplifySvg(trace(png, o.kind ?? "sketch", o.speckle), o);
}

/** Nodes in any SVG made of paths and circles (a circle counts four). */
export function countNodes(svg: string): number {
  const paths = readShapes(svg).reduce((n, s) => n + nodeCountOf(s.subs), 0);
  return paths + 4 * (svg.match(/<circle\b/g)?.length ?? 0);
}

export { parsePath, writePath } from "./geometry";
export type { Kind } from "./trace";
export { WEB_BLOCKS } from "./web-blocks";
export * from "./mask";
export * from "./master";
export * from "./master-check";
export * from "./rival";
