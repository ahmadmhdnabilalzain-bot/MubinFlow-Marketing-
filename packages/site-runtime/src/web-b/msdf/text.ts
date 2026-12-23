// Text for a 3D scene, laid out on the CPU. A string is cut into units
// (a word, or a run of one direction inside a word, or a space), each
// unit is shaped whole by the injected shaper so Arabic letters take
// their joined forms before any atlas lookup, lines are broken at
// spaces only (a word is never split), and each line is put in visual
// order. The result is one flat list of glyph ids and positions; a
// change of text rewrites that list into one buffer.

export interface AtlasGlyph {
  x: number; y: number; w: number; h: number;   // atlas pixels
  l: number; b: number; r: number; t: number;   // em, from the pen
  adv: number;                                  // em
}
export interface AtlasJson {
  version: 1; unitsPerEm: number; size: number; range: number;
  width: number; height: number; glyphs: Record<string, AtlasGlyph>;
}

export interface ShapedGlyph { gid: number; adv: number; dx: number;
  dy: number }                         // em; visual order, left to right
export interface Shaper { shape(text: string, rtl: boolean): ShapedGlyph[] }
export type Dir = "ltr" | "rtl";
export type Align = "start" | "center" | "end";
export interface LayoutOptions {
  size: number; maxWidth?: number; dir?: Dir | "auto"; align?: Align;
  lineHeight?: number;
}
export interface Placed { gid: number; x: number; y: number }
export interface Layout {
  glyphs: Placed[]; width: number; height: number; lines: number; dir: Dir;
}
export interface Unit { text: string; level: number; space: boolean }

type Cls = "L" | "R" | "NUM" | "N";
const arabicLetter = (n: number): boolean =>
  (n >= 0x600 && n <= 0x6ff && !(n >= 0x660 && n <= 0x669) &&
    !(n >= 0x6f0 && n <= 0x6f9)) || (n >= 0x750 && n <= 0x77f) ||
  (n >= 0xfb50 && n <= 0xfdff) || (n >= 0xfe70 && n <= 0xfeff);

function classOf(ch: string): Cls {
  const n = ch.codePointAt(0) as number;
  if ((n >= 0x30 && n <= 0x39) || (n >= 0x660 && n <= 0x669) ||
    (n >= 0x6f0 && n <= 0x6f9)) return "NUM";
  if (arabicLetter(n)) return "R";
  return /\p{L}/u.test(ch) ? "L" : "N";
}

export function baseDir(text: string): Dir {
  for (const ch of text) {
    const c = classOf(ch);
    if (c === "L") return "ltr";
    if (c === "R") return "rtl";
  }
  return "ltr";
}

/** Embedding level of every character (a small subset of UAX 9). */
export function levelsOf(chars: string[], base: Dir): number[] {
  const cls = chars.map(classOf), sos: Cls = base === "ltr" ? "L" : "R";
  let last: Cls = sos;
  cls.forEach((c, i) => {
    if (c === "L" || c === "R") last = c;
    else if (c === "NUM" && last === "L") cls[i] = "L";   // 2026 in English
  });
  const side = (c: Cls | undefined): Cls =>
    c === undefined ? sos : c === "NUM" ? "R" : c;
  for (let i = 0; i < cls.length; i++) {
    if (cls[i] !== "N") continue;
    let j = i;
    while (j < cls.length && cls[j] === "N") j++;
    const left = side(cls[i - 1]), right = side(cls[j]);
    const take: Cls = left === right ? left : sos;
    for (let k = i; k < j; k++) cls[k] = take;
    i = j - 1;
  }
  return cls.map((c) => base === "ltr" ? (c === "L" ? 0 : c === "R" ? 1 : 2)
    : (c === "R" ? 1 : 2));
}

/** Units in logical order: split on a space edge or a level change. */
export function unitsOf(text: string, base: Dir): Unit[] {
  const chars = Array.from(text), lv = levelsOf(chars, base);
  const out: Unit[] = [];
  chars.forEach((ch, i) => {
    const space = ch === " ", at = out[out.length - 1];
    if (at && at.space === space && at.level === lv[i] && !space)
      at.text += ch;
    else out.push({ text: ch, level: lv[i] as number, space });
  });
  return out;
}

interface Shaped { unit: Unit; glyphs: ShapedGlyph[]; width: number }

function shapeUnits(shaper: Shaper, units: Unit[]): Shaped[] {
  const cache = new Map<string, ShapedGlyph[]>();
  return units.map((unit) => {
    const key = `${unit.level & 1}:${unit.text}`;
    let glyphs = cache.get(key);
    if (!glyphs) {
      glyphs = shaper.shape(unit.text, (unit.level & 1) === 1);
      cache.set(key, glyphs);
    }
    return { unit, glyphs, width: glyphs.reduce((s, g) => s + g.adv, 0) };
  });
}

