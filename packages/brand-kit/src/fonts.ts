// Fonts: read the registry, shape a line, return it as outlines.
// The line is shaped first (joins, marks, direction), then outlined.
import * as fontkit from "fontkit";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { type Cmd, mapPoints } from "./geometry";

export const FONT_DIR = join(
  dirname(fileURLToPath(import.meta.url)), "..", "fonts");

export type FontRecord = {
  id: string; family: string; style: string; weight: number;
  script: "latin" | "arabic"; file: string; version: string;
  source: string;
  licence: { name: string; text: string; page: string; faq: string;
    statement: string[]; commercialUse: boolean; outlining: boolean;
    logoUse: boolean; redistribution: boolean; condition: string[] };
};

export type Registry = { readOn: string; fonts: FontRecord[] };

export function loadRegistry(): Registry {
  return JSON.parse(readFileSync(join(FONT_DIR, "registry.json"), "utf8"));
}

/** The font file of a registered face, as it is on disk (to embed). */
export function fontFile(id: string): Buffer {
  return readFileSync(join(FONT_DIR, fontRecord(id).file));
}

export type WebFace = { family: string; script: "latin" | "arabic";
  unicodeRange: string; bytes: Buffer };

/** The variable web face (woff2, weights 100 to 900) of a script, cut
 * to that script, for pages that embed their type. Unmodified; the OFL
 * text and the source sit in fonts/web. */
export function webFace(script: "latin" | "arabic"): WebFace {
  const dir = join(FONT_DIR, "web");
  const src = JSON.parse(readFileSync(join(dir, "SOURCE.json"), "utf8"))
    .files as { file: string; family: string; script: string;
      unicodeRange: string[] }[];
  const f = src.find((x) => x.script === script);
  if (!f) throw new Error(`no web face for ${script}`);
  return { family: f.family, script, unicodeRange: f.unicodeRange.join(""),
    bytes: readFileSync(join(dir, f.file)) };
}

export function fontRecord(id: string): FontRecord {
  const f = loadRegistry().fonts.find((x) => x.id === id);
  if (!f) throw new Error(`font ${id} is not in the registry`);
  const l = f.licence;
  if (!l.commercialUse || !l.outlining || !l.logoUse) {
    throw new Error(`font ${id}: licence does not allow logo use`);
  }
  return f;
}

export type Shaped = {
  cmds: Cmd[];                 // y down, baseline at 0, size = unitsPerEm
  advance: number;
  upm: number;
  capHeight: number;
  direction: "ltr" | "rtl";
  glyphIds: number[];          // as shaped, left to right on the page
  nominalIds: number[];        // one glyph per character, unshaped
  codePoints: number[][];      // per shaped glyph, logical characters
  glyphX: number[];            // pen x of each shaped glyph
};

const cache = new Map<string, fontkit.Font>();

function open(rec: FontRecord): fontkit.Font {
  let f = cache.get(rec.id);
  if (!f) {
    const buf = readFileSync(join(FONT_DIR, rec.file));
    const o = fontkit.create(buf);
    f = "fonts" in o ? o.fonts[0]! : o;
    cache.set(rec.id, f);
  }
  return f;
}

export function shape(fontId: string, text: string): Shaped {
  const rec = fontRecord(fontId);
  const font = open(rec);
  const run = font.layout(text);
  const cmds: Cmd[] = [];
  const glyphX: number[] = [];
  let pen = 0;
  run.glyphs.forEach((g, i) => {
    const p = run.positions[i]!;
    const gx = pen + p.xOffset;
    glyphX.push(gx);
    const raw = g.path.commands.map((c): Cmd => {
      const a = c.args;
      if (c.command === "moveTo") return { t: "M", x: a[0]!, y: a[1]! };
      if (c.command === "lineTo") return { t: "L", x: a[0]!, y: a[1]! };
      if (c.command === "quadraticCurveTo") {
        return { t: "Q", x1: a[0]!, y1: a[1]!, x: a[2]!, y: a[3]! };
      }
      if (c.command === "bezierCurveTo") {
        return { t: "C", x1: a[0]!, y1: a[1]!, x2: a[2]!, y2: a[3]!,
          x: a[4]!, y: a[5]! };
      }
      return { t: "Z" };
    });
    cmds.push(...mapPoints(raw, (x, y) => [x + gx, -(y + p.yOffset)]));
    pen += p.xAdvance;
  });
  // read through the shape fontkit really has (the typings differ by
  // the app that compiles this file)
  const fx = font as unknown as { unitsPerEm: number; capHeight: number;
    glyphForCodePoint(c: number): { id: number } };
  const rx = run as unknown as { direction?: string;
    glyphs: { id: number; codePoints: number[] }[] };
  const nominalIds = [...text].map(
    (ch) => fx.glyphForCodePoint(ch.codePointAt(0)!).id);
  return { cmds, advance: pen, upm: fx.unitsPerEm,
    capHeight: fx.capHeight || fx.unitsPerEm * 0.7,
    direction: rx.direction === "rtl" ? "rtl" : "ltr",
    glyphIds: rx.glyphs.map((g) => g.id), nominalIds,
    codePoints: rx.glyphs.map((g) => g.codePoints), glyphX };
}
