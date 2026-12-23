// Checks as code. Each returns a Check; a kit is built only when all
// pass. Files are checked as written, not as designed.
import { bbox, parsePath, union } from "./geometry";
import { contrast, hexToRgb, normHex, ratioText } from "./colour";
import { shape } from "./fonts";
import type { Lockup } from "./lockups";
import { BLACK, WHITE, hexOf } from "./svg";
import { type Identity, isDrawn } from "./types";
import { decodePng, type Image } from "./raster";

export type Check = { name: string; ok: boolean; detail: string[] };
const done = (name: string, bad: string[], good: string[] = []): Check =>
  ({ name, ok: bad.length === 0, detail: bad.length ? bad : good });

export const allowed = (id: Identity): Set<string> =>
  new Set([...id.palette.map((c) => normHex(c.hex)), BLACK, WHITE]);

export function svgClean(file: string, svg: string): Check {
  const bad: string[] = [];
  const no: [RegExp, string][] = [
    [/<text[\s>]/i, "a text element"], [/<tspan/i, "a text span"],
    [/<image[\s>]/i, "an embedded bitmap"], [/<use[\s>]/i, "a reference"],
    [/<style/i, "a style block"], [/<script/i, "a script"],
    [/<foreignObject/i, "foreign content"], [/href\s*=/i, "an href"],
    [/url\(/i, "a url()"], [/data:/i, "a data address"],
    [/transform\s*=/i, "a transform (coordinates are baked in)"],
    [/<linearGradient|<radialGradient/i, "a gradient"],
  ];
  for (const [re, what] of no) if (re.test(svg)) bad.push(`${file}: ${what}`);
  const vb = /viewBox="([^"]+)"/.exec(svg);
  const nums = vb ? vb[1]!.trim().split(/\s+/).map(Number) : [];
  if (nums.length !== 4 || nums.some((v) => !Number.isFinite(v)) ||
    nums[2]! <= 0 || nums[3]! <= 0) bad.push(`${file}: no usable viewBox`);
  if (!/^<svg [^>]*xmlns="http:\/\/www\.w3\.org\/2000\/svg"/.test(svg)) {
    bad.push(`${file}: not an SVG document`);
  }
  return done("svg-clean", bad, [`${file}: paths only, viewBox set`]);
}

export function paletteSvg(id: Identity, file: string, svg: string): Check {
  const ok = allowed(id), bad: string[] = [];
  for (const m of svg.matchAll(/(fill|stroke|stop-color)="([^"]*)"/g)) {
    const v = m[2]!;
    if (v === "none") continue;
    if (!/^#[0-9a-f]{6}$/i.test(v) || !ok.has(normHex(v))) {
      bad.push(`${file}: ${m[1]} ${v} is outside the palette`);
    }
  }
  return done("palette", bad, [`${file}: every colour is in the palette`]);
}

export function palettePdf(id: Identity, file: string, pdf: Buffer): Check {
  const ok = allowed(id), bad: string[] = [];
  const text = pdf.toString("latin1");
  const hexes = [...text.matchAll(/([\d.]+) ([\d.]+) ([\d.]+) rg/g)]
    .map((m) => "#" + [m[1], m[2], m[3]].map((v) => Math.round(
      Number(v) * 255).toString(16).padStart(2, "0")).join("").toUpperCase());
  for (const h of hexes) if (!ok.has(h)) bad.push(`${file}: ${h} outside`);
  if (/\/Font|\/Image|\/XObject/.test(text)) bad.push(`${file}: not vector`);
  return done("pdf-vector-palette", bad,
    [`${file}: vector, ${hexes.length} fills in the palette`]);
}

// A pixel is in the palette when it is one of its colours or lies on
// the line between two of them (anti-aliased edges).
function onPalette(rgb: number[], cols: number[][]): boolean {
  const near = (a: number[], b: number[]) =>
    Math.abs(a[0]! - b[0]!) + Math.abs(a[1]! - b[1]!) +
      Math.abs(a[2]! - b[2]!) <= 6;
  if (cols.some((c) => near(c, rgb))) return true;
  for (const a of cols) for (const b of cols) {
    const d = [b[0]! - a[0]!, b[1]! - a[1]!, b[2]! - a[2]!];
    const dd = d[0]! ** 2 + d[1]! ** 2 + d[2]! ** 2;
    if (dd === 0) continue;
    const t = ((rgb[0]! - a[0]!) * d[0]! + (rgb[1]! - a[1]!) * d[1]! +
      (rgb[2]! - a[2]!) * d[2]!) / dd;
    if (t < 0 || t > 1) continue;
    const p = [0, 1, 2].map((i) => a[i]! + t * d[i]!);
    if (near(p, rgb)) return true;
  }
  return false;
}

