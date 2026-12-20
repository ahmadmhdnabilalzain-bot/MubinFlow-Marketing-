// Which nodes of a loaded model are parts, and where each one slides.
// A part is a node whose name starts with the prefix (default "part_").
// Each part moves along its own axis, read from the node's extras
// (`explodeAxis`) or, when none is given, the straight axis that points
// most nearly from the model's centre to the part. Positions are kept
// in the model's own frame, so a spinning or scaled model still opens
// the same way. Nothing here needs a GPU.
import { Box3, Matrix4, Vector3, type Object3D } from "three";

export const DEFAULT_PREFIX = "part_";

export interface Part {
  name: string; node: Object3D; label: string; labelAr: string | null;
  rest: Vector3;    // the node's own local position at rest
  home: Vector3;    // its origin in the model frame at rest
  axis: Vector3;    // unit direction in the model frame
  reach: number;    // multiplier on the model's spread distance
}
export type PartCheck =
  | { ok: true; parts: Part[]; radius: number }
  | { ok: false; reason: string };

const clamp01 = (x: number): number =>
  Number.isFinite(x) ? Math.min(1, Math.max(0, x)) : 0;

export const isPart = (name: string, prefix = DEFAULT_PREFIX): boolean =>
  prefix !== "" && name.toLowerCase().startsWith(prefix.toLowerCase());

export function humanise(name: string, prefix = DEFAULT_PREFIX): string {
  const raw = (isPart(name, prefix) ? name.slice(prefix.length) : name)
    .replace(/[_\-.]+/g, " ").trim();
  return raw ? raw[0]!.toUpperCase() + raw.slice(1) : name;
}

// The extras axis is [x, y, z]; anything else (short, NaN, zero) is
// not an axis and the default is used.
function readAxis(v: unknown): Vector3 | null {
  if (!Array.isArray(v) || v.length !== 3) return null;
  const a = new Vector3(Number(v[0]), Number(v[1]), Number(v[2]));
  if (![a.x, a.y, a.z].every(Number.isFinite) || a.lengthSq() < 1e-12) {
    return null;
  }
  return a.normalize();
}

// The straight axis (x, y or z, with its sign) closest to `v`; +Y when
// the part sits on the centre and so points nowhere.
export function snapAxis(v: Vector3): Vector3 {
  const ax = Math.abs(v.x), ay = Math.abs(v.y), az = Math.abs(v.z);
  if (Math.max(ax, ay, az) < 1e-6) return new Vector3(0, 1, 0);
  if (ay >= ax && ay >= az) return new Vector3(0, Math.sign(v.y), 0);
  return ax >= az ? new Vector3(Math.sign(v.x), 0, 0) :
    new Vector3(0, 0, Math.sign(v.z));
}

// Nested parts are one part: the outer node carries its children.
function collect(root: Object3D, prefix: string): Object3D[] {
  const out: Object3D[] = [];
  const walk = (n: Object3D) => {
    for (const c of n.children) {
      if (isPart(c.name, prefix)) out.push(c);
      else walk(c);
    }
  };
  walk(root);
  return out;
}

export interface FindOptions { prefix?: string; snap?: boolean }

export function findParts(root: Object3D, o: FindOptions = {}): PartCheck {
  const prefix = o.prefix ?? DEFAULT_PREFIX;
  const nodes = collect(root, prefix);
  if (nodes.length === 0) {
    return { ok: false, reason: `no parts named ${prefix}*: ` +
      "name each part in the model before it can open" };
  }
  root.updateMatrixWorld(true);
  const toRoot = new Matrix4().copy(root.matrixWorld).invert();
  const centres = nodes.map((n) => {
    const b = new Box3().setFromObject(n);
    const w = b.isEmpty() ? n.getWorldPosition(new Vector3()) :
      b.getCenter(new Vector3());
    return w.applyMatrix4(toRoot);
  });
  const mid = centres.reduce((s, c) => s.add(c), new Vector3())
    .divideScalar(nodes.length);
  const whole = new Box3();
  centres.forEach((c) => whole.expandByPoint(c));
  const all = new Box3().setFromObject(root).applyMatrix4(toRoot);
  const radius = Math.max(1e-6, (all.isEmpty() ? whole : all)
    .getSize(new Vector3()).length() / 2);
  const parts = nodes.map((node, i): Part => {
    const radial = centres[i]!.clone().sub(mid);
    const axis = readAxis(node.userData["explodeAxis"]) ??
      (o.snap === false && radial.lengthSq() > 1e-12 ?
        radial.normalize() : snapAxis(radial));
    const reach = Number(node.userData["explodeReach"]);
    return { name: node.name, node,
      label: String(node.userData["label"] ?? humanise(node.name, prefix)),
      labelAr: typeof node.userData["labelAr"] === "string" ?
        node.userData["labelAr"] : null,
      rest: node.position.clone(),
      home: node.getWorldPosition(new Vector3()).applyMatrix4(toRoot),
      axis, reach: Number.isFinite(reach) && reach > 0 ? reach : 1 };
  });
  return { ok: true, parts, radius };
}

// One part's own progress: parts leave in order, one after another,
// and all arrive together at 1. `stagger` is the share of the scroll
// spent on the lag between the first part and the last.
export function partProgress(p: number, index: number, count: number,
  stagger = 0.3): number {
  const s = count > 1 ? Math.min(0.9, Math.max(0, stagger)) : 0;
  const start = count > 1 ? s * index / (count - 1) : 0;
  const t = clamp01((clamp01(p) - start) / (1 - s));
  return t * t * (3 - 2 * t);
}

export interface Pose { spread?: number; stagger?: number }

// Where a part's origin is, in the model frame, at scroll progress p.
export function partPoint(part: Part, p: number, i: number, n: number,
  radius: number, pose: Pose = {}): Vector3 {
  const d = radius * (pose.spread ?? 1) * part.reach *
    partProgress(p, i, n, pose.stagger);
  return part.home.clone().addScaledVector(part.axis, d);
}

// Move every part for progress p. The model frame is turned back into
// each parent's own frame, so nested and scaled parents still work.
export function applyExplode(root: Object3D, parts: Part[], radius: number,
  p: number, pose: Pose = {}): void {
  root.updateMatrixWorld(true);
  parts.forEach((part, i) => {
    const parent = part.node.parent;
    if (!parent) return;
    const m = new Matrix4().copy(parent.matrixWorld).invert()
      .multiply(root.matrixWorld);
    const target = partPoint(part, p, i, parts.length, radius, pose);
    // the move in the parent's frame: target less home, both carried
    // through the same matrix, added to where the node rests
    const delta = target.applyMatrix4(m).sub(
      part.home.clone().applyMatrix4(m));
    part.node.position.copy(part.rest).add(delta);
  });
  root.updateMatrixWorld(true);
}

export function restParts(parts: Part[]): void {
  for (const p of parts) p.node.position.copy(p.rest);
}
