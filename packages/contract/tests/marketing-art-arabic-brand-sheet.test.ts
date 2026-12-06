import { describe, expect, it } from "vitest";
import {
  MarketingArabicBrandSheet,
} from "../src/marketing-art-arabic-brand-sheet";
import { firstIssuePath, loadFixture, withPath } from "./marketing-fixture";

const good = loadFixture("arabic-brand-sheet");
const path = (p: string, v: unknown) =>
  firstIssuePath(MarketingArabicBrandSheet, withPath(good, p, v));
const formats = (good.body as any).numbersAndFormats.formats;

describe("arabic-brand-sheet", () => {
  it("accepts the pack's example", () => {
    const r = MarketingArabicBrandSheet.safeParse(good);
    expect(r.success ? [] : r.error.issues).toEqual([]);
  });
  it.each([
    ["a register outside the list", "body.register.channels.0.register",
      "levantine"],
    ["a first entry that is not the brand", "body.namesAndTerms.0.kind",
      "product"],
    ["a confirmation with no date", "body.namesAndTerms.0.confirmation",
      { by: "Layla, founder" }],
    ["only five kinds of format", "body.numbersAndFormats.formats",
      formats.slice(0, 5)],
    ["a kind of format written twice",
      "body.numbersAndFormats.formats.1.kind", "date"],
    ["a date in the other digit family",
      "body.numbersAndFormats.formats.0.written", "١٠ ديسمبر ٢٠٢٦"],
    ["nothing only the reader can settle",
      "body.clientConfirmation.onlyTheirReaderCanSettle", []],
    ["a sign-off by the wrong agent", "envelope.signOff.by", "copywriter"],
  ])("rejects %s, at its path", (_n, p, value) => {
    expect(path(p, value)).toBe(p);
  });
});
