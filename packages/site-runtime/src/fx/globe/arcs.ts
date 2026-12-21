// Arcs between cities: parsed from the same "from>to" text the studio
// uses, drawn by their own length, ending on the city dots.
import { arcPoints, cityOf, ortho, type City, type View, type Xy }
  from "./geo";

export type Pair = readonly [City, City];

/** The pairs of cities a list of "from>to" texts names. */
export function parseArcs(list: readonly string[]): Pair[] {
  return list.map((s) => {
    const ends = s.split(">").map((q) => q.trim());
    if (ends.length !== 2) {
      throw new Error(`"${s}" is not one arc; write "from>to"`);
    }
    return [cityOf(ends[0] as string), cityOf(ends[1] as string)] as Pair;
  });
}

/** An arc is drawn only when both its cities face the viewer; the
 * short arc between two points of one hemisphere stays in it. */
export function arcFacesViewer([a, b]: Pair, view: View): boolean {
  return ortho(view, a.lat, a.lon).z > 0 && ortho(view, b.lat, b.lon).z > 0;
}

/** The screen points of an arc, lifted `lift` of its length. */
export function arcLine(pair: Pair, view: View, lift: number, n = 48):
  Xy[] {
  return arcPoints(pair[0], pair[1], view, lift, n);
}

/** The first `t` (0 to 1) of a polyline by length, the tip cut
 * exactly where `t` falls. */
export function drawnPart(pts: readonly Xy[], t: number): Xy[] {
  if (pts.length < 2 || t <= 0) return [];
  if (t >= 1) return [...pts];
  const seg = pts.slice(1).map((q, i) =>
    Math.hypot(q[0] - (pts[i] as Xy)[0], q[1] - (pts[i] as Xy)[1]));
  let left = seg.reduce((s, v) => s + v, 0) * t;
  const out: Xy[] = [pts[0] as Xy];
  for (let i = 0; i < seg.length; i++) {
    const len = seg[i] as number;
    const [a, b] = [pts[i] as Xy, pts[i + 1] as Xy];
    if (left >= len) { out.push(b); left -= len; continue; }
    const f = len === 0 ? 0 : left / len;
    out.push([a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f]);
    break;
  }
  return out;
}

export interface Timing { delay: number; duration: number; stagger: number }

/** Progress 0 to 1 of arc `i` at `ms` after the start, eased out. */
export function arcProgress(i: number, ms: number, tm: Timing): number {
  const u = (ms - tm.delay - i * tm.stagger) / Math.max(1, tm.duration);
  const c = Math.min(1, Math.max(0, u));
  return 1 - (1 - c) ** 3;
}
