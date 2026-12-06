// Shot -> explicit instances and baked animation curves. Both engines
// read this one result, so a seed gives the same start everywhere.
import type { Shot } from "./schema";
import { hullPoints, meshFor, type Mesh } from "./shapes";
import { rng } from "./rng";
import { environmentFor, type Environment } from "./studio-lights";

type V3 = [number, number, number];
export interface Instance {
  object: string;
  name: string;
  position: V3;
  quaternion: [number, number, number, number];
  scale: number;
  color: string;
  velocity: V3;
  angular: V3;
}
/** name -> rows of [x, y, z, qx, qy, qz, qw], frames 0 .. frames + 1. */
export type Tracks = Record<string, number[][]>;

export interface Compiled {
  shot: Shot;
  frames: number;
  meshes: Record<string, { mesh: Mesh; hull: number[] }>;
  instances: Instance[];
  environment: Environment;
  /** Objects that are not simulated: fixed, or turning at a set rate. */
  kinematic: Tracks;
  /** Samples at frame -1 .. frames + 1 (index 0 is frame -1). */
  cameraPosition: V3[];
  lightPosition: V3[][];
}

const ease = (t: number) => t * t * (3 - 2 * t);
const lerp = (a: V3, b: V3, t: number): V3 =>
  [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t,
    a[2] + (b[2] - a[2]) * t];

function hexToHsl(h: string): [number, number, number] {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
  const mx = Math.max(r!, g!, b!), mn = Math.min(r!, g!, b!);
  const l = (mx + mn) / 2, d = mx - mn;
  if (d === 0) return [0, 0, l];
  const s = d / (1 - Math.abs(2 * l - 1));
  let hu = mx === r ? ((g! - b!) / d) % 6 : mx === g ? (b! - r!) / d + 2
    : (r! - g!) / d + 4;
  hu = (hu * 60 + 360) % 360;
  return [hu, s, l];
}

function hslToHex(h: number, s: number, l: number): string {
  const c = (1 - Math.abs(2 * l - 1)) * s, x = c * (1 - Math.abs(((h / 60) %
    2) - 1)), m = l - c / 2;
  const k = Math.floor((h % 360) / 60);
  const [r, g, b] = [[c, x, 0], [x, c, 0], [0, c, x], [0, x, c], [x, 0, c],
    [c, 0, x]][k]!;
  return "#" + [r, g, b].map((v) => Math.round(Math.min(1, Math.max(0,
    v! + m)) * 255).toString(16).padStart(2, "0")).join("");
}

function quat(r: () => number): [number, number, number, number] {
  const [u1, u2, u3] = [r(), r(), r()] as [number, number, number];
  const a = Math.sqrt(1 - u1), b = Math.sqrt(u1);
  return [a * Math.sin(2 * Math.PI * u2), a * Math.cos(2 * Math.PI * u2),
    b * Math.sin(2 * Math.PI * u3), b * Math.cos(2 * Math.PI * u3)];
}

function eulerQuat(d: V3): [number, number, number, number] {
  const [x, y, z] = d.map((v) => (v * Math.PI) / 360) as V3;
  const [cx, cy, cz] = [Math.cos(x), Math.cos(y), Math.cos(z)] as V3;
  const [sx, sy, sz] = [Math.sin(x), Math.sin(y), Math.sin(z)] as V3;
  return [sx * cy * cz + cx * sy * sz, cx * sy * cz - sx * cy * sz,
    cx * cy * sz + sx * sy * cz, cx * cy * cz - sx * sy * sz];
}