/** Break at spaces only; a word stays whole even if it is too wide. */
export function breakLines(items: Shaped[], size: number,
  maxWidth: number | undefined): Shaped[][] {
  const lines: Shaped[][] = [[]];
  let w = 0, i = 0;
  while (i < items.length) {
    const at = items[i] as Shaped;
    if (at.unit.space) { lines[lines.length - 1]!.push(at); w += at.width;
      i++; continue; }
    let j = i, ww = 0;
    while (j < items.length && !(items[j] as Shaped).unit.space)
      ww += (items[j++] as Shaped).width;
    const line = lines[lines.length - 1] as Shaped[];
    const has = line.some((s) => !s.unit.space);
    if (maxWidth !== undefined && has && (w + ww) * size > maxWidth) {
      while (line.length && line[line.length - 1]!.unit.space) line.pop();
      lines.push([]); w = 0;
    }
    const cur = lines[lines.length - 1] as Shaped[];
    for (let k = i; k < j; k++) cur.push(items[k] as Shaped);
    w += ww; i = j;
  }
  return lines;
}

/** Visual order: reverse runs at each level from the top down. */
export function reorder<T extends { unit: Unit }>(line: T[]): T[] {
  const out = line.slice();
  const levels = out.map((s) => s.unit.level);
  const top = Math.max(0, ...levels);
  const odd = levels.filter((l) => l & 1);
  const low = odd.length ? Math.min(...odd) : top + 1;
  for (let lv = top; lv >= low; lv--) {
    for (let i = 0; i < out.length; i++) {
      if (out[i]!.unit.level < lv) continue;
      let j = i;
      while (j < out.length && out[j]!.unit.level >= lv) j++;
      out.splice(i, j - i, ...out.slice(i, j).reverse());
      i = j - 1;
    }
  }
  return out;
}

export function layoutText(shaper: Shaper, text: string,
  o: LayoutOptions): Layout {
  const dir = o.dir === undefined || o.dir === "auto" ? baseDir(text) :
    o.dir;
  const lh = o.lineHeight ?? 1.3, size = o.size;
  const lines = breakLines(shapeUnits(shaper, unitsOf(text, dir)), size,
    o.maxWidth).map((l) => {
    const a = l.slice();
    while (a.length && a[a.length - 1]!.unit.space) a.pop();
    return reorder(a);
  });
  const widths = lines.map((l) => l.reduce((s, u) => s + u.width, 0) * size);
  const box = o.maxWidth ?? Math.max(0, ...widths);
  const align = o.align ?? "start";
  const glyphs: Placed[] = [];
  lines.forEach((line, row) => {
    const free = box - (widths[row] as number);
    const start = align === "center" ? free / 2 :
      (align === "start") === (dir === "ltr") ? 0 : free;
    let x = start;
    for (const u of line) for (const g of u.glyphs) {
      glyphs.push({ gid: g.gid, x: x + g.dx * size,
        y: -row * lh * size + g.dy * size });
      x += g.adv * size;
    }
  });
  return { glyphs, width: box, height: lines.length * lh * size,
    lines: lines.length, dir };
}

/** Floats per glyph in the instance buffer: rect then uv rect. */
export const STRIDE = 8;

/** Fill `out` with one quad per inked glyph; returns what was written. */
export function writeInstances(layout: Layout, atlas: AtlasJson,
  size: number, out: Float32Array): { count: number; missing: number[];
  truncated: boolean } {
  let count = 0, truncated = false;
  const missing: number[] = [];
  for (const p of layout.glyphs) {
    const a: AtlasGlyph | undefined = atlas.glyphs[String(p.gid)];
    if (!a) { missing.push(p.gid); continue; }
    if (a.w === 0) continue;
    if ((count + 1) * STRIDE > out.length) { truncated = true; break; }
    const o = count * STRIDE;
    out[o] = p.x + a.l * size; out[o + 1] = p.y + a.b * size;
    out[o + 2] = (a.r - a.l) * size; out[o + 3] = (a.t - a.b) * size;
    out[o + 4] = a.x / atlas.width; out[o + 5] = (a.y + a.h) / atlas.height;
    out[o + 6] = a.w / atlas.width; out[o + 7] = -a.h / atlas.height;
    count++;
  }
  return { count, missing, truncated };
}

/** A shaper that answers from strings shaped earlier (build time). */
export function tableShaper(table: Record<string, ShapedGlyph[]>): Shaper {
  return { shape(text, rtl) {
    const hit = table[`${rtl ? "r" : "l"}:${text}`];
    if (!hit) throw new Error(`msdf: text not shaped ahead: ${text}`);
    return hit;
  } };
}

/** Wrap a shaper so every answer is kept, to bake a table from a run. */
export function recordingShaper(inner: Shaper): Shaper & {
  table: Record<string, ShapedGlyph[]> } {
  const table: Record<string, ShapedGlyph[]> = {};
  return { table, shape(text, rtl) {
    const g = inner.shape(text, rtl);
    table[`${rtl ? "r" : "l"}:${text}`] = g;
    return g;
  } };
}
