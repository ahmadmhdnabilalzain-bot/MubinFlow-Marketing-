// Shape each Arabic run with HarfBuzz and read the glyphs back.
import * as hb from "harfbuzzjs";
import type { Finding } from "./types";
import { type Run, isArabicLetter, isTransparent, joinClass,
  locate } from "./runs";

export type Shaper = { font: hb.Font; upem: number; label: string };
export type Glyph = {
  gid: number; cluster: number; xAdvance: number;
  xOffset: number; yOffset: number;
};

export function makeShaper(bytes: Uint8Array, label: string): Shaper {
  const face = new hb.Face(new hb.Blob(bytes));
  return { font: new hb.Font(face), upem: face.upem, label };
}

export function shapeText(s: Shaper, text: string): Glyph[] {
  const b = new hb.Buffer();
  b.addText(text);
  b.setDirection(hb.Direction.RTL);
  b.setScript("Arab");
  b.setLanguage("ar");
  hb.shape(s.font, b);
  const infos = b.getGlyphInfos();
  const pos = b.getGlyphPositions();
  return infos.map((g, i) => {
    const p = pos[i] as hb.GlyphPosition;
    return { gid: g.codepoint, cluster: g.cluster, xAdvance: p.xAdvance,
      xOffset: p.xOffset, yOffset: p.yOffset };
  });
}

function isolatedGid(s: Shaper, letter: string): number | null {
  const g = shapeText(s, letter);
  return g.length === 1 ? (g[0] as Glyph).gid : null;
}

/** The nearest letter on a side, skipping marks. Null across a break. */
function neighbour(t: string, i: number, step: number): string | null {
  for (let j = i + step; j >= 0 && j < t.length; j += step) {
    const c = t[j] as string;
    if (isTransparent(c)) continue;
    return c;
  }
  return null;
}

/** Should this letter take a joined form here? */
export function shouldJoin(t: string, i: number): boolean {
  const c = t[i] as string;
  const mine = joinClass(c);
  const prev = neighbour(t, i, -1);
  const next = neighbour(t, i, 1);
  const fromPrev = prev !== null && joinClass(prev) === "dual"
    && mine !== "none";
  const toNext = next !== null && mine === "dual"
    && joinClass(next) !== "none";
  return fromPrev || toNext;
}

function whereOf(text: string, run: Run, i: number, span: string) {
  const index = run.start + i;
  return { line: locate(text, index), index, span, run: run.n };
}

function breakFindings(text: string, run: Run): Finding[] {
  const out: Finding[] = [];
  const t = run.text;
  [...t].forEach((c, i) => {
    if (c !== "\u{200C}") return;
    const a = neighbour(t, i, -1);
    const b = neighbour(t, i, 1);
    if (a && b && joinClass(a) === "dual" && joinClass(b) !== "none") {
      out.push({ kind: "join-broken", level: "error",
        message: "a zero-width non-joiner cuts a join inside a word",
        where: whereOf(text, run, i, `${a}${c}${b}`) });
    }
  });
  return out;
}

function glyphFindings(s: Shaper, text: string, run: Run): Finding[] {
  const out: Finding[] = [];
  const t = run.text;
  const glyphs = shapeText(s, t);
  for (const g of glyphs) {
    if (g.gid === 0) {
      const ch = t[g.cluster] ?? "";
      out.push({ kind: "notdef", level: "error",
        message: `the font has no glyph for U+${hex(ch)}`,
        where: whereOf(text, run, g.cluster, ch) });
    }
  }
  const cl = glyphs.map((g) => g.cluster);
  if (cl.some((c, i) => i > 0 && c > (cl[i - 1] as number))) {
    out.push({ kind: "direction", level: "error",
      message: "glyphs come out left to right for an Arabic run",
      where: whereOf(text, run, 0, t.slice(0, 12)) });
  }
  return out.concat(joinFindings(s, text, run, glyphs));
}

function hex(ch: string): string {
  return (ch.codePointAt(0) ?? 0).toString(16).toUpperCase()
    .padStart(4, "0");
}

function joinFindings(s: Shaper, text: string, run: Run,
  glyphs: Glyph[]): Finding[] {
  const out: Finding[] = [];
  const t = run.text;
  [...t].forEach((c, i) => {
    if (!isArabicLetter(c) || !shouldJoin(t, i)) return;
    const mine = glyphs.filter((g) => g.cluster === i);
    const iso = isolatedGid(s, c);
    if (mine.length !== 1 || iso === null) return;
    if ((mine[0] as Glyph).gid === iso) {
      out.push({ kind: "join-missing", level: "error",
        message: `"${c}" is drawn in its isolated form where it joins`,
        where: whereOf(text, run, i, c) });
    }
  });
  return out;
}

/** Glyph-level findings for every Arabic run. */
export function shapeFindings(s: Shaper, text: string,
  runs: Run[]): Finding[] {
  return runs.flatMap((r) => [...breakFindings(text, r),
    ...glyphFindings(s, text, r)])
    .sort((a, b) => a.where.index - b.where.index);
}
