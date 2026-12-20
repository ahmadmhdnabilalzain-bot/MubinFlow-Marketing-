// The camera path: a Catmull-Rom curve through a few points, the
// camera looking a little further along it. Right-to-left pages mirror
// the sideways axis. Progress is clamped, so a still is progress 0.
export type Vec3 = [number, number, number];

export interface PathSpec { points: Vec3[]; look: Vec3[] }

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

function catmull(p0: number, p1: number, p2: number, p3: number,
  t: number): number {
  const t2 = t * t, t3 = t2 * t;
  return 0.5 * (2 * p1 + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3)
    * t2 + (-p0 + 3 * p1 - 3 * p2 + p3) * t3);
}

export function pathPoint(pts: Vec3[], progress: number): Vec3 {
  if (pts.length < 2) throw new Error("a path needs two points");
  const span = pts.length - 1;
  const f = clamp01(progress) * span;
  const i = Math.min(span - 1, Math.floor(f));
  const at = (k: number) => pts[Math.min(span, Math.max(0, k))]!;
  const t = f - i;
  return [0, 1, 2].map((a) => catmull(at(i - 1)[a]!, at(i)[a]!,
    at(i + 1)[a]!, at(i + 2)[a]!, t)) as Vec3;
}

export const mirror = (v: Vec3, rtl: boolean | undefined): Vec3 =>
  rtl ? [-v[0], v[1], v[2]] : v;

/** Where the camera stands and what it looks at, at progress 0..1. */
export function cameraAt(spec: PathSpec, progress: number,
  rtl?: boolean): { position: Vec3; target: Vec3 } {
  return { position: mirror(pathPoint(spec.points, progress), rtl),
    target: mirror(pathPoint(spec.look, progress), rtl) };
}
