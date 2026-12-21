// The rig: joints in a tree, layers hung on them. Pivots are in rig
// units at rest, so a joint's turn is T(pivot) R(angle) T(-pivot) and
// the chain multiplies without extra offsets.
import { parsePath } from '../graphics/pathkit';

export type Mat = readonly [number, number, number, number, number, number];
export type Kind = 'image' | 'rect' | 'ellipse' | 'path';

export interface Spring {
  stiffness: number;
  damping: number;
}
export interface Joint {
  id: string;
  parent?: string;
  pivot: [number, number];
  /** Limits on the total angle, degrees (rest plus pose). */
  min: number;
  max: number;
  rest: number;
  spring?: Spring;
}
export interface RigLayer {
  id: string;
  joint: string;
  kind: Kind;
  /** Rest box in rig units: x, y, width, height. */
  box: [number, number, number, number];
  source?: string;
  fill?: string;
  d?: string;
  order: number;
}
export interface Rig {
  size: [number, number];
  joints: Joint[];
  layers: RigLayer[];
}

const ID: Mat = [1, 0, 0, 1, 0, 0];
export const mul = (a: Mat, b: Mat): Mat => [
  a[0] * b[0] + a[2] * b[1], a[1] * b[0] + a[3] * b[1],
  a[0] * b[2] + a[2] * b[3], a[1] * b[2] + a[3] * b[3],
  a[0] * b[4] + a[2] * b[5] + a[4], a[1] * b[4] + a[3] * b[5] + a[5]];

export function rotateAbout(px: number, py: number, deg: number): Mat {
  const r = (deg * Math.PI) / 180;
  const c = Math.cos(r);
  const s = Math.sin(r);
  return [c, s, -s, c, px - c * px + s * py, py - s * px - c * py];
}

export const apply = (m: Mat, x: number, y: number): [number, number] =>
  [m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]];

export function clampAngle(j: Pick<Joint, 'min' | 'max'>, deg: number): number {
  return Math.min(j.max, Math.max(j.min, deg));
}

/** World matrix of every joint for the given total angles (degrees). */
export function worldMatrices(
  rig: Rig, angles: Readonly<Record<string, number>>,
): Record<string, Mat> {
  const out: Record<string, Mat> = Object.create(null);
  const byId = new Map(rig.joints.map((j) => [j.id, j]));
  const build = (j: Joint): Mat => {
    const done = out[j.id];
    if (done) return done;
    const up = j.parent ? build(byId.get(j.parent) as Joint) : ID;
    const own = rotateAbout(j.pivot[0], j.pivot[1], angles[j.id] ?? 0);
    return (out[j.id] = mul(up, own));
  };
  for (const j of rig.joints) build(j);
  return out;
}

/** Largest spring values the frame-by-frame solver stays stable at. */
export const MAX_STIFFNESS = 20000;
export const MAX_DAMPING = 100;

const KINDS = ['image', 'rect', 'ellipse', 'path'];
const num = (v: unknown): v is number =>
  typeof v === 'number' && Number.isFinite(v);
const pair = (v: unknown, n: number): v is number[] =>
  Array.isArray(v) && v.length === n && v.every(num);
type Raw = Record<string, any>;

function checkJoints(joints: Raw[], out: string[]): void {
  const ids = new Set<string>();
  for (const j of joints) {
    const id = String(j?.id ?? '');
    if (!id) { out.push('every joint needs an id'); continue; }
    if (ids.has(id)) out.push(`two joints named "${id}": ids are unique`);
    ids.add(id);
    if (!pair(j.pivot, 2)) out.push(`joint "${id}" needs a pivot [x, y]`);
    for (const k of ['min', 'max', 'rest'] as const) {
      if (j[k] !== undefined && !num(j[k])) {
        out.push(`joint "${id}": ${k} must be a number of degrees`);
      }
    }
    if ((j.min ?? -180) > (j.max ?? 180)) {
      out.push(`joint "${id}": min ${j.min} is above its max ${j.max}`);
    }
    const sp = j.spring;
    if (sp && !(num(sp.stiffness) && sp.stiffness > 0 && num(sp.damping)
      && sp.damping >= 0)) {
      out.push(`joint "${id}": spring needs a stiffness above 0 and a `
        + 'damping of 0 or more');
    } else if (sp && (sp.stiffness > MAX_STIFFNESS
      || sp.damping > MAX_DAMPING)) {
      out.push(`joint "${id}": spring stiffness may be at most `
        + `${MAX_STIFFNESS} and damping at most ${MAX_DAMPING}, or the `
        + 'swing cannot be worked out frame by frame');
    }
  }
  const byId = new Map(joints.map((j) => [String(j?.id), j]));
  for (const j of joints) {
    if (j?.parent !== undefined && !byId.has(j.parent)) {
      out.push(`joint "${j.id}": parent "${j.parent}" is no joint of `
        + 'this rig');
    }
  }
  checkTree(joints, byId, out);
}

