// Shot -> explicit instances and baked animation curves. Both engines
// read this one result, so a seed gives the same start everywhere.
import type { Shot } from "./schema";
import { hullPoints, meshFor, type Mesh } from "./shapes";
import { rng } from "./rng";
import { environmentFor, type Environment } from "./studio-lights";
import { cameraPath, lightPath } from "./camera";
import { backdropFor, surfaceMaterial, type Backdrop } from "./backdrop";
import { panelParts } from "./panel";
import { rigFor } from "./rigs";
import { GlbRefused, resolveGlb, type GlbSpec } from "./model-glb";
import { resolveType, TypeRefused, type TypeSpec } from "./model-type";
import type { Material } from "./schema";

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
  /** Seconds at which a poured instance leaves its source. */
  spawn?: number;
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
  /** Aim and focus point per frame, same indexing as cameraPosition. */
  cameraLookAt: V3[];
  cameraFocus: V3[];
  lightPosition: V3[][];
  backdrop?: Backdrop;
  /** Per-part materials of models that carry their own (panels). */
  parts: Record<string, { material: Material; texture?: string;
    glow?: number }[]>;
  /** Supplied GLB models by object id (see model-glb.ts). */
  glbs?: Record<string, GlbSpec>;
  /** Extruded type by object id (see model-type.ts). */
  types?: Record<string, TypeSpec>;
}

export interface CompileOptions {
  /** Where a supplied model's `file` is looked up; default the cwd. */
  assetDir?: string | undefined;
}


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
      let spawn: number | undefined, vel: V3 = [0, 0, 0];
      if (o.pour) {
        const pr = o.pour, span = (pr.until ?? shot.canvas.seconds * 0.7)
          - pr.from;
        const a = r() * Math.PI * 2, d = pr.radius * Math.sqrt(r());
        p = [pr.source[0] + d * Math.cos(a), pr.source[1] + (r() - 0.5) * 2,
          pr.source[2] + d * Math.sin(a)];
        spawn = pr.from + (span * (i + r() * 0.8)) / o.count;
        vel = [0, -pr.speed, 0];
      } else if (sc) {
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
      const spin = sc?.spin ?? (o.pour ? 4 : 0);
      const rad = (o.spinPerSecond ?? [0, 0, 0])
        .map((v) => (v * Math.PI) / 180) as V3;
      const random = sc || o.pour;
      const angular: V3 = random ? [(r() - 0.5) * spin, (r() - 0.5) * spin,
        (r() - 0.5) * spin] : rad;
      out.push({ object: o.id, name: `${o.id}.${String(i).padStart(3, "0")}`,
        position: p,
        quaternion: random ? quat(r) : eulerQuat(o.rotation), scale: s, color,
        velocity: vel, angular, ...(spawn !== undefined ? { spawn } : {}) });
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

/** Explicit lights and the named rig's lights, one list. */
function expand(input: Shot): Shot {
  const s: Shot = { ...input };
  if (input.lighting) {
    s.lights = [...input.lights, ...rigFor(input.lighting).lights];
  }
  const set = input.set;
  if (set && set.kind !== "seamless") {
    const mat = surfaceMaterial(set)!;
    const size = set.kind === "tabletop" ? set.size : 2 * (set.backDistance
      - 90);
    s.surface = { friction: 0.5, restitution: 0.1, ...input.surface,
      material: mat, size, y: set.y };
  }
  return s;
}

export function compileShot(input: Shot, opt: CompileOptions = {}):
Compiled {
  const shot = expand(input);
  const r = rng(shot.seed);
  const frames = Math.round(shot.canvas.seconds * shot.canvas.fps);
  const meshes: Compiled["meshes"] = {};
  const parts: Compiled["parts"] = {};
  const glbs: Record<string, GlbSpec> = {};
  const types: Record<string, TypeSpec> = {};
  for (const o of shot.objects) {
    if (o.model.kind === "text") {
      if (o.count > 1) {
        throw new TypeRefused(`objects.${o.id}: type is placed once; `
          + "give one object for each copy");
      }
      const t = resolveType(o.model, opt.assetDir ?? process.cwd());
      meshes[o.id] = { mesh: t.mesh, hull: t.hull };
      types[o.id] = t.spec;
      continue;
    }
    if (o.model.kind === "glb") {
      if (o.count > 1) {
        throw new GlbRefused(`objects.${o.id}: a supplied model is placed `
          + "once; give one object for each copy");
      }
      const g = resolveGlb(o.model, opt.assetDir ?? process.cwd());
      meshes[o.id] = { mesh: g.mesh, hull: g.hull };
      glbs[o.id] = g.spec;
      continue;
    }
    meshes[o.id] = { mesh: meshFor(o.model), hull: hullPoints(o.model) };
    if (o.model.kind === "panel") {
      parts[o.id] = panelParts(o.model, o.material);
    }
  }
  const cam = cameraPath(shot, frames);
  const instances = scatter(shot, r, 5);
  const set = input.set;
  const backdrop = shot.render.transparent ? undefined
    : backdropFor(set, set && "y" in set ? set.y : 0);
  return { shot, frames, meshes, instances, parts,
    ...(Object.keys(glbs).length ? { glbs } : {}),
    ...(Object.keys(types).length ? { types } : {}),
    kinematic: kinematic(shot, instances, frames),
    environment: environmentFor(input), ...(backdrop ? { backdrop } : {}),
    cameraPosition: cam.position, cameraLookAt: cam.lookAt,
    cameraFocus: cam.focus, lightPosition: lightPath(shot, frames) };
}
