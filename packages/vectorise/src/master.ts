// The clean master of a generated symbol (LEDGER 5be): outlines with
// few points, true circles, straight lines, exact symmetry where the
// picture means it, no specks. A raw trace is never a master.
import { P } from "@payroll/marketing-vector-kit";
import type paper from "paper";
import { outlines, smooth, type Pt } from "./contour";
import { fitRing } from "./fit";
import {
  bounds, despeck, mirrored, overlapOf, PictureRefused, readMask, type Mask,
} from "./mask";

export const MAX_NODES = 64;
/** A master is on a 100 x 100 grid, centred, as the brand kit's. */
export const GRID = 100;
const INSET = 2;
const SYMMETRIC = 0.96;

export type Master = {
  d: string; nodes: number; circles: number; symmetric: boolean;
  specks: number;
};
export type Cleaned = { master: Master; mask: Mask };

const isCircle = (p: paper.Path) => {
  const c = p.bounds.center;
  const r = p.bounds.width / 2;
  return p.segments.length === 4 && p.segments.every((s) =>
    Math.abs(s.point.getDistance(c) - r) < r * 1e-6);
};

const pathsOf = (i: paper.PathItem): paper.Path[] =>
  i instanceof P().CompoundPath ? (i.children as paper.Path[])
    : [i as paper.Path];

/** Holes wound against their outer shape, so any fill rule draws them. */
function compound(rings: paper.Path[]): paper.PathItem {
  const c = new (P().CompoundPath)({ insert: false, children: rings });
  c.reorient(false, true);
  return c;
}

/** Keeps the left half and mirrors it over the axis. */
function mirrorHalf(shape: paper.PathItem, axis: number): paper.PathItem {
  const p = P(), b = shape.bounds;
  const half = shape.intersect(new p.Path.Rectangle({ insert: false,
    point: [b.x - 1, b.y - 1], size: [axis - b.x + 1, b.height + 2] }),
  { insert: false });
  const other = half.clone({ insert: false });
  other.scale(-1, 1, new p.Point(axis, b.center.y));
  return half.unite(other, { insert: false });
}

/** A circle on the axis is centred on it, two that answer each other
 * are made equal; every other outline is one half and its mirror. */
function evenOut(rings: paper.Path[], tol: number): paper.Path[] {
  const p = P(), axis = compound(rings.map((r) => r.clone({
    insert: false }))).bounds.center.x;
  const round = rings.filter(isCircle), rest = rings.filter((r) =>
    !isCircle(r));
  const even = round.map((c) => {
    const at = c.bounds.center;
    // only a circle off the axis has a twin, of the same size
    const twin = Math.abs(at.x - axis) < tol ? undefined : round.find(
      (o) => o !== c && Math.abs(o.bounds.width - c.bounds.width) < tol
        && Math.abs(o.bounds.center.x - (2 * axis - at.x)) < tol
        && Math.abs(o.bounds.center.y - at.y) < tol);
    const x = Math.abs(at.x - axis) < tol ? axis
      : twin ? (at.x + 2 * axis - twin.bounds.center.x) / 2 : at.x;
    const y = twin ? (at.y + twin.bounds.center.y) / 2 : at.y;
    const radius = twin ? (c.bounds.width + twin.bounds.width) / 4
      : c.bounds.width / 2;
    return new p.Path.Circle({ insert: false, center: [x, y], radius });
  });
  return rest.length
    ? [...pathsOf(mirrorHalf(compound(rest), axis)), ...even] : even;
}

function toGrid(shape: paper.PathItem): void {
  const p = P(), b = shape.bounds;
  const k = (GRID - INSET * 2) / Math.max(b.width, b.height);
  shape.translate(new p.Point(-b.x, -b.y));
  shape.scale(k, new p.Point(0, 0));
  shape.translate(new p.Point((GRID - b.width * k) / 2,
    (GRID - b.height * k) / 2));
}

/** One point where two lie together, none in the middle of a line. */
function tidy(path: paper.Path): void {
  if (isCircle(path)) return;
  for (let i = path.segments.length - 1; i >= 0; i--) {
    if (path.segments.length < 3) return;
    const s = path.segments[i]!, prev = s.previous!, next = s.next!;
    if (s.point.getDistance(next.point) < 0.5) {
      next.handleIn = s.handleIn.clone();
      path.removeSegment(i);
      continue;
    }
    const straight = s.handleIn.isZero() && s.handleOut.isZero()
      && prev.handleOut.isZero() && next.handleIn.isZero();
    const run = next.point.subtract(prev.point);
    const off = Math.abs(run.cross(s.point.subtract(prev.point)))
      / (run.length || 1);
    if (straight && off < 0.3) path.removeSegment(i);
  }
}

export async function cleanMaster(png: Buffer): Promise<Cleaned> {
  const { mask, specks } = despeck(await readMask(png));
  const box = bounds(mask);
  const tol = Math.max(box.w, box.h) * 0.006;
  const rings = outlines(mask).map((r: Pt[]) => fitRing(smooth(r), tol));
  const symmetric = overlapOf(mask, mirrored(mask)) >= SYMMETRIC;
  const shape = compound(symmetric ? evenOut(rings, tol * 3) : rings);
  toGrid(shape);
  pathsOf(shape).forEach(tidy);
  const paths = pathsOf(shape);
  const nodes = paths.reduce((n, x) => n + x.segments.length, 0);
  if (nodes > MAX_NODES) {
    throw new PictureRefused([`${nodes} points after cleaning (limit `
      + `${MAX_NODES}): the symbol is too busy to be a mark`]);
  }
  return { mask, master: { d: shape.pathData, nodes, symmetric, specks,
    circles: paths.filter(isCircle).length } };
}
