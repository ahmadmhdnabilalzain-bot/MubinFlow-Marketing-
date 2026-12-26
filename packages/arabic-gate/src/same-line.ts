// A rewrite that hands back the ruled line as it was is no act on the
// ruling, however the writer words it.
import { marketingMarkOf } from "@payroll/engine/marketing";
import type { MarketingArabicLine } from "./types";

/** The line as a reader sees it: no unseen format characters (marks,
 * joiners, isolates, soft hyphen), stretching or vowel marks. Spacing and
 * order are the engine's one check's own. */
const read = (ar: string) => ar.normalize("NFC")
  .replace(/[\p{Cf}\u0640\u064B-\u065F\u0670]/gu, "");

/** True where every line ruled on came back as it was. With no line
 * named, the whole text is what the ruling was on. */
export function sameBack(was: readonly MarketingArabicLine[],
  next: readonly MarketingArabicLine[],
  ruled: ReadonlySet<string>): boolean {
  const mark = (lines: readonly MarketingArabicLine[]) =>
    marketingMarkOf(lines.filter((l) => ruled.size === 0 || ruled.has(l.id))
      .map((l) => ({ id: l.id, ar: read(l.ar) })));
  return mark(was) === mark(next);
}

export const SAME_BACK = "You handed back the same line. The ruling says "
  + "it does not stand: change it as ruled, then answer in full.";
