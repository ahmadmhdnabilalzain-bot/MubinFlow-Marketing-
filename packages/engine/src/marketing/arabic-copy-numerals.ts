import {
  MARKETING_ARABIC_LETTER, marketingCopyFault,
} from "./arabic-copy-fault";
import type { MarketingCopyFault } from "./arabic-copy-fault";

/** Which digits a piece uses: the brief's choice, or `any-consistent`
 * (the first number written sets the digits for the rest). */
export type MarketingNumeralPolicy =
  "arabic-indic" | "western" | "any-consistent";

type Set = "arabic-indic" | "western" | "persian";
const D = "[0-9\\u0660-\\u0669\\u06F0-\\u06F9]";
const NUMBER = new RegExp(`${D}+(?:[.,\\u066B\\u066C]${D}+)*`, "gu");
const SKIP = /(?:https?:\/\/|www\.)\S*$|[#@]\S*$|\S@\S*$/;

const setOf = (ch: string): Set => ch >= "0" && ch <= "9" ? "western"
  : ch >= "٠" && ch <= "٩" ? "arabic-indic" : "persian";

const toSet = (s: string, to: "western" | "arabic-indic") =>
  s.replace(new RegExp(D, "g"), (c) => {
    const n = c.charCodeAt(0) - (setOf(c) === "western" ? 48
      : setOf(c) === "arabic-indic" ? 0x660 : 0x6f0);
    return to === "western" ? String(n) : String.fromCharCode(0x660 + n);
  });

/** A number written with Latin letters against it ("B2B", "iPhone15"),
 * after a Latin word ("iPhone 15"), or inside a link, tag or address
 * is part of a name, not a figure. */
function isName(text: string, from: number, to: number): boolean {
  const before = text.slice(0, from);
  // A currency code before a number makes it a price, not a name.
  if (/(?<![A-Za-z])(?:AED|Dhs?)\.?\s?$/i.test(before)) return false;
  return /[A-Za-z][-_.]?$/.test(before) || /^[A-Za-z]/.test(text.slice(to))
    || /[A-Za-z][A-Za-z0-9-]*\s$/.test(before)
    || SKIP.test(before + text.slice(from, to));
}

/** Numbers in the wrong digits for the piece, and numbers that mix
 * two digit sets, each with its place and the same number in the
 * right digits. Persian digits (U+06F0 to 06F9) are never right for
 * Arabic copy. */
export function marketingArabicNumerals(text: string,
  policy: MarketingNumeralPolicy = "any-consistent"): MarketingCopyFault[] {
  const out: MarketingCopyFault[] = [];
  let want: "western" | "arabic-indic" | null =
    policy === "any-consistent" ? null : policy;
  for (const m of text.matchAll(NUMBER)) {
    const [from, to] = [m.index!, m.index! + m[0].length];
    if (isName(text, from, to)) continue;
    const sets = new Set([...m[0].replace(/[^0-9٠-۹]/g, "")]
      .map(setOf));
    const only = sets.size === 1 ? [...sets][0]! : null;
    want ??= only === "arabic-indic" ? "arabic-indic" : "western";
    if (only === want) continue;
    const fix = toSet(m[0], want);
    const why = sets.size > 1 ? "mixes two kinds of digit"
      : only === "persian" ? "is in Persian digits"
      : `is in ${only === "western" ? "Western" : "Arabic-Indic"} digits`;
    out.push(marketingCopyFault(text, "numerals", "fault", from, to,
      `the number ${m[0]} ${why}; this piece uses ${want === "western"
        ? "Western" : "Arabic-Indic"} digits`, fix));
  }
  return out;
}

/** Whether the text holds an Arabic letter beside the place, for
 * rules that apply to Arabic sentences only. */
export const marketingArabicNear = (text: string, at: number) =>
  MARKETING_ARABIC_LETTER.test(text.slice(Math.max(0, at - 3), at + 3));
