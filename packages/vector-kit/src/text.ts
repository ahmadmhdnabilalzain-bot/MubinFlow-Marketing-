/// <reference path="./opentype.d.ts" />
// Text to outlines. harfbuzz shapes the whole run, so Arabic comes out
// in its joined forms; opentype.js and fontkit read the font itself.
import * as hb from "harfbuzzjs";
import * as fontkit from "fontkit";
import * as opentype from "opentype.js";
import { ensureFont, source } from "./fonts";
import { P, dataOf, pathOf } from "./paper";
import { visualRuns } from "./bidi";

export type LoadedFont = {
  id: string; upem: number; hb: hb.Font; ot: opentype.Font;
  capHeight: number; xHeight: number; licenceNote: string;
};

// tsx loads this package as CommonJS, where the namespace has no
// `parse`; vitest loads the ES build, where it does. Take either.
const parseFont: typeof opentype.parse = (b) =>
  (opentype.parse ??
    (opentype as unknown as { default: typeof opentype }).default.parse)(b);

const loaded = new Map<string, LoadedFont>();

export async function loadFont(id: string): Promise<LoadedFont> {
  const hit = loaded.get(id);
  if (hit) return hit;
  const buf = await ensureFont(id);
  const bytes = new Uint8Array(buf);
  const face = new hb.Face(new hb.Blob(bytes));
  const fk = fontkit.create(buf) as unknown as { capHeight: number;
    xHeight: number; copyright?: string };
  const ot = parseFont(buf.buffer.slice(
    buf.byteOffset, buf.byteOffset + buf.byteLength) as ArrayBuffer);
  const f: LoadedFont = { id, upem: face.upem, hb: new hb.Font(face), ot,
    capHeight: fk.capHeight, xHeight: fk.xHeight,
    licenceNote: `${source(id).licence}: ${fk.copyright ?? ""}` };
  loaded.set(id, f);
  return f;
}

export type Outline = {
  d: string; width: number; ascent: number; descent: number;
  glyphs: number; contextual: number; font: LoadedFont; size: number;
};

const ARABIC = /[؀-ۿݐ-ݿ]/;
const ARABIC_LETTER = /[ء-يٮ-ۓ]/g;
const JOINER = "\u200d";

function shapeGlyphs(f: LoadedFont, text: string, rtl: boolean) {
  const b = new hb.Buffer();
  b.addText(text);
  b.setDirection(rtl ? hb.Direction.RTL : hb.Direction.LTR);
  b.guessSegmentProperties();
  hb.shape(f.hb, b);
  const out = { infos: b.getGlyphInfos(), pos: b.getGlyphPositions() };
  return out;
}

/** Glyph ids a letter takes when shaped alone (its isolated form). */
function isolatedIds(f: LoadedFont, text: string): Set<number> {
  const ids = new Set<number>();
  for (const ch of new Set(text.match(ARABIC_LETTER) ?? [])) {
    for (const i of shapeGlyphs(f, ch, true).infos) ids.add(i.codepoint);
  }
  return ids;
}

/** Outline a whole run. A bare Arabic letter is refused (it would only
 *  ever show its isolated form by accident); a letter joined to a
 *  zero-width joiner is how a chosen form is asked for, see `outlineLetter`. */
export async function outlineText(fontId: string, text: string,
  size: number): Promise<Outline> {
  return run(fontId, text, size, text.includes(JOINER));
}

async function run(fontId: string, text: string, size: number,
  single: boolean): Promise<Outline> {
  const f = await loadFont(fontId);
  const arabic = ARABIC.test(text);
  const letters = (text.match(ARABIC_LETTER) ?? []).length;
  if (arabic && letters === 1 && !single) {
    throw new Error("Arabic is outlined as a joined run, not a single letter");
  }
  // A joiner asks for one letter's form: that is a single RTL run.
  const shaped = (single ? [{ text, rtl: true }] : visualRuns(text))
    .map((r) => shapeGlyphs(f, r.text, r.rtl));
  const infos = shaped.flatMap((s) => s.infos);
  const pos = shaped.flatMap((s) => s.pos);
  const k = size / f.upem;
  const parts: string[] = [];
  let pen = 0;
  infos.forEach((g, i) => {
    const p = pos[i]!;
    const d = f.hb.glyphToPath(g.codepoint);
    if (d) parts.push(place(d, (pen + p.xOffset) * k, -p.yOffset * k, k));
    pen += p.xAdvance;
  });
  const iso = arabic ? isolatedIds(f, text) : new Set<number>();
  const contextual = infos.filter((g) => !iso.has(g.codepoint)
    && f.hb.glyphToPath(g.codepoint)).length;
  return { d: parts.join(" "), width: pen * k, glyphs: infos.length,
    ascent: f.ot.ascender * k, descent: -f.ot.descender * k,
    contextual: arabic ? contextual : 0, font: f, size };
}

function place(d: string, x: number, y: number, k: number): string {
  const item = pathOf(d);
  item.scale(k, -k, new (P().Point)(0, 0));
  item.translate(new (P().Point)(x, y));
  return dataOf(item);
}

export type LetterForm = "isolated" | "initial" | "medial" | "final";

const FORM_TEXT: Record<LetterForm, (c: string) => string> = {
  isolated: (c) => c, initial: (c) => c + JOINER,
  medial: (c) => JOINER + c + JOINER, final: (c) => JOINER + c,
};

/** One Arabic letter in a chosen form, for a monogram. HarfBuzz picks the
 *  glyph from the joiner on either side. Letters that join only to the
 *  right (alef, dal, ra, waw and the like) have no initial or medial
 *  form, so those ask return their isolated or final shape. */
export async function outlineLetter(fontId: string, letter: string,
  form: LetterForm, size: number): Promise<Outline> {
  if ([...letter].length !== 1 || (letter.match(ARABIC_LETTER) ?? [])
    .length !== 1) {
    throw new Error("outlineLetter takes exactly one Arabic letter");
  }
  return run(fontId, FORM_TEXT[form](letter), size, true);
}
