// LEDGER 4me: Arabic of the checkout and client job page is shown only
// with a passing record. Edit those strings without running the gate and
// the part falls back to English; this test fails to say so.
import { describe, expect, it } from "vitest";
import {
  marketingArabicRecordCovers, marketingArabicRecordProblems,
} from "@payroll/marketing-arabic-gate";
import {
  marketingMessageLines,
} from "@payroll/marketing-arabic-gate/messages";
import {
  ARABIC_PENDING, ARABIC_RECORDS, GATED_ARABIC, PENDING_ARABIC,
  gatedArabic, servedArabic,
} from "../src/i18n/arabic-gate";
import ar from "../src/messages/ar.json";
import en from "../src/messages/en.json";

describe("the Arabic of the checkout and the job page", () => {
  // LEDGER 4me, 4sm: a part with a passing record serves its Arabic; a
  // part whose record is stale (its English moved on) serves English
  // until the held gate is run again. Never a third state.
  it.each([...GATED_ARABIC])("%s: Arabic with a passing record, "
    + "English without", (p) => {
    const lines = marketingMessageLines(ar, en, p);
    // a line taken out since the run leaves the record standing
    const problems = marketingArabicRecordCovers(ARABIC_RECORDS[p], lines)
      ? [] : marketingArabicRecordProblems(ARABIC_RECORDS[p], lines);
    const [a, b] = p.split(".") as [string, string];
    type Tree = Record<string, Record<string, unknown>>;
    const served = (servedArabic(ar, en) as unknown as Tree)[a]?.[b];
    const want = problems.length === 0 ? (ar as unknown as Tree)[a]?.[b]
      : (en as unknown as Tree)[a]?.[b];
    expect(served).toEqual(want);
    if (problems.length > 0) {
      console.warn(`GAP ${p}: record stale (${problems.join("; ")}); `
        + "English stands in until the gate is run (LEDGER 4sm)");
    }
  });
  it("holds no part back: the pending lists are empty", () => {
    expect(ARABIC_PENDING).toEqual([]);
    expect(PENDING_ARABIC).toEqual([]);
  });
  it("never shows a gated key without a passing record", () => {
    type Tree = Record<string, Record<string, unknown>>;
    const tree = (m: unknown) => m as Tree;
    const none = tree(servedArabic(ar, en, {}));
    const edited = structuredClone(tree(ar));
    for (const p of GATED_ARABIC) {
      const [a, b] = p.split(".") as [string, string];
      expect(none[a]?.[b]).toEqual(tree(en)[a]?.[b]);
      const part = edited[a]?.[b] as Record<string, string>;
      part["title"] += " جدا";
    }
    const served = tree(servedArabic(edited as unknown as typeof ar, en));
    for (const p of GATED_ARABIC) {
      const [a, b] = p.split(".") as [string, string];
      expect(served[a]?.[b]).toEqual(tree(en)[a]?.[b]);
    }
  });
  it("shows English where a record is missing or the text was edited",
    () => {
      const edited = structuredClone(ar);
      edited.me.job.live.passed = `${edited.me.job.live.passed} جدا`;
      const g = gatedArabic(edited, en) as typeof ar;
      expect(g.me.job).toEqual(en.me.job);
      expect(g.signup.hosted).toEqual(ar.signup.hosted);
      const none = gatedArabic(ar, en, {}) as typeof ar;
      expect(none.signup.hosted).toEqual(en.signup.hosted);
      expect(none.me.job).toEqual(en.me.job);
    });
});
