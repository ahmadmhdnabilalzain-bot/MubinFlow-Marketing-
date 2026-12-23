// Reads a Lottie file's size, rate and length, and lists in words what
// the browser player cannot draw. Nothing here runs the animation.
import fs from 'node:fs';

export interface LottieProbe {
  version: string;
  width: number;
  height: number;
  /** Frames a second of the file. */
  fps: number;
  /** First and last frame of the work area (the last is not drawn). */
  inFrame: number;
  outFrame: number;
  /** Frames the file holds: outFrame - inFrame. */
  frames: number;
  seconds: number;
  layers: number;
  /** What the player cannot draw, one sentence each. */
  unsupported: string[];
}

type Obj = Record<string, unknown>;
const isObj = (v: unknown): v is Obj =>
  typeof v === 'object' && v !== null && !Array.isArray(v);

function num(o: Obj, key: string, what: string): number {
  const v = o[key];
  if (typeof v !== 'number' || !Number.isFinite(v)) {
    throw new Error(`Lottie file has no usable ${what} ("${key}")`);
  }
  return v;
}

const label = (l: Obj): string =>
  typeof l.nm === 'string' && l.nm ? `"${l.nm}"` : `number ${l.ind ?? '?'}`;

/** True when any property under `v` carries an expression string. */
function hasExpression(v: unknown): boolean {
  if (Array.isArray(v)) return v.some(hasExpression);
  if (!isObj(v)) return false;
  if (typeof v.x === 'string' && 'k' in v) return true;
  return Object.values(v).some(hasExpression);
}

function shapeFaults(shapes: unknown, name: string, out: Set<string>): void {
  if (!Array.isArray(shapes)) return;
  for (const s of shapes) {
    if (!isObj(s)) continue;
    if (s.ty === 'mm') {
      out.add(`merge paths in layer ${name}: the player does not combine `
        + 'shapes, so they are drawn as separate shapes');
    }
    shapeFaults(s.it, name, out);
  }
}

function layerFaults(l: Obj, assets: Map<string, Obj>, out: Set<string>) {
  const name = label(l);
  if (l.ddd === 1) {
    out.add(`3D layer ${name}: the player draws it flat, with no depth`);
  }
  if (l.ty === 5) {
    out.add(`text layer ${name}: it needs its font in the browser, so `
      + 'turn the words into shapes instead');
  }
  if (l.ty === 6) {
    out.add(`audio layer ${name}: sound is not part of the picture frames`);
  }
  if (Array.isArray(l.ef) && l.ef.length > 0) {
    out.add(`layer effects on ${name}: the player draws only a few effects, `
      + 'so they may be missing');
  }
  if (hasExpression(l.ks) || hasExpression(l.shapes)) {
    out.add(`expressions on layer ${name}: they are not run, so the layer `
      + 'keeps its plain keyframe values');
  }
  if (l.ty === 2) externalImage(l, name, assets, out);
  shapeFaults(l.shapes, name, out);
}

function externalImage(l: Obj, name: string, assets: Map<string, Obj>,
  out: Set<string>): void {
  const a = assets.get(String(l.refId));
  const embedded = a && a.e === 1;
  if (!embedded) {
    out.add(`image layer ${name} points to a separate picture file, which `
      + 'is not loaded; embed the picture in the file');
  }
}

function walk(layers: unknown, assets: Map<string, Obj>, out: Set<string>,
  seen: Set<string>): number {
  if (!Array.isArray(layers)) return 0;
  let n = 0;
  for (const l of layers) {
    if (!isObj(l)) continue;
    n += 1;
    layerFaults(l, assets, out);
    const pre = typeof l.refId === 'string' ? assets.get(l.refId) : undefined;
    if (l.ty === 0 && pre && !seen.has(String(l.refId))) {
      seen.add(String(l.refId));
      n += walk(pre.layers, assets, out, seen);
    }
  }
  return n;
}

/** Reads a Lottie document (text or already parsed). */
export function probeLottie(input: string | object): LottieProbe {
  let doc: unknown = input;
  if (typeof input === 'string') {
    try { doc = JSON.parse(input); } catch {
      throw new Error('Lottie file is not valid JSON');
    }
  }
  if (!isObj(doc)) throw new Error('Lottie file is not a JSON object');
  const width = num(doc, 'w', 'width');
  const height = num(doc, 'h', 'height');
  const fps = num(doc, 'fr', 'frame rate');
  const inFrame = num(doc, 'ip', 'first frame');
  const outFrame = num(doc, 'op', 'last frame');
  if (width <= 0 || height <= 0) throw new Error('Lottie size is not positive');
  if (fps <= 0) throw new Error('Lottie frame rate is not positive');
  if (outFrame <= inFrame) {
    throw new Error('Lottie last frame is not after its first frame');
  }
  const assets = new Map<string, Obj>();
  for (const a of Array.isArray(doc.assets) ? doc.assets : []) {
    if (isObj(a) && typeof a.id === 'string') assets.set(a.id, a);
  }
  const unsupported = new Set<string>();
  const layers = walk(doc.layers, assets, unsupported, new Set());
  const frames = Math.floor(outFrame - inFrame);
  return { version: typeof doc.v === 'string' ? doc.v : 'unknown', width,
    height, fps, inFrame, outFrame, frames, seconds: (outFrame - inFrame) / fps,
    layers, unsupported: [...unsupported] };
}

/** Reads a Lottie file from disk. */
export function probeLottieFile(file: string): LottieProbe {
  return probeLottie(fs.readFileSync(file, 'utf8'));
}
