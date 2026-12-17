// LEDGER 4me: Arabic of the checkout and client job page is shown only
// with a passing record. Edit those strings without running the gate and
// the part falls back to English; this test fails to say so.
import { describe, expect, it } from "vitest";
import {
  marketingArabicRecordProblems,
} from "@payroll/marketing-arabic-gate";
import {
  marketingMessageLines,
} from "@payroll/marketing-arabic-gate/messages";
import {
  ARABIC_PENDING, ARABIC_RECORDS, GATED_ARABIC, gatedArabic,
} from "../src/i18n/arabic-gate";
import ar from "../src/messages/ar.json";
import en from "../src/messages/en.json";

describe("the Arabic of the checkout and the job page", () => {
  const filed = GATED_ARABIC.filter((p) => !ARABIC_PENDING.includes(p));
  it.each(filed)("%s: its record passes for the text now", (p) => {
    expect(marketingArabicRecordProblems(ARABIC_RECORDS[p],
      marketingMessageLines(ar, en, p))).toEqual([]);
  });
  it("holds a part with no record in English until one is filed", () => {
    const g = gatedArabic(ar, en) as typeof ar;
    for (const p of ARABIC_PENDING) {
      const rec = ARABIC_RECORDS[p];
      expect(rec === undefined || marketingArabicRecordProblems(rec,
        marketingMessageLines(ar, en, p)).length > 0).toBe(true);
    }
    expect(g.signup.terms).toEqual(en.signup.terms);
    expect(g.signup.checkout).toEqual(en.signup.checkout);
    expect(g.signup.hosted).toEqual(ar.signup.hosted);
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
