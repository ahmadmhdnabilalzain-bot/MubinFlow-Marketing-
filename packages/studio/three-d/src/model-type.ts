// Extruded type as a model of a 3D shot. The font file is read here,
// once: HarfBuzz shapes the line (so Arabic keeps its joined forms),
// each glyph's outline is flattened and cut into solids with an optional
// rounded edge, and the result is one mesh both engines draw as it is.
// Refused in words: an unknown licence, a file that is not a font, a
// letter the font lacks, mixed scripts, too many glyphs or triangles.
import { existsSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import * as hb from "harfbuzzjs";
import type { Mesh } from "./shapes";
import type { TextModel } from "./schema";
import { extrude, type P2 } from "./type-extrude";
import { shapesOf } from "./type-outline";

type V3 = [number, number, number];

/** A text model refused in words a writer can act on. */
export class TypeRefused extends Error {}

/** At most 32 shaped glyphs, 8 MB of font, 400,000 triangles. */
export const TYPE_LIMITS = { maxGlyphs: 32, maxBytes: 8 * 1024 * 1024,
  maxTriangles: 400_000 } as const;

/** What the engines and the tests are told about one text model. */
export interface TypeSpec {
  /** Bounds of the solid in cm: base on the floor, centred. */
  bounds: { min: V3; max: V3 };
  /** Glyph ids in drawing order, left to right as seen. */
  glyphIds: number[];
  direction: "ltr" | "rtl";
  triangles: number;
  font: { file: string; licence: string; source: string };
}

const ARABIC = new RegExp("[\\u0600-\\u06ff\\u0750-\\u077f\\u08a0-\\u08ff"
  + "\\ufb50-\\ufdff\\ufe70-\\ufeff]");
const LATIN = /[A-Za-z\u00c0-\u024f]/;
const FONT_MAGIC = [0x00010000, 0x4f54544f, 0x74727565];

interface Face { font: hb.Font; upem: number }
const faces = new Map<string, Face>();

function loadFace(file: string): Face {
  const st = statSync(file), key = `${file}:${st.size}:${st.mtimeMs}`;
  const hit = faces.get(key);
  if (hit) return hit;
  if (st.size > TYPE_LIMITS.maxBytes) {
    throw new TypeRefused(`the font is ${st.size} bytes; the limit is `
      + `${TYPE_LIMITS.maxBytes} (8 MB)`);
  }
  const bytes = readFileSync(file);
  if (bytes.length < 12 || !FONT_MAGIC.includes(bytes.readUInt32BE(0))) {
    throw new TypeRefused("the font is not a TTF or OTF file (WOFF and "
      + "font collections are not read)");
  }
  const face = new hb.Face(new hb.Blob(new Uint8Array(bytes)));
  const made = { font: new hb.Font(face), upem: face.upem };
  faces.set(key, made);
  return made;
}

interface Placed { id: number; x: number; y: number }
interface Run { text: string; rtl: boolean }

/** Digits keep their order inside a right-to-left line. */
function runsOf(text: string, rtl: boolean): Run[] {
  return text.split(/(\d+)/).filter((t) => t).map((t) => ({ text: t,
    rtl: rtl && !/^\d+$/.test(t) }));
}

function shapeRun(f: Face, r: Run, at: number, text: string,
  out: Placed[], track: number): number {
  const b = new hb.Buffer();
  b.addText(r.text);
  b.setDirection(r.rtl ? hb.Direction.RTL : hb.Direction.LTR);
  b.guessSegmentProperties();
  hb.shape(f.font, b);
  const infos = b.getGlyphInfos(), pos = b.getGlyphPositions();
  let pen = at;
  infos.forEach((g, i) => {
    if (g.codepoint === 0) {
      throw new TypeRefused(`the font has no glyph for `
        + `"${r.text[g.cluster] ?? text}"`);
    }
    out.push({ id: g.codepoint, x: pen + pos[i]!.xOffset,
      y: pos[i]!.yOffset });
    pen += pos[i]!.xAdvance + track;
  });
  return pen;
}

/** Shaped glyphs in visual order, in font units. */
function shape(f: Face, text: string, rtl: boolean, track = 0): Placed[] {
  const runs = runsOf(text, rtl);
  const out: Placed[] = [];
  let pen = 0;
  for (const r of rtl ? runs.reverse() : runs) {
    pen = shapeRun(f, r, pen, text, out, track);
  }
  return out;
}

const NUM = /[MLQCZ]|-?\d*\.?\d+(?:e[-+]?\d+)?/g;

/** A glyph path (M L Q C Z) as closed polylines in font units. */
export function contoursOf(d: string): P2[][] {
  const t = d.match(NUM) ?? [], out: P2[][] = [];
  let cur: P2[] = [], i = 0;
  const n = () => Number(t[i++]);
  const last = (): P2 => cur[cur.length - 1]!;
  const close = () => { if (cur.length > 2) out.push(cur); cur = []; };
  while (i < t.length) {
    const c = t[i++];
    if (c === "M") { close(); cur = [[n(), n()]]; }
    else if (c === "L") cur.push([n(), n()]);
    else if (c === "Q") curve(cur, last(), [[n(), n()], [n(), n()]]);
    else if (c === "C") curve(cur, last(), [[n(), n()], [n(), n()],
      [n(), n()]]);
    else if (c === "Z") close();
  }
  close();
  return out.map(dedupe).filter((c) => c.length > 2);
}

function curve(into: P2[], from: P2, pts: P2[]): void {
  const steps = pts.length === 2 ? 6 : 8;
  for (let s = 1; s <= steps; s++) {
    const u = s / steps, w = 1 - u;
    const p = pts.length === 2
      ? [0, 1].map((k) => w * w * from[k]! + 2 * w * u * pts[0]![k]!
        + u * u * pts[1]![k]!)
      : [0, 1].map((k) => w ** 3 * from[k]! + 3 * w * w * u * pts[0]![k]!
        + 3 * w * u * u * pts[1]![k]! + u ** 3 * pts[2]![k]!);
    into.push([p[0]!, p[1]!]);
  }
}

function dedupe(c: P2[]): P2[] {
  const out: P2[] = [];
  for (const p of c) {
    const q = out[out.length - 1];
    if (!q || Math.hypot(p[0] - q[0], p[1] - q[1]) > 1e-3) out.push(p);
  }
  const a = out[0]!, z = out[out.length - 1]!;
  if (out.length > 1 && Math.hypot(a[0] - z[0], a[1] - z[1]) <= 1e-3) {
    out.pop();
  }
  return out;
}

function scriptOf(m: TextModel): "ltr" | "rtl" {
  const ar = ARABIC.test(m.text);
  if (ar && LATIN.test(m.text)) {
    throw new TypeRefused("one text object holds one script; give the "
      + "Arabic and the Latin letters their own objects");
  }
  if (ar && m.direction === "ltr") {
    throw new TypeRefused("Arabic is set right to left; leave direction "
      + "as auto or rtl");
  }
  return m.direction === "auto" ? (ar ? "rtl" : "ltr") : m.direction;
}

/** Corners of the box and an even sample of the points, for physics. */
function hullOf(b: { min: V3; max: V3 }, pos: number[]): number[] {
  const hull: number[] = [];
  for (const x of [b.min[0], b.max[0]]) for (const y of [b.min[1], b.max[1]]) {
    for (const z of [b.min[2], b.max[2]]) hull.push(x, y, z);
  }
  const step = Math.max(1, Math.floor(pos.length / 3 / 100));
  for (let i = 0; i < pos.length / 3; i += step) {
    hull.push(pos[i * 3]!, pos[i * 3 + 1]!, pos[i * 3 + 2]!);
  }
  return hull;
}

/** Every glyph's shapes, scaled to cm, centred, baseline-free: the
 * lowest ink sits on the floor (y = 0). */
function placeGlyphs(f: Face, glyphs: Placed[], size: number) {
  const k = size / f.upem;
  const all = glyphs.map((g) => contoursOf(f.font.glyphToPath(g.id))
    .map((c) => c.map((p): P2 => [(p[0] + g.x) * k, (p[1] + g.y) * k])));
  const pts = all.flat(2);
  if (!pts.length) throw new TypeRefused("the text has no visible letters");
  const lo = [Math.min(...pts.map((p) => p[0])),
    Math.min(...pts.map((p) => p[1]))];
  const hi = [Math.max(...pts.map((p) => p[0])),
    Math.max(...pts.map((p) => p[1]))];
  const cx = (lo[0]! + hi[0]!) / 2;
  const moved = all.map((g) => g.map((c) => c.map((p): P2 =>
    [p[0] - cx, p[1] - lo[1]!])));
  return { moved, w: hi[0]! - lo[0]!, h: hi[1]! - lo[1]! };
}

/** A text model, resolved: a mesh, hull points and the spec. */
export function resolveType(model: TextModel, assetDir: string):
{ mesh: Mesh; hull: number[]; spec: TypeSpec } {
  const file = path.resolve(assetDir, model.font);
  const rel = path.relative(path.resolve(assetDir), file);
  if (rel === ".." || rel.startsWith(`..${path.sep}`)
    || path.isAbsolute(rel)) {
    throw new TypeRefused(`the font file ${model.font} is not inside the `
      + "asset folder");
  }
  if (!existsSync(file)) {
    throw new TypeRefused(`the font file ${model.font} was not found`);
  }
  const dir = scriptOf(model), f = loadFace(file);
  const track = model.tracking ?? 0;
  if (track && ARABIC.test(model.text)) {
    throw new TypeRefused("Arabic letters are joined: no letter spacing");
  }
  const glyphs = shape(f, model.text, dir === "rtl",
    (track * f.upem) / 1000);
  if (glyphs.length > TYPE_LIMITS.maxGlyphs) {
    throw new TypeRefused(`the text shapes to ${glyphs.length} glyphs; the `
      + `limit is ${TYPE_LIMITS.maxGlyphs}`);
  }
  const { moved, w, h } = placeGlyphs(f, glyphs, model.size);
  const mesh = extrude(moved.flatMap((g) => shapesOf(g)), model);
  const tris = mesh.indices.length / 3;
  if (tris > TYPE_LIMITS.maxTriangles) {
    throw new TypeRefused(`the type has ${tris} triangles; the limit is `
      + `${TYPE_LIMITS.maxTriangles}`);
  }
  const bounds = { min: [-w / 2, 0, -model.depth / 2] as V3,
    max: [w / 2, h, model.depth / 2] as V3 };
  return { mesh, hull: hullOf(bounds, mesh.positions),
    spec: { bounds, glyphIds: glyphs.map((g) => g.id), direction: dir,
      triangles: tris, font: { file: model.font, licence: model.licence,
        source: model.source } } };
}
