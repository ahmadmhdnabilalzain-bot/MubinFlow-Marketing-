// LEDGER 4me: the client-facing Arabic that code reads lives in
// org/client-arabic/. A group shows its Arabic only once it is listed
// as gated; until then the client reads the English in its place.
import { describe, expect, it, vi } from "vitest";
import ar from "../../../org/client-arabic/ar.json";
import en from "../../../org/client-arabic/en.json";
import {
  marketingClientArabicGroups, marketingClientArabicLines,
  marketingClientBoth, marketingClientLine,
} from "../src/marketing-client-arabic";

const LETTERS = /[\u0600-\u06FF]/;
const slots = (s: string) => (s.match(/\{\w+\}/g) ?? []).sort();

describe("the client Arabic store", () => {
  it("has the same groups and keys in both languages", () => {
    expect(Object.keys(ar).sort()).toEqual(Object.keys(en).sort());
    for (const g of marketingClientArabicGroups()) {
      expect(Object.keys(ar[g as keyof typeof ar]).sort(), g).toEqual(
        Object.keys(en[g as keyof typeof en]).sort());
    }
  });
  it("holds Arabic in ar and none in en, with the same slots", () => {
    for (const g of marketingClientArabicGroups()) {
      for (const l of marketingClientArabicLines(g)) {
        expect(LETTERS.test(l.ar), l.id).toBe(true);
        expect(LETTERS.test(l.en), l.id).toBe(false);
        expect(slots(l.ar), l.id).toEqual(slots(l.en));
      }
    }
  });
  it("shows the English in the Arabic place while no record passes",
    () => {
      const l = marketingClientLine("rounds.round", { n: 1, total: 2 });
      expect(l).toEqual({ en: "Round 1 of 2", ar: "Round 1 of 2" });
      expect(marketingClientBoth(l)).toBe("Round 1 of 2");
    });
  it("refuses a key it does not hold", () => {
    expect(() => marketingClientLine("rounds.nope")).toThrow(/no client/);
  });
});

describe("a group with a passing record", () => {
  it("shows its Arabic, with the slots filled", async () => {
    vi.resetModules();
    vi.doMock("../../../org/client-arabic/gated.json", () => ({
      default: { gated: ["rounds"] } }));
    const m = await import("../src/marketing-client-arabic");
    const l = m.marketingClientLine("rounds.round", { n: 1, total: 2 });
    expect(l.en).toBe("Round 1 of 2");
    expect(l.ar).toMatch(LETTERS);
    expect(l.ar).toContain("1");
    expect(m.marketingClientBoth(l)).toContain(l.en);
    expect(m.marketingClientBoth(l)).toContain(l.ar);
    // another group stays in English
    expect(m.marketingClientLine("zip.line").ar)
      .toBe(m.marketingClientLine("zip.line").en);
    vi.doUnmock("../../../org/client-arabic/gated.json");
  });
});