function checkTree(
  joints: Raw[], byId: Map<string, Raw>, out: string[],
): void {
  for (const j of joints) {
    const seen = new Set<string>();
    let at: Raw | undefined = j;
    let cycle = false;
    let under = false;
    while (at?.parent !== undefined) {
      if (seen.has(at.id)) { cycle = true; break; }
      seen.add(at.id);
      at = byId.get(at.parent);
      if (at?.spring && j.spring) under = true;
    }
    if (cycle) out.push(`joint "${j.id}" sits in a cycle of parents`);
    if (under) {
      out.push(`joint "${j.id}": a spring under another spring is not `
        + 'supported; put the spring on the tip only');
    }
  }
}

function checkLayers(layers: Raw[], joints: Set<string>, out: string[]):
  void {
  const ids = new Set<string>();
  for (const l of layers) {
    const id = String(l?.id ?? '');
    if (!id) { out.push('every layer needs an id'); continue; }
    if (ids.has(id)) out.push(`two layers named "${id}": ids are unique`);
    ids.add(id);
    if (!joints.has(l.joint)) {
      out.push(`layer "${id}": joint "${l.joint}" is no joint of this rig`);
    }
    if (!KINDS.includes(l.kind)) {
      out.push(`layer "${id}": kind must be one of ${KINDS.join(', ')}`);
    }
    if (!pair(l.box, 4) || l.box[2]! <= 0 || l.box[3]! <= 0) {
      out.push(`layer "${id}" needs a box [x, y, width, height] with a `
        + 'width and height above 0');
    }
    if (l.kind === 'image' && !l.source) {
      out.push(`layer "${id}" is an image and needs a source`);
    }
    if (l.kind === 'path') {
      try { parsePath(l.d ?? ''); } catch (e) {
        out.push(`layer "${id}": ${(e as Error).message}`);
      }
    }
  }
}

/** Every reason the rig cannot be used, as sentences. */
export function validateRig(raw: unknown): string[] {
  const out: string[] = [];
  const r = raw as Raw;
  if (!r || typeof r !== 'object' || Array.isArray(r)) {
    return ['rig must be an object with size, joints and layers'];
  }
  if (!pair(r.size, 2) || r.size[0]! <= 0 || r.size[1]! <= 0) {
    out.push('rig size must be [width, height] above 0');
  }
  if (!Array.isArray(r.joints) || r.joints.length === 0) {
    out.push('rig needs at least one joint');
  } else checkJoints(r.joints, out);
  if (!Array.isArray(r.layers) || r.layers.length === 0
    || r.layers.length > 40) {
    out.push('rig needs 1 to 40 layers');
  } else if (Array.isArray(r.joints)) {
    checkLayers(r.layers, new Set(r.joints.map((j: Raw) => j?.id)), out);
  }
  return out;
}

/** Read rig JSON text; refuses with every reason in one message. */
export function parseRig(text: string): Rig {
  let raw: unknown;
  try { raw = JSON.parse(text); } catch (e) {
    throw new Error(`rig is not valid JSON (${(e as Error).message})`);
  }
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    throw new Error('rig must be an object with size, joints and layers');
  }
  const why = validateRig(raw);
  if (why.length) throw new Error(why.join('; '));
  const r = raw as Raw;
  return { size: r.size, layers: r.layers.map((l: Raw, i: number) =>
    ({ ...l, order: l.order ?? i })),
  joints: r.joints.map((j: Raw) => ({ ...j, min: j.min ?? -180,
    max: j.max ?? 180, rest: j.rest ?? 0 })) };
}
