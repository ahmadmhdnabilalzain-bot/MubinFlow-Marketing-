// Typesetting as outlines. Every line is split into runs by script
// (Arabic runs are shaped right to left, Latin and digit runs left to
// right), so a number inside an Arabic line is never reversed. The
// result is vector paths in points, y down, ready for any writer.
import { type Cmd, place, shape } from "@payroll/marketing-brand-kit";
import type { Face } from "./design";

export type Item = { cmds: Cmd[]; hex: string };
export type Run = { text: string; arabic: boolean };
export type Anchor = "left" | "right" | "centre";

const AR = /[؀-ۿݐ-ݿﭐ-﷿ﹰ-﻿]/;
const AR_PUNCT = /[،؛؟]/;
const isArabic = (ch: string): boolean => AR.test(ch) || AR_PUNCT.test(ch);

const WEAK = /[\s.,:;\-()/]/;

/** Split into script runs; spaces and stops join the run before. */
export function runs(text: string): Run[] {
  const chars = [...text];
  const cls = chars.map((ch): number =>
    isArabic(ch) ? 1 : WEAK.test(ch) ? -1 : 0);
  let prev = -1;
  const strong = cls.map((c) => (c === -1 ? prev : (prev = c)));
  const first = cls.find((c) => c !== -1) ?? 0;
  const out: Run[] = [];
  chars.forEach((ch, i) => {
    const arabic = (strong[i]! === -1 ? first : strong[i]!) === 1;
    const last = out[out.length - 1];
    if (last && last.arabic === arabic) last.text += ch;
    else out.push({ text: ch, arabic });
  });
  return out;
}

const fontOf = (face: Face, arabic: boolean): string => {
  if (arabic) {
    if (!face.arabic) throw new Error("no Arabic font in this face");
    return face.arabic;
  }
  return face.latin;
};

/** Width of one line in points. */
export function width(face: Face, text: string, size: number): number {
  let w = 0;
  for (const r of runs(text)) {
    const s = shape(fontOf(face, r.arabic), r.text);
    w += (s.advance / s.upm) * size;
  }
  return w;
}

/** Greedy wrap on spaces. A word wider than the box stays whole. */
export function wrap(face: Face, text: string, size: number,
  maxW: number): string[] {
  const lines: string[] = [];
  let cur = "";
  for (const word of text.split(/\s+/).filter(Boolean)) {
    const next = cur ? `${cur} ${word}` : word;
    if (cur && width(face, next, size) > maxW) {
      lines.push(cur);
      cur = word;
    } else cur = next;
  }
  if (cur) lines.push(cur);
  return lines;
}

/** One line as outlines. `x` is the left edge, right edge or centre. */
export function setLine(face: Face, text: string, size: number,
  hex: string, x: number, baseline: number, anchor: Anchor,
  dir: "ltr" | "rtl"): Item[] {
  const parts = runs(text.trim()).map((r) => {
    const s = shape(fontOf(face, r.arabic), r.text);
    return { s, w: (s.advance / s.upm) * size, k: size / s.upm };
  });
  const total = parts.reduce((a, p) => a + p.w, 0);
  const left = anchor === "left" ? x : anchor === "right" ? x - total
    : x - total / 2;
  const visual = dir === "rtl" ? [...parts].reverse() : parts;
  let at = left;
  const items: Item[] = [];
  for (const p of visual) {
    items.push({ cmds: place(p.s.cmds, p.k, at, baseline), hex });
    at += p.w;
  }
  return items;
}

export type Box = { items: Item[]; lines: string[]; height: number;
  fits: boolean };

/** A wrapped paragraph in a box; `fits` is false past `maxLines`. */
export function paragraph(face: Face, text: string, size: number,
  hex: string, x: number, top: number, w: number, leading: number,
  dir: "ltr" | "rtl", maxLines = 99): Box {
  const lines = wrap(face, text, size, w);
  const items: Item[] = [];
  lines.forEach((ln, i) => {
    const base = top + size + i * leading;
    items.push(...setLine(face, ln, size, hex,
      dir === "rtl" ? x + w : x, base,
      dir === "rtl" ? "right" : "left", dir));
  });
  const widest = Math.max(0, ...lines.map((l) => width(face, l, size)));
  return { items, lines, height: lines.length * leading,
    fits: lines.length <= maxLines && widest <= w + 0.01 };
}
