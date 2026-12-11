// Text to outlines. harfbuzz shapes the whole run, so Arabic comes out
// in its joined forms; opentype.js and fontkit read the font itself.
import * as hb from "harfbuzzjs";
import * as fontkit from "fontkit";
import * as opentype from "opentype.js";
import { ensureFont, source } from "./fonts";
import { P, dataOf, pathOf } from "./paper";

export type LoadedFont = {
  id: string; upem: number; hb: hb.Font; ot: opentype.Font;
  capHeight: number; xHeight: number; licenceNote: string;
};

const loaded = new Map<string, LoadedFont>();

export async function loadFont(id: string): Promise<LoadedFont> {
  const hit = loaded.get(id);
  if (hit) return hit;
  const buf = await ensureFont(id);
  const bytes = new Uint8Array(buf);
  const face = new hb.Face(new hb.Blob(bytes));
  const fk = fontkit.create(buf) as fontkit.Font;
  const ot = opentype.parse(buf.buffer.slice(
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

/** Outline a whole run. Arabic must be a word, never a single letter. */
export async function outlineText(fontId: string, text: string,
  size: number): Promise<Outline> {
  const f = await loadFont(fontId);
  const arabic = ARABIC.test(text);
  const letters = (text.match(ARABIC_LETTER) ?? []).length;
  if (arabic && letters < 2) {
    throw new Error("Arabic is outlined as a joined run, not a single letter");
  }
  const { infos, pos } = shapeGlyphs(f, text, arabic);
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
  const contextual = infos.filter((g) => !iso.has(g.codepoint)).length;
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
