// Text for a PDF as outlines of two OFL fonts (Inter and Noto Sans
// Arabic, from the brand kit): no font travels in the file, Arabic
// keeps its joins everywhere. A text is cut into Arabic and other
// runs; a right-to-left line sets its runs from the right. Each text
// is followed by the same words as invisible text, so a reader that
// copies or searches the page finds the words, not the outlines.
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import * as fontkit from "fontkit";

export type Weight = "regular" | "bold";
const FILES = { regular: { latin: "Inter-Regular.otf",
  arabic: "NotoSansArabic-Regular.ttf" },
bold: { latin: "Inter-Bold.otf", arabic: "NotoSansArabic-Bold.ttf" } };
const ARABIC_CHAR = new RegExp("[\\u0600-\\u06FF\\u0750-\\u077F"
  + "\\u08A0-\\u08FF\\uFB50-\\uFDFF\\uFE70-\\uFEFF]");
const NEUTRAL = /[\s.,;:!?'"()[\]{}/\\|\-–—·•…%+=<>&@#*_~^$€£]/;

export type Run = { text: string; ar: boolean };
/** The Arabic and other runs of a text, in the order written. Spaces
 * and marks join the run before them. */
export function runsOf(text: string): Run[] {
  const out: Run[] = [];
  for (const ch of text) {
    const ar = ARABIC_CHAR.test(ch);
    const last = out.at(-1);
    if (last && (last.ar === ar || NEUTRAL.test(ch))) last.text += ch;
    else if (!last && NEUTRAL.test(ch)) out.push({ text: ch, ar: false });
    else out.push({ text: ch, ar });
  }
  return out;
}

type Cmd = { command: string; args: number[] };
type Glyph = { cmds: Cmd[]; x: number; y: number };
export type Shaped = { run: Run; glyphs: Glyph[]; adv: number;
  upm: number };

/** The brand kit's font folder: the nearest one above here. */
function fontDir(): string {
  let dir = process.cwd();
  for (let i = 0; i < 8; i++) {
    const d = path.join(dir, "packages", "brand-kit", "fonts");
    if (existsSync(d)) return d;
    dir = path.dirname(dir);
  }
  throw new Error("The brand kit's fonts were not found.");
}

const fonts = new Map<string, fontkit.Font>();
function fontOf(ar: boolean, w: Weight): fontkit.Font {
  const file = FILES[w][ar ? "arabic" : "latin"];
  let f = fonts.get(file);
  if (!f) {
    const o = fontkit.create(readFileSync(path.join(fontDir(), file)));
    f = "fonts" in o ? o.fonts[0]! : o;
    fonts.set(file, f);
  }
  return f;
}

const f = (n: number) => String(Math.round(n * 100) / 100);

const cache = new Map<string, Shaped>();
function shaped(run: Run, w: Weight): Shaped {
  const key = `${w}|${run.ar ? "a" : "l"}|${run.text}`;
  let s = cache.get(key);
  if (!s) {
    const font = fontOf(run.ar, w);
    const laid = font.layout(run.text);
    let pen = 0;
    const glyphs = laid.glyphs.map((g, i): Glyph => {
      const p = laid.positions[i]!;
      const out = { cmds: g.path.commands as Cmd[], x: pen + p.xOffset,
        y: p.yOffset };
      pen += p.xAdvance;
      return out;
    });
    s = { run, glyphs, adv: pen, upm: font.unitsPerEm };
    cache.set(key, s);
  }
  return s;
}

/** One glyph's outline as PDF path ops, at a size, from a pen. */
function outline(g: Glyph, k: number, x: number, y: number): string[] {
  const X = (v: number) => f(x + (g.x + v) * k);
  const Y = (v: number) => f(y - (g.y + v) * k);
  const out: string[] = [];
  let cx = 0, cy = 0;
  for (const c of g.cmds) {
    const a = c.args;
    if (c.command === "moveTo") out.push(`${X(a[0]!)} ${Y(a[1]!)} m`);
    else if (c.command === "lineTo") out.push(`${X(a[0]!)} ${Y(a[1]!)} l`);
    else if (c.command === "quadraticCurveTo") {
      const c1 = [cx + 2 / 3 * (a[0]! - cx), cy + 2 / 3 * (a[1]! - cy)];
      const c2 = [a[2]! + 2 / 3 * (a[0]! - a[2]!),
        a[3]! + 2 / 3 * (a[1]! - a[3]!)];
      out.push(`${X(c1[0]!)} ${Y(c1[1]!)} ${X(c2[0]!)} ${Y(c2[1]!)} `
        + `${X(a[2]!)} ${Y(a[3]!)} c`);
    } else if (c.command === "bezierCurveTo") {
      out.push(`${X(a[0]!)} ${Y(a[1]!)} ${X(a[2]!)} ${Y(a[3]!)} `
        + `${X(a[4]!)} ${Y(a[5]!)} c`);
    } else out.push("h");
    if (a.length >= 2) { cx = a[a.length - 2]!; cy = a[a.length - 1]!; }
  }
  return out;
}

/** The width of a text at a size, in points. */
export const widthOf = (text: string, size: number,
  w: Weight = "bold"): number =>
  runsOf(text).map((r) => shaped(r, w))
    .reduce((a, s) => a + s.adv * size / s.upm, 0);

/** The text cut at the end (with an ellipsis) to fit a width. */
export function fit(text: string, size: number, max: number,
  w: Weight = "bold"): string {
  if (widthOf(text, size, w) <= max) return text;
  const chars = [...text];
  while (chars.length > 1
    && widthOf(`${chars.join("")}…`, size, w) > max) chars.pop();
  return `${chars.join("").trimEnd()}…`;
}


export type Ink = [number, number, number];

/** The characters a document's invisible text layer uses, each given
 * a one-byte code (a Type 3 font has at most 255). */
export class Charset {
  readonly codes = new Map<number, number>();
  code(cp: number): number {
    let c = this.codes.get(cp);
    if (c === undefined) {
      c = Math.min(255, this.codes.size + 1);
      if (this.codes.size < 255) this.codes.set(cp, c);
      else c = this.codes.get(32) ?? 1;
    }
    return c;
  }
  /** The font's object bodies: the font, its glyph and its map. */
  get size() { return this.codes.size; }
}

const hexOf = (cs: Charset, text: string) => [...text].map((ch) =>
  cs.code(ch.codePointAt(0)!).toString(16).padStart(2, "0")).join("");

/** The characters as they stand on the page, left to right: readers
 * lay the right-to-left order out again when they copy the text. */
const visual = (order: Shaped[]): string => order.map((s) => s.run.ar
  ? [...s.run.text].reverse().join("") : s.run.text).join("");

/** The content stream ops of one text. `x` is the left edge of the
 * text, or its right edge when `side` is "right"; `y` the baseline;
 * page space has y down. */
export function drawText(text: string, size: number, x: number, y: number,
  ink: Ink, rtl: boolean, side: "left" | "right", cs: Charset,
  w: Weight = "bold"): string {
  const runs = runsOf(text).map((r) => shaped(r, w));
  const total = runs.reduce((a, s) => a + s.adv * size / s.upm, 0);
  const left = side === "right" ? x - total : x;
  let pen = left;
  const order = rtl ? [...runs].reverse() : runs;
  const paths: string[] = [];
  for (const s of order) {
    const k = size / s.upm;
    paths.push(...s.glyphs.map((g) => outline(g, k, pen, y).join("\n")));
    pen += s.adv * k;
  }
  const body = paths.filter((p) => p !== "").join("\nf\n");
  if (body === "") return "";
  // outlines for the eye, invisible text (Tr 3) for copy and search
  return `${f(ink[0])} ${f(ink[1])} ${f(ink[2])} rg\n${body}\nf\n`
    + `BT /F1 ${f(size)} Tf 3 Tr 1 0 0 -1 ${f(left)} ${f(y)} Tm `
    + `<${hexOf(cs, visual(order))}> Tj ET\n`;
}

const bf = (cp: number) => {
  const s = String.fromCodePoint(cp);
  const b = Buffer.from(s, "utf16le");
  b.swap16();
  return b.toString("hex").toUpperCase().padStart(4, "0");
};

/** The ToUnicode map of the charset, for the invisible text. */
export function toUnicode(cs: Charset): string {
  const all = [...cs.codes.entries()];
  const blocks: string[] = [];
  for (let i = 0; i < all.length; i += 100) {
    const part = all.slice(i, i + 100);
    blocks.push(`${part.length} beginbfchar\n${part.map(([cp, c]) =>
      `<${c.toString(16).padStart(2, "0").toUpperCase()}> <${bf(cp)}>`)
      .join("\n")}\nendbfchar`);
  }
  return "/CIDInit /ProcSet findresource begin 12 dict begin begincmap\n"
    + "/CMapName /Adobe-Identity-UCS def /CMapType 2 def\n"
    + "1 begincodespacerange <00> <FF> endcodespacerange\n"
    + `${blocks.join("\n")}\nendcmap CMapName currentdict /CMap `
    + "defineresource pop end end";
}

export const rect = (x: number, y: number, w: number, h: number,
  ink: Ink): string => `${f(ink[0])} ${f(ink[1])} ${f(ink[2])} rg `
  + `${f(x)} ${f(y)} ${f(w)} ${f(h)} re f\n`;