// Where three colours meet, an edge pixel lies on no line between two of
// them. It passes only as a blend of three palette colours beside pixels
// that are themselves in the palette: the inside of a flat patch of
// another colour has no such neighbours and is still refused.
function blended(im: Image, i: number, px: number[], cols: number[][]):
boolean {
  const x0 = i % im.w, y0 = Math.floor(i / im.w);
  const near = new Set<string>();
  for (let y = Math.max(0, y0 - 3); y <= Math.min(im.h - 1, y0 + 3); y++) {
    for (let x = Math.max(0, x0 - 3); x <= Math.min(im.w - 1, x0 + 3); x++) {
      const o = (y * im.w + x) * 4;
      const c = [im.data[o]!, im.data[o + 1]!, im.data[o + 2]!];
      if (im.data[o + 3] && onPalette(c, cols)) near.add(c.join());
    }
  }
  return near.size > 1 && cols.some((a, k) => cols.some((b, m) => m > k &&
    cols.some((c, l) => l > m && inTriangle(px, a, b, c))));
}

const dot = (a: number[], b: number[]) =>
  a[0]! * b[0]! + a[1]! * b[1]! + a[2]! * b[2]!;
const minus = (a: number[], b: number[]) => a.map((v, i) => v - b[i]!);

function inTriangle(p: number[], a: number[], b: number[], c: number[]) {
  const u = minus(b, a), v = minus(c, a), w = minus(p, a);
  const uu = dot(u, u), uv = dot(u, v), vv = dot(v, v);
  const d = uu * vv - uv * uv;
  if (d === 0) return false;
  const s = (vv * dot(w, u) - uv * dot(w, v)) / d;
  const t = (uu * dot(w, v) - uv * dot(w, u)) / d;
  if (s < 0 || t < 0 || s + t > 1) return false;
  return a.reduce((sum, va, i) => sum + Math.abs(
    va + s * u[i]! + t * v[i]! - p[i]!), 0) <= 6;
}

export function palettePng(id: Identity, file: string, png: Buffer,
  want: { w: number; h: number; ground: boolean }): Check {
  const im: Image = decodePng(png), bad: string[] = [];
  if (im.w !== want.w || im.h !== want.h) {
    bad.push(`${file}: ${im.w}x${im.h}, wanted ${want.w}x${want.h}`);
  }
  const cols = [...allowed(id)].map(hexToRgb);
  // a colour is judged once, however many pixels carry it
  const known = new Map<number, boolean>();
  const plain = (px: number[]) => {
    const key = px[0]! * 65536 + px[1]! * 256 + px[2]!;
    let ok = known.get(key);
    if (ok === undefined) known.set(key, ok = onPalette(px, cols));
    return ok;
  };
  let off = 0, seen = 0;
  for (let i = 0; i < im.w * im.h; i++) {
    const a = im.data[i * 4 + 3]!;
    if (want.ground && a !== 255) { bad.push(`${file}: a clear pixel`); break; }
    if (a === 0) continue;
    seen++;
    const px = [im.data[i * 4]!, im.data[i * 4 + 1]!, im.data[i * 4 + 2]!];
    if (!plain(px) && !blended(im, i, px, cols)) off++;
  }
  if (off) bad.push(`${file}: ${off} pixels outside the palette`);
  if (seen === 0) bad.push(`${file}: empty`);
  return done("palette", bad, [`${file}: ${im.w}x${im.h}, in the palette`]);
}

const NEED = { text: 4.5, "large-text": 3, graphic: 3 } as const;

export function contrastCheck(id: Identity): Check {
  const bad: string[] = [], good: string[] = [];
  const pairs = [...id.contrast];
  for (const w of [id.wordmark.latin, id.wordmark.arabic]) {
    if (w) pairs.push({ text: w.colour, background: id.paper,
      use: "graphic" as const });
  }
  for (const p of pairs) {
    const r = contrast(hexOf(id, p.text), hexOf(id, p.background));
    const line = `${p.text} on ${p.background} (${p.use}): ${ratioText(r)}` +
      `, needs ${NEED[p.use]}:1`;
    (r >= NEED[p.use] ? good : bad).push(line);
  }
  return done("contrast-wcag-aa", bad, good);
}

