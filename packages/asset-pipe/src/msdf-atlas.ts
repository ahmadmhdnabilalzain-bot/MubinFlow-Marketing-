// A multi-channel signed distance atlas of the glyphs a site uses,
// built in Node from a font file. Glyphs are keyed by glyph id, not by
// character, because a joined Arabic letter has no character of its
// own: HarfBuzz picks the form, and the atlas holds that form. The
// corpus is shaped first (every Arabic letter in its four positions,
// both digit sets, Latin), then each glyph outline is turned into a
// three-channel field: edges are coloured at corners, each channel
// keeps the nearest edge of its colour, and the shader takes the
// median, so corners stay sharp at any scale.
import sharp from "sharp";
import * as hb from "harfbuzzjs";

export interface AtlasGlyph {
  x: number; y: number; w: number; h: number;   // atlas pixels
  l: number; b: number; r: number; t: number;   // em, from the pen
  adv: number;                                  // em
}
export interface AtlasJson {
  version: 1; unitsPerEm: number; size: number; range: number;
  width: number; height: number; glyphs: Record<string, AtlasGlyph>;
}
export interface MsdfAtlas { json: AtlasJson; png: Buffer }
export interface MsdfOptions { size?: number; range?: number }

type Pt = [number, number];
interface Edge { a: Pt; b: Pt; c: number; first: boolean; last: boolean }
interface Cmd { type: string; x: number; y: number; x1: number; y1: number;
  x2: number; y2: number }
interface OtGlyph { advanceWidth: number; path: { commands: Cmd[] };
  getBoundingBox(): { x1: number; y1: number; x2: number; y2: number } }
interface OtFont { unitsPerEm: number; glyphs: { get(i: number): OtGlyph } }

export const ARABIC_LETTERS = "ابتثجحخدذرزسشصضطظعغفقكلمنهوي" +
  "ءآأؤإئةى";
export const DIGITS_WEST = "0123456789";
export const DIGITS_EAST = "٠١٢٣٤٥٦٧٨٩";
const LATIN = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz" +
  ".,:;!?-+%/()&@ ";
const ARABIC_DOT = /[\u0600-\u06FF]/;

// Lam with each alef (alone, joined, and after another lam), and the
// vowel marks alone and stacked on the shadda: copy uses them daily.
const LAM_ALEF = ["ا", "أ", "إ", "آ"].flatMap((a) =>
  [`ل${a}`, `بل${a}`, `لل${a}`]);
const MARKS = [..."\u064B\u064C\u064D\u064E\u064F\u0650"
  + "\u0651\u0652\u0670"];
const VOWELLED = MARKS.flatMap((m) =>
  [`ب${m}`, `ا${m}`, `ل${m}ا`, `ب\u0651${m}`]);

export const defaultCorpus = (): string[] => [LATIN, DIGITS_WEST,
  DIGITS_EAST, "،؛؟ـ٪«»", ...LAM_ALEF, ...VOWELLED,
  ...[...ARABIC_LETTERS].flatMap((c) =>
    [c, `ب${c}`, `ب${c}ب`, `${c}ب`])];

/** Glyph ids a corpus needs, shaped per script run (visual order). */
export function shapeIds(bytes: Uint8Array, corpus: string[]): number[] {
  const font = new hb.Font(new hb.Face(new hb.Blob(bytes)));
  const ids = new Set<number>();
  for (const text of corpus)
    for (const run of text.match(/[\u0600-\u06FF]+|[^\u0600-\u06FF]+/g)
      ?? []) {
      const buf = new hb.Buffer();
      const rtl = ARABIC_DOT.test(run);
      buf.addText(run);
      buf.setDirection(rtl ? hb.Direction.RTL : hb.Direction.LTR);
      buf.setScript(rtl ? "Arab" : "Latn");
      hb.shape(font, buf);
      for (const g of buf.getGlyphInfos()) ids.add(g.codepoint);
    }
  return [...ids].sort((a, b) => a - b);
}

export interface HbShaper { shape(text: string, rtl: boolean): {
  gid: number; adv: number; dx: number; dy: number }[] }

/** A HarfBuzz shaper for the layout code: em units, visual order. */
export function hbShaper(bytes: Uint8Array): HbShaper {
  const face = new hb.Face(new hb.Blob(bytes));
  const font = new hb.Font(face), upem = face.upem;
  return { shape(text, rtl) {
    const buf = new hb.Buffer();
    buf.addText(text);
    buf.setDirection(rtl ? hb.Direction.RTL : hb.Direction.LTR);
    buf.setScript(rtl ? "Arab" : "Latn");
    hb.shape(font, buf);
    const pos = buf.getGlyphPositions();
    return buf.getGlyphInfos().map((g, i) => {
      const p = pos[i] as hb.GlyphPosition;
      return { gid: g.codepoint, adv: p.xAdvance / upem,
        dx: p.xOffset / upem, dy: p.yOffset / upem };
    });
  } };
}

