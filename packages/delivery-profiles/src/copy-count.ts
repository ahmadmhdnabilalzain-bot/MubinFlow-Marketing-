// Counting text the way platforms do, right for Arabic, emoji and
// combined characters, with the offset where a count is reached.
import type { Counting } from "./copy-types";

const SEG = new Intl.Segmenter("en", { granularity: "grapheme" });
const EMOJI = new RegExp("^(?:\\p{Extended_Pictographic}|"
  + "\\p{Regional_Indicator}|[#*0-9]\\uFE0F?\\u20E3)", "u");

/** Every way of counting one text, so the right one is chosen. */
export type Counts = { codepoints: number; graphemes: number;
  utf16: number };

export function copyCounts(text: string): Counts {
  const t = text.normalize("NFC");
  return { codepoints: [...t].length,
    graphemes: [...SEG.segment(t)].length, utf16: t.length };
}

const WIDE: [number, number][] = [[0x1100, 0x115f], [0x2e80, 0xa4cf],
  [0xac00, 0xd7a3], [0xf900, 0xfaff], [0xfe30, 0xfe6f],
  [0xff00, 0xff60], [0xffe0, 0xffe6], [0x20000, 0x3ffff]];
const isWide = (cp: number) =>
  WIDE.some(([a, b]) => cp >= a && cp <= b);

/** X's one-weight ranges (twitter-text configuration); all else 2. */
const LIGHT: [number, number][] = [[0, 0x10ff], [0x2000, 0x200d],
  [0x2010, 0x201f], [0x2032, 0x2037]];
const isLight = (cp: number) =>
  LIGHT.some(([a, b]) => cp >= a && cp <= b);

/** The URL weight on X. */
export const X_LINK_WEIGHT = 23;
const LINK = /https?:\/\/[^\s]+/g;

function graphemeWeight(g: string, how: Counting): number {
  const cps = [...g];
  if (how === "codepoints") return cps.length;
  const emoji = EMOJI.test(g);
  if (how === "x-weighted") {
    return emoji ? 2 : cps.reduce((n, c) =>
      n + (isLight(c.codePointAt(0)!) ? 1 : 2), 0);
  }
  if (how === "tiktok-ad" && emoji) return 2;
  return cps.reduce((n, c) => n + (isWide(c.codePointAt(0)!) ? 2 : 1), 0);
}

/** The pieces of a text with each one's weight and its place. A link
 * on X is one piece. */
function pieces(text: string, how: Counting) {
  const out: { at: number; end: number; w: number }[] = [];
  const links = how === "x-weighted"
    ? [...text.matchAll(LINK)].map((m) => [m.index!, m.index! +
      m[0].length] as const) : [];
  let skipTo = 0;
  for (const { segment: g, index: at } of SEG.segment(text)) {
    if (at < skipTo) continue;
    const link = links.find(([from]) => from === at);
    if (link) {
      out.push({ at, end: link[1], w: X_LINK_WEIGHT });
      skipTo = link[1];
    } else {
      out.push({ at, end: at + g.length, w: graphemeWeight(g, how) });
    }
  }
  return out;
}

/** The text a count is made on: TikTok leaves out spaces at the ends. */
const body = (text: string, how: Counting) => how === "tiktok-ad"
  ? { lead: text.length - text.trimStart().length, text: text.trim() }
  : { lead: 0, text };

/** The length of a text as the platform counts it. Not normalised
 * here: offsets must stay those of the text given. */
export function copyLength(text: string, how: Counting): number {
  return pieces(body(text, how).text, how).reduce((n, p) => n + p.w, 0);
}

/** The offset where the count first goes over `n`: the start of the
 * first piece that does not fit. The text length when all fits. */
export function offsetAtCount(text: string, how: Counting, n: number) {
  const b = body(text, how);
  let used = 0;
  for (const p of pieces(b.text, how)) {
    used += p.w;
    if (used > n) return b.lead + p.at;
  }
  return text.length;
}

/** Hashtags: a # then letters, marks, digits, underscores or the
 * zero-width non-joiner (Persian and Arabic tags use it), with a
 * letter in it, not after a word character. */
const TAG = /(?<![\p{L}\p{M}\p{N}_&#])#([\p{L}\p{M}\p{N}_\u200c]+)/gu;
const MENTION = /(?<![\p{L}\p{N}_.@])@[A-Za-z0-9._]{1,30}/gu;

export type Span = { text: string; start: number; end: number };

const spans = (text: string, re: RegExp, keep = (_: string) => true) =>
  [...text.matchAll(re)].filter((m) => keep(m[0])).map((m): Span => ({
    text: m[0], start: m.index!, end: m.index! + m[0].length }));

export const hashtagsIn = (text: string): Span[] =>
  spans(text, TAG, (t) => /[\p{L}]/u.test(t));
export const mentionsIn = (text: string): Span[] => spans(text, MENTION);

/** Whether the text carries an Arabic letter. */
export const hasArabic = (text: string) =>
  /[؀-ۿݐ-ݿࢠ-ࣿﭐ-﷿ﹰ-﻿]/
    .test(text);
