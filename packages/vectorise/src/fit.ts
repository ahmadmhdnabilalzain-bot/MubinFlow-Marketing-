// An outline as few points: a whole circle as a true circle, a run that
// keeps to its chord as a straight line, the rest as a few curves. The
// outline is cut at its sharp corners first, so a corner stays sharp.
import { P } from "@payroll/marketing-vector-kit";
import type paper from "paper";
import type { Pt } from "./contour";

const dist = (a: Pt, b: Pt) => Math.hypot(a.x - b.x, a.y - b.y);

function lineDist(p: Pt, a: Pt, b: Pt): number {
  const len = dist(a, b) || 1;
  return Math.abs((b.x - a.x) * (a.y - p.y) - (a.x - p.x) * (b.y - a.y))
    / len;
}

/** The centre and radius when the ring is a circle within `tol`. */
export function ringCircle(ring: Pt[], tol: number) {
  const n = ring.length;
  const cx = ring.reduce((s, p) => s + p.x, 0) / n;
  const cy = ring.reduce((s, p) => s + p.y, 0) / n;
  const rs = ring.map((p) => dist(p, { x: cx, y: cy }));
  const r = rs.reduce((s, v) => s + v, 0) / n;
  return r > 0 && Math.max(...rs.map((v) => Math.abs(v - r))) <= tol
    ? { cx, cy, r } : null;
}

/** Indexes where the outline turns by more than 35 degrees. */
export function corners(ring: Pt[], reach: number): number[] {
  const n = ring.length;
  const turn = ring.map((p, i) => {
    const a = ring[(i - reach + n * 2) % n]!, b = ring[(i + reach) % n]!;
    const u = Math.atan2(p.y - a.y, p.x - a.x);
    const v = Math.atan2(b.y - p.y, b.x - p.x);
    return Math.abs(Math.atan2(Math.sin(v - u), Math.cos(v - u)));
  });
  const sharp = turn.map((t, i) => ({ t, i }))
    .filter((c) => c.t > (35 * Math.PI) / 180).sort((a, b) => b.t - a.t);
  const kept: number[] = [];
  for (const c of sharp) {
    const near = kept.some((k) => {
      const gap = Math.abs(k - c.i);
      return Math.min(gap, n - gap) <= reach * 2;
    });
    if (!near) kept.push(c.i);
  }
  return kept.sort((a, b) => a - b);
}

function runSegments(run: Pt[], tol: number): paper.Segment[] {
  const p = P();
  const a = run[0]!, b = run[run.length - 1]!;
  if (run.every((q) => lineDist(q, a, b) <= tol)) {
    return [new p.Segment(new p.Point(a.x, a.y)),
      new p.Segment(new p.Point(b.x, b.y))];
  }
  const path = new p.Path({ insert: false,
    segments: run.map((q) => [q.x, q.y]) });
  path.simplify(tol);
  return path.segments.map((s) => s.clone());
}

/** A closed path for one outline, in the outline's own pixels. */
export function fitRing(ring: Pt[], tol: number): paper.Path {
  const p = P();
  const circle = ringCircle(ring, tol * 1.5);
  if (circle) {
    return new p.Path.Circle({ insert: false,
      center: [circle.cx, circle.cy], radius: circle.r });
  }
  const reach = Math.max(3, Math.round(ring.length / 80));
  const cuts = corners(ring, reach);
  if (!cuts.length) cuts.push(0, Math.floor(ring.length / 2));
  const path = new p.Path({ insert: false, closed: true });
  cuts.forEach((from, k) => {
    const to = cuts[(k + 1) % cuts.length]!;
    const run = to > from ? ring.slice(from, to + 1)
      : [...ring.slice(from), ...ring.slice(0, to + 1)];
    const segs = runSegments(run, tol);
    const last = path.lastSegment;
    if (last) last.handleOut = segs[0]!.handleOut;
    path.addSegments(last ? segs.slice(1) : segs);
  });
  // the walk ends where it began: that point is kept once
  path.firstSegment.handleIn = path.lastSegment.handleIn;
  path.removeSegment(path.segments.length - 1);
  return path;
}