function flatten(cmds: Cmd[], upem: number): Edge[][] {
  const out: Edge[][] = [];
  let cur: Edge[] = [], at: Pt = [0, 0], start: Pt = [0, 0];
  const line = (to: Pt, first: boolean, last: boolean): void => {
    cur.push({ a: at, b: to, c: 0, first, last }); at = to;
  };
  const curve = (f: (t: number) => Pt): void => {
    const n = 10;
    for (let i = 1; i <= n; i++) line(f(i / n), i === 1, i === n);
  };
  for (const c of cmds) {
    const p0 = at;
    if (c.type === "M") { at = start = [c.x / upem, c.y / upem]; cur = []; }
    else if (c.type === "L") line([c.x / upem, c.y / upem], true, true);
    else if (c.type === "Q") curve((t) => bez([p0, [c.x1 / upem, c.y1 /
      upem], [c.x / upem, c.y / upem]], t));
    else if (c.type === "C") curve((t) => bez([p0, [c.x1 / upem, c.y1 /
      upem], [c.x2 / upem, c.y2 / upem], [c.x / upem, c.y / upem]], t));
    else if (c.type === "Z") {
      if (at[0] !== start[0] || at[1] !== start[1]) line(start, true, true);
      out.push(cur); cur = [];
    }
  }
  return out.filter((e) => e.length > 0);
}

function bez(p: Pt[], t: number): Pt {
  if (p.length === 1) return p[0] as Pt;
  const q = p.slice(0, -1).map((a, i) => [a[0] + ((p[i + 1] as Pt)[0] -
    a[0]) * t, a[1] + ((p[i + 1] as Pt)[1] - a[1]) * t] as Pt);
  return bez(q, t);
}

const unit = (e: Edge): Pt => {
  const dx = e.b[0] - e.a[0], dy = e.b[1] - e.a[1], l = Math.hypot(dx, dy);
  return l ? [dx / l, dy / l] : [0, 0];
};

// A corner is a sharp turn where one whole segment ends and the next
// begins; the joins inside a flattened curve never split a colour.
function colour(contour: Edge[]): void {
  const n = contour.length, cut: number[] = [];
  for (let i = 0; i < n; i++) {
    const prev = contour[(i + n - 1) % n] as Edge, cur = contour[i] as Edge;
    if (!prev.last || !cur.first) continue;
    const p = unit(prev), q = unit(cur);
    const dot = p[0] * q[0] + p[1] * q[1];
    const cross = p[0] * q[1] - p[1] * q[0];
    if (dot <= 0 || Math.abs(cross) > Math.sin(3)) cut.push(i);
  }
  if (cut.length === 0 || n < 3) { contour.forEach((e) => { e.c = 7; });
    return; }
  if (cut.length === 1) cut.push((cut[0]! + Math.floor(n / 3)) % n,
    (cut[0]! + Math.floor((2 * n) / 3)) % n);
  cut.sort((a, b) => a - b);
  const pal = [3, 6, 5];            // yellow, cyan, magenta: two each
  cut.forEach((from, k) => {
    const to = cut[(k + 1) % cut.length] as number;
    let col = pal[k % 3] as number;
    if (k === cut.length - 1 && col === pal[0]) col = pal[1] as number;
    let i = from;
    do { (contour[i] as Edge).c = col; i = (i + 1) % n; } while (i !== to);
  });
}

// Distance from p to one sub-line, as [true, pseudo]. At the end of a
// whole segment the pseudo-distance (to the tangent line) applies when
// p lies past it; the caller picks the edge by true distance first.
function reach(e: Edge, p: Pt): [number, number] {
  const ex = e.b[0] - e.a[0], ey = e.b[1] - e.a[1];
  const len2 = ex * ex + ey * ey || 1e-12;
  const t = ((p[0] - e.a[0]) * ex + (p[1] - e.a[1]) * ey) / len2;
  const tc = Math.max(0, Math.min(1, t));
  const d = Math.hypot(p[0] - e.a[0] - ex * tc, p[1] - e.a[1] - ey * tc);
  const past = (t < 0 && e.first) || (t > 1 && e.last);
  if (!past) return [d, d];
  const perp = Math.abs((p[0] - e.a[0]) * ey - (p[1] - e.a[1]) * ex) /
    Math.sqrt(len2);
  return [d, Math.min(d, perp)];
}

