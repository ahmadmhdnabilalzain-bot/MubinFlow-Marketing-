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
  const indic = () => {
    const g = structuredClone(good) as any;
    const n = g.body.numbersAndFormats;
    n.digits = "arabic-indic";
    const w = ["١٠ ديسمبر ٢٠٢٦", "٥:٣٠ م", "٦٥٠ درهم", "+٩٧١ ٤ ٠٠٠ ٠٠٠٠",
      "٢٠٪", "٥ مل"];
    n.formats.forEach((f: any, i: number) => { f.written = w[i]; });
    return g;
  };
  it("accepts an Arabic-Indic sheet with machine forms in Western digits",
    () => {
      const g = indic();
      const f = g.body.numbersAndFormats.formats;
      f[3].machineForm = "+97140000000";
      f[2].machineForm = "AED 650";
      expect(firstIssuePath(MarketingArabicBrandSheet, g)).toBe("");
      expect(MarketingArabicBrandSheet.safeParse(g).success).toBe(true);
    });
  it.each([
    ["a tappable phone in Western digits in the written form", 3,
      "+971 4 000 0000"],
    ["a price on a button in Western digits in the written form", 2,
      "650 درهم"],
  ])("rejects %s on an Arabic-Indic sheet", (_n, i, written) => {
    const g = indic();
    g.body.numbersAndFormats.formats[i].written = written;
    expect(firstIssuePath(MarketingArabicBrandSheet, g))
      .toBe(`body.numbersAndFormats.formats.${i}.written`);
  });
  it("rejects a machine form in Arabic-Indic digits", () => {
    const g = indic();
    g.body.numbersAndFormats.formats[3].machineForm = "+٩٧١٤٠٠٠٠٠٠٠";
    expect(firstIssuePath(MarketingArabicBrandSheet, g))
      .toBe("body.numbersAndFormats.formats.3.machineForm");
  });
  it("rejects Arabic-Indic digits in a machine form on a Western sheet",
    () => {
      expect(path("body.numbersAndFormats.formats.3.machineForm",
        "+٩٧١٤٠٠٠٠٠٠٠"))
        .toBe("body.numbersAndFormats.formats.3.machineForm");
    });
  it("keeps the rule for the written form on a Western sheet", () => {
    const p = "body.numbersAndFormats.formats.3.written";
    expect(path(p, "+٩٧١ ٤ ٠٠٠ ٠٠٠٠")).toBe(p);
  });
  it.each([
    ["a machine form that is empty",
      "body.numbersAndFormats.formats.3.machineForm", ""],
    ["a machine form that is a number",
      "body.numbersAndFormats.formats.3.machineForm", 97140000000],
    ])("rejects %s", (_n, p, v) => {
    expect(path(p, v)).toBe(p);
  });
  it.each([
    ["a machine form that is too long",
      "body.numbersAndFormats.formats.3.machineForm", "1".repeat(121)],
  ])("takes %s: no limit (4za)", (_n, p, v) => {
    expect(path(p, v)).toBe("");
  });
  it.each([
    // 4um: any asked dialect stands; only a white dialect is refused
    ["a white dialect", "body.register.channels.0.register",
      "white dialect"],
    ["a first entry that is not the brand", "body.namesAndTerms.0.kind",
      "product"],
    ["a confirmation with no date", "body.namesAndTerms.0.confirmation",
      { by: "Layla, founder" }],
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
  it.each([
    ["only five kinds of format", "body.numbersAndFormats.formats",
      formats.slice(0, 5)],
  ])("takes %s: no limit (4za)", (_n, p, value) => {
    expect(path(p, value)).toBe("");
  });
});