// A drawn Arabic wordmark is not shaped by code: its joins and
// direction are the designer's drawing. What code can check is that it
// is not mirrored by transform and that the lockup order is right.
function drawnArabic(lk: Lockup, svg: string): Check {
  const bad: string[] = [];
  if (/transform\s*=|scale\(/i.test(svg)) bad.push("mirrored by transform");
  const m = lk.boxes.mark, a = lk.boxes.arabic;
  if (lk.name === "arabic" && m && a && m.x0 < a.x1) {
    bad.push("in the Arabic lockup the mark is not to the right");
  }
  return done("arabic-rtl-joined", bad, ["drawn wordmark: joins and " +
    "direction are the designer's drawing, not shaped by the kit"]);
}

export function arabicCheck(id: Identity, lk: Lockup, svg: string): Check {
  const w = id.wordmark.arabic, bad: string[] = [];
  if (!w) return done("arabic", ["no Arabic wordmark"]);
  if (isDrawn(w)) return drawnArabic(lk, svg);
  const s = shape(w.font, w.text);
  if (s.direction !== "rtl") bad.push("the Arabic line is not right to left");
  if (s.glyphIds.includes(0)) bad.push("the font lacks a letter used");
  if (s.glyphIds.join() === s.nominalIds.join()) {
    bad.push("letters are not joined: shaped forms equal the isolated ones");
  }
  const chars = [...w.text].filter((c) => c.trim());
  const at = (cp: number) => s.codePoints.findIndex((g) => g.includes(cp));
  // Letters that do not join on (ر ز و د ذ ا) can shape to glyphs that
  // name no character; then the line's own ends stand in for them:
  // shaped right to left, its first letter is the rightmost.
  const xs = s.glyphX, maxI = xs.indexOf(Math.max(...xs));
  const minI = xs.indexOf(Math.min(...xs));
  const f = at(chars[0]!.codePointAt(0)!);
  const l = at(chars[chars.length - 1]!.codePointAt(0)!);
  const first = f < 0 ? maxI : f, last = l < 0 ? minI : l;
  if (chars.length > 1 && xs[first]! <= xs[last]!) {
    bad.push("the first letter is not at the right-hand end");
  }
  if (/transform\s*=|scale\(/i.test(svg)) bad.push("mirrored by transform");
  const m = lk.boxes.mark, a = lk.boxes.arabic;
  if (lk.name === "arabic" && m && a && m.x0 < a.x1) {
    bad.push("in the Arabic lockup the mark is not to the right");
  }
  return done("arabic-rtl-joined", bad,
    ["right to left, letters joined (shaped before outlining)"]);
}

export function clearSpaceCheck(id: Identity, lk: Lockup,
  svg: string): Check {
  const bad: string[] = [];
  const ds = [...svg.matchAll(/ d="([^"]+)"/g)].map((m) =>
    bbox(parsePath(m[1]!)));
  const b = union(ds);
  const vb = /viewBox="0 0 ([\d.]+) ([\d.]+)"/.exec(svg);
  const W = Number(vb?.[1]), H = Number(vb?.[2]);
  const eps = 0.01;
  const sides: [string, number][] = [["left", b.x0], ["top", b.y0],
    ["right", W - b.x1], ["bottom", H - b.y1]];
  for (const [side, d] of sides) {
    if (d + eps < lk.clear) {
      bad.push(`${lk.name}: ${side} clear space ${d.toFixed(1)} is under ` +
        `${lk.clear.toFixed(1)} (${id.clearSpace.multiple}x)`);
    }
  }
  const { mark, latin, arabic } = lk.boxes;
  for (const t of [latin, arabic]) {
    if (mark && t && mark.x0 < t.x1 && t.x0 < mark.x1 &&
      mark.y0 < t.y1 && t.y0 < mark.y1) bad.push(`${lk.name}: parts overlap`);
  }
  return done("clear-space", bad,
    [`${lk.name}: ${lk.clear.toFixed(1)} kept on every side`]);
}
