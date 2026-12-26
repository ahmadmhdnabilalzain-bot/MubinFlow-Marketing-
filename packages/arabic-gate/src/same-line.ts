// A rewrite that hands back the ruled line as it was is no act on the
// ruling, however the writer words it.
import type { MarketingArabicLine } from "./types";

/** The line as a reader sees it: no direction marks, stretching, vowel
 * marks or doubled spaces. */
const read = (ar: string) => ar.normalize("NFC")
  .replace(/[\u200E\u200F\u061C\u0640\u064B-\u065F\u0670]/gu, "")
  .replace(/\s+/gu, " ").trim();

/** True where every line ruled on came back as it was. With no line
 * named, the whole text is what the ruling was on. */
export function sameBack(was: readonly MarketingArabicLine[],
  next: readonly MarketingArabicLine[],
  ruled: ReadonlySet<string>): boolean {
  return was.every((l, i) => (ruled.size > 0 && !ruled.has(l.id))
    || read(l.ar) === read(next[i]!.ar));
}

export const SAME_BACK = "You handed back the same line. The ruling says "
  + "it does not stand: change it as ruled, then answer in full.";