function scatter(shot: Shot, r: () => number, extent: number): Instance[] {
  const out: Instance[] = [];
  for (const o of shot.objects) {
    const sc = o.scatter;
    const placed: V3[] = [];
    const len = o.model.kind === "bean" ? o.model.length : extent;
    for (let i = 0; i < o.count; i++) {
      let p: V3 = o.position ?? [0, 0, 0];
      if (sc) {
        for (let tries = 0; tries < 400; tries++) {
          p = [sc.center[0] + (r() - 0.5) * sc.size[0],
            sc.center[1] + (r() - 0.5) * sc.size[1],
            sc.center[2] + (r() - 0.5) * sc.size[2]];
          const gap = len * 0.95 + sc.minGap;
          if (placed.every((q) => Math.hypot(p[0] - q[0], p[1] - q[1],
            p[2] - q[2]) > gap)) break;
        }
        placed.push(p);
      }
      const s = 1 + (r() - 0.5) * 2 * o.scaleJitter;
      const [h, sat, l] = hexToHsl(o.material.baseColor);
      const j = o.material.colorJitter;
      const color = hslToHex(h + (r() - 0.5) * 24 * j, sat,
        l * (1 + (r() - 0.5) * 1.1 * j));
      const spin = sc?.spin ?? 0;
      const rad = (o.spinPerSecond ?? [0, 0, 0])
        .map((v) => (v * Math.PI) / 180) as V3;
      const angular: V3 = sc ? [(r() - 0.5) * spin, (r() - 0.5) * spin,
        (r() - 0.5) * spin] : rad;
      out.push({ object: o.id, name: `${o.id}.${String(i).padStart(3, "0")}`,
        position: p,
        quaternion: sc ? quat(r) : eulerQuat(o.rotation), scale: s, color,
        velocity: [0, 0, 0], angular });
    }
  }
  return out;
}

function mulQ(a: number[], b: number[]): number[] {
  const [ax, ay, az, aw] = a as [number, number, number, number];
  const [bx, by, bz, bw] = b as [number, number, number, number];
  return [aw * bx + ax * bw + ay * bz - az * by,
    aw * by - ax * bz + ay * bw + az * bx,
    aw * bz + ax * by - ay * bx + az * bw,
    aw * bw - ax * bx - ay * by - az * bz];
}

function kinematic(shot: Shot, ins: Instance[], frames: number): Tracks {
  const out: Tracks = {};
  const mode = new Map(shot.objects.map((o) => [o.id, o.physics.mode]));
  for (const i of ins) {
    if (mode.get(i.object) === "dynamic") continue;
    const w = Math.hypot(...i.angular);
    const rows: number[][] = [];
    for (let k = 0; k <= frames + 1; k++) {
      const a = (w * k) / shot.canvas.fps / 2;
      const ax = w ? i.angular.map((v) => (v / w) * Math.sin(a)) : [0, 0, 0];
      const q = mulQ([ax[0]!, ax[1]!, ax[2]!, Math.cos(a)], i.quaternion);
      rows.push([...i.position, ...q]);
    }
    out[i.name] = rows;
  }
  return out;
}

export function compileShot(shot: Shot): Compiled {
  const r = rng(shot.seed);
  const frames = Math.round(shot.canvas.seconds * shot.canvas.fps);
  const meshes: Compiled["meshes"] = {};
  for (const o of shot.objects) {
    meshes[o.id] = { mesh: meshFor(o.model), hull: hullPoints(o.model) };
  }
  const c = shot.camera;
  const cameraPosition: V3[] = [];
  const lightPosition: V3[][] = shot.lights.map(() => []);
  for (let f = -1; f <= frames + 1; f++) {
    const t = Math.min(1, Math.max(0, f / frames));
    const e = c.push?.easing === "linear" ? t : ease(t);
    let p = c.push ? lerp(c.position, c.push.toPosition, e) : c.position;
    if (c.orbit) {
      const a = (c.orbit.degrees * Math.PI * ease(t)) / 180;
      const dx = p[0] - c.lookAt[0], dz = p[2] - c.lookAt[2];
      p = [c.lookAt[0] + dx * Math.cos(a) - dz * Math.sin(a), p[1],
        c.lookAt[2] + dx * Math.sin(a) + dz * Math.cos(a)];
    }
    cameraPosition.push(p);
    shot.lights.forEach((l, k) => {
      const w = l.sweep;
      const sec = f / shot.canvas.fps;
      const u = w ? Math.min(1, Math.max(0, (sec - w.from) /
        ((w.until ?? shot.canvas.seconds) - w.from))) : 0;
      lightPosition[k]!.push(w ? lerp(l.position, w.to, ease(u))
        : l.position);
    });
  }
  const instances = scatter(shot, r, 5);
  return { shot, frames, meshes, instances,
    kinematic: kinematic(shot, instances, frames),
    environment: environmentFor(shot),
    cameraPosition, lightPosition };
}
