// Camera and light paths: one sample per frame, frame -1 .. frames + 1,
// shared by both engines (index 0 is frame -1).
import { pathSampler } from "./camera-path";
import { ease } from "./easing";
import { boundPoints, solveFrame } from "./framing";
import type { Shot } from "./schema";

type V3 = [number, number, number];
const lerp = (a: V3, b: V3, t: number): V3 =>
  [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t,
    a[2] + (b[2] - a[2]) * t];

export interface CameraPath { position: V3[]; lookAt: V3[]; focus: V3[] }

function objectPoint(shot: Shot, id: string): V3 {
  const o = shot.objects.find((x) => x.id === id);
  if (!o) throw new Error(`focusPull: no object "${id}"`);
  const p = o.position ?? o.scatter?.center ?? [0, 0, 0];
  return [p[0], p[1], p[2]];
}

function focusAt(shot: Shot, sec: number): V3 {
  const c = shot.camera;
  const fp = c.focusPull;
  if (!fp) return c.dof?.focus ?? c.lookAt;
  const pts = fp.keys.map((k) => [k.at, typeof k.focus === "string"
    ? objectPoint(shot, k.focus) : k.focus] as [number, V3]);
  if (sec <= pts[0]![0]) return pts[0]![1];
  for (let i = 0; i + 1 < pts.length; i++) {
    const [t0, a] = pts[i]!, [t1, b] = pts[i + 1]!;
    if (sec <= t1) return lerp(a, b, ease(fp.easing, (sec - t0) / (t1 - t0)));
  }
  return pts.at(-1)![1];
}

function lookKey(shot: Shot, v: V3 | string | undefined): V3 {
  if (v === undefined) return shot.camera.lookAt;
  return typeof v === "string" ? objectPoint(shot, v) : v;
}

function flyPath(shot: Shot, frames: number): CameraPath {
  const p = shot.camera.path!, fps = shot.canvas.fps;
  const at = pathSampler({ ends: p.ends, keys: p.keys.map((k) => ({
    at: k.at, position: k.position, lookAt: lookKey(shot, k.lookAt) })) });
  const out: CameraPath = { position: [], lookAt: [], focus: [] };
  for (let f = -1; f <= frames + 1; f++) {
    const s = at(f / fps);
    out.position.push(s.position);
    out.lookAt.push(s.lookAt);
    out.focus.push(focusAt(shot, f / fps));
  }
  return out;
}

export function cameraPath(shot: Shot, frames: number): CameraPath {
  if (shot.camera.path) return flyPath(shot, frames);
  const c = shot.camera, fps = shot.canvas.fps;
  const aspect = shot.canvas.width / shot.canvas.height;
  const out: CameraPath = { position: [], lookAt: [], focus: [] };
  const pts = c.frame ? c.frame.subjects.flatMap((s) =>
    boundPoints(shot, s)) : [];
  for (let f = -1; f <= frames + 1; f++) {
    const t = Math.min(1, Math.max(0, f / frames));
    const e = ease(c.push?.easing, t);
    let p = c.push ? lerp(c.position, c.push.toPosition, e) : c.position;
    if (c.orbit) {
      const a = (c.orbit.degrees * Math.PI * ease(c.orbit.easing, t)) / 180;
      const dx = p[0] - c.lookAt[0], dz = p[2] - c.lookAt[2];
      p = [c.lookAt[0] + dx * Math.cos(a) - dz * Math.sin(a), p[1],
        c.lookAt[2] + dx * Math.sin(a) + dz * Math.cos(a)];
    }
    let look = c.lookAt;
    if (c.frame) {
      const fr = c.frame;
      const fill = fr.fill + ((fr.fillTo ?? fr.fill) - fr.fill) * e;
      const s = solveFrame(pts, [p[0] - c.lookAt[0], p[1] - c.lookAt[1],
        p[2] - c.lookAt[2]], fill, fr.safe, c.fov, aspect);
      p = s.position;
      look = s.lookAt;
    }
    out.position.push(p);
    out.lookAt.push(look);
    out.focus.push(focusAt(shot, f / fps));
  }
  return out;
}

export function lightPath(shot: Shot, frames: number): V3[][] {
  const out: V3[][] = shot.lights.map(() => []);
  for (let f = -1; f <= frames + 1; f++) {
    shot.lights.forEach((l, k) => {
      const w = l.sweep;
      const sec = f / shot.canvas.fps;
      const u = w ? Math.min(1, Math.max(0, (sec - w.from) /
        ((w.until ?? shot.canvas.seconds) - w.from))) : 0;
      out[k]!.push(w ? lerp(l.position, w.to, ease(w.easing, u))
        : l.position);
    });
  }
  return out;
}