function inside(contours: Edge[][], p: Pt): boolean {
  let w = 0;
  for (const c of contours) for (const e of c) {
    const up = e.a[1] <= p[1] && e.b[1] > p[1];
    const dn = e.a[1] > p[1] && e.b[1] <= p[1];
    if (!up && !dn) continue;
    const cr = (e.b[0] - e.a[0]) * (p[1] - e.a[1]) -
      (p[0] - e.a[0]) * (e.b[1] - e.a[1]);
    if (up && cr > 0) w++; else if (dn && cr < 0) w--;
  }
  return w !== 0;
}

/** Fill `out` (RGB, w*h*3) for one glyph; cell origin at em (l, t). */
export function fieldFor(contours: Edge[][], cell: { l: number; t: number;
  w: number; h: number; size: number; range: number }, out: Uint8Array,
stride: number, ox: number, oy: number): void {
  contours.forEach(colour);
  const edges = contours.flat();
  for (let y = 0; y < cell.h; y++) for (let x = 0; x < cell.w; x++) {
    const p: Pt = [cell.l + (x + 0.5) / cell.size,
      cell.t - (y + 0.5) / cell.size];
    const near = [Infinity, Infinity, Infinity], d = [0, 0, 0];
    for (const e of edges) {
      const [tr, ps] = reach(e, p);
      for (let ch = 0; ch < 3; ch++)
        if (e.c & (1 << ch) && tr < (near[ch] as number)) {
          near[ch] = tr; d[ch] = ps;
        }
    }
    const sign = inside(contours, p) ? 1 : -1;
    for (let ch = 0; ch < 3; ch++) {
      const px = sign * (d[ch] as number) * cell.size;
      const v = Math.max(0, Math.min(1, 0.5 + px / cell.range));
      out[((oy + y) * stride + ox + x) * 3 + ch] = Math.round(v * 255);
    }
  }
}

/** Build the atlas: shelf-pack the cells, fill each, encode a PNG. */
export async function buildMsdfAtlas(bytes: Uint8Array, corpus: string[],
  opts: MsdfOptions = {}): Promise<MsdfAtlas> {
  const size = opts.size ?? 40, range = opts.range ?? 4;
  const spec = "opentype.js";
  const ot = (await import(spec)).default as { parse(b: ArrayBuffer):
    OtFont };
  const font = ot.parse(bytes.buffer.slice(bytes.byteOffset,
    bytes.byteOffset + bytes.byteLength) as ArrayBuffer);
  const upem = font.unitsPerEm, pad = range / 2 / size + 1 / size;
  const cells = shapeIds(bytes, corpus).map((id) => {
    const g = font.glyphs.get(id), bb = g.getBoundingBox();
    const l = bb.x1 / upem - pad, r = bb.x2 / upem + pad;
    const b = bb.y1 / upem - pad, t = bb.y2 / upem + pad;
    const empty = bb.x2 <= bb.x1 || bb.y2 <= bb.y1;
    const w = empty ? 0 : Math.ceil((r - l) * size);
    const h = empty ? 0 : Math.ceil((t - b) * size);
    return { id, g, l, r: l + w / size, b: t - h / size, t, w, h };
  });
  const width = 512;
  let x = 0, y = 0, rowH = 0;
  const placed = cells.map((c) => {
    if (x + c.w > width) { x = 0; y += rowH; rowH = 0; }
    const at = { ...c, x, y }; x += c.w; rowH = Math.max(rowH, c.h);
    return at;
  });
  const height = 2 ** Math.ceil(Math.log2(Math.max(64, y + rowH)));
  const data = new Uint8Array(width * height * 3);
  const glyphs: Record<string, AtlasGlyph> = {};
  for (const c of placed) {
    if (c.w) fieldFor(flatten(c.g.path.commands, upem),
      { l: c.l, t: c.t, w: c.w, h: c.h, size, range }, data, width,
      c.x, c.y);
    glyphs[String(c.id)] = { x: c.x, y: c.y, w: c.w, h: c.h, l: c.l,
      b: c.b, r: c.r, t: c.t, adv: c.g.advanceWidth / upem };
  }
  const png = await sharp(Buffer.from(data), { raw: { width, height,
    channels: 3 } }).png({ compressionLevel: 9 }).toBuffer();
  return { json: { version: 1, unitsPerEm: upem, size, range, width,
    height, glyphs }, png };
}

/** A PNG as 8-bit grey, for comparing two renders of the same text. */
export async function decodeGrey(png: string | Buffer): Promise<{
  d: Uint8Array; w: number; h: number }> {
  const { data, info } = await sharp(png).greyscale().raw()
    .toBuffer({ resolveWithObject: true });
  return { d: data, w: info.width, h: info.height };
}
