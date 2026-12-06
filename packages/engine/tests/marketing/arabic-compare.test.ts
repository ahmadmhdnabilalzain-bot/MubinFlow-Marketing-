import { describe, expect, it } from "vitest";
import fc from "fast-check";
import { marketingCompareTranscript } from "../../src/marketing/arabic";

const base = { passAt: 0.1, failAt: 0.4, maxDiffer: 5,
  protectedTerms: [] as string[] };
const cmp = (script: string, transcript: string, over: object = {}) =>
  marketingCompareTranscript({ ...base, script, transcript, ...over });
const result = (r: ReturnType<typeof cmp>) => (r.ok ? r.result : r.code);
const SCRIPT = "اشترِ الآن من متجر نور واحصل على خصم خاص على جميع المنتجات " +
  "الجديدة هذا الأسبوع فقط";

describe("marketingCompareTranscript", () => {
  it("passes a text compared with itself", () => {
    expect(cmp(SCRIPT, SCRIPT)).toMatchObject({ ok: true, result: "passed",
      share: 0 });
  });
  it("ignores diacritics, punctuation and digit family", () => {
    expect(result(cmp("سَعرُه ١٠٠ درهم، فقط!", "سعره 100 درهم فقط")))
      .toBe("passed");
  });
  it("lists missing, added and substituted words with positions", () => {
    const r = cmp("a b c d e f g h i j", "a b X d f g h i j k",
      { passAt: 0.9, failAt: 0.95 });
    expect(r).toMatchObject({ ok: true, evidence: {
      missing: [{ index: 4, word: "e" }],
      added: [{ index: 9, word: "k" }],
      substituted: [{ index: 2, script: "c", transcript: "x",
        transcriptIndex: 2 }] } });
  });
  const TEN = "alpha bravo charlie delta echoes foxtrot golfers hotels " +
    "indigo juliet";
  const typo = (n: number) => TEN.split(" ").map((w, i) => (i < n ? w + "s"
    : w)).join(" ");
  it("gives the share of words that differ by a letter", () => {
    const r = cmp(TEN, typo(1), { passAt: 0.2, failAt: 0.5 });
    expect(r).toMatchObject({ ok: true, share: 0.1, harmless: 1,
      result: "passed" });
  });
  it("passes at passAt, fails at failAt, is unsure between", () => {
    const o = { passAt: 0.2, failAt: 0.5, maxDiffer: 9 };
    expect(result(cmp(TEN, typo(2), o))).toBe("passed");
    expect(result(cmp(TEN, typo(3), o))).toBe("unsure");
    expect(result(cmp(TEN, typo(5), o))).toBe("failed");
    expect(result(cmp(TEN, typo(6), o))).toBe("failed");
  });
  it("needs both the share and the cap to pass", () => {
    const o = { passAt: 0.9, failAt: 0.95 };
    expect(result(cmp(TEN, typo(3), { ...o, maxDiffer: 3 }))).toBe("passed");
    expect(result(cmp(TEN, typo(3), { ...o, maxDiffer: 2 }))).toBe("unsure");
    expect(result(cmp(TEN, typo(1), { ...o, maxDiffer: 0 }))).toBe("unsure");
  });
  it("takes the thresholds from its arguments", () => {
    expect(result(cmp(TEN, typo(1), { passAt: 0.05, failAt: 0.09 })))
      .toBe("failed");
    expect(result(cmp(TEN, typo(1), { passAt: 0.1, failAt: 0.9 })))
      .toBe("passed");
  });
  it("fails any change to a protected term", () => {
    const terms = ["نور"];
    expect(result(cmp(SCRIPT, SCRIPT, { protectedTerms: terms })))
      .toBe("passed");
    expect(result(cmp(SCRIPT, SCRIPT.replace("نور", "نار"),
      { protectedTerms: terms, passAt: 0.5, failAt: 0.9 }))).toBe("failed");
    expect(result(cmp(SCRIPT, SCRIPT.replace(" نور", ""),
      { protectedTerms: terms, passAt: 0.5, failAt: 0.9 }))).toBe("failed");
  });
  it("fails a protected phrase that is split, and one invented", () => {
    const terms = ["متجر نور"];
    const split = SCRIPT.replace("متجر نور", "متجر جميل نور");
    expect(result(cmp(SCRIPT, split, { protectedTerms: terms,
      passAt: 0.5, failAt: 0.9 }))).toBe("failed");
    const plain = "اشترِ الآن من المتجر";
    const made = "اشترِ الآن من متجر نور";
    expect(result(cmp(plain, made, { protectedTerms: terms,
      passAt: 0.9, failAt: 0.99 }))).toBe("failed");
  });
  it("matches a protected term after normalisation", () => {
    expect(result(cmp("مُتجر نُور", "متجر نور",
      { protectedTerms: ["متجر نور"] }))).toBe("passed");
  });
  it("is unsure when a number is in digits on one side, words on the " +
    "other, even if the share is small", () => {
    const long = Array.from({ length: 19 }, (_, i) => `w${i}`).join(" ");
    const r = cmp(`${long} 50`, `${long} fifty`, { passAt: 0.1, failAt: 0.9 });
    expect(result(r)).toBe("unsure");
    expect(result(cmp("بسعر 50 درهم", "بسعر خمسون درهم"))).not.toBe("passed");
  });
  it("fails a number that differs in digits on both sides", () => {
    const long = Array.from({ length: 19 }, (_, i) => `w${i}`).join(" ");
    expect(result(cmp(`${long} 50`, `${long} 15`,
      { passAt: 0.1, failAt: 0.9 }))).toBe("failed");
  });
  it("refuses empty text, empty after normalisation, bad thresholds", () => {
    expect(result(cmp("", SCRIPT))).toBe("empty-script");
    expect(result(cmp("  ", SCRIPT))).toBe("empty-script");
    expect(result(cmp(SCRIPT, ""))).toBe("empty-transcript");
    expect(result(cmp(SCRIPT, "،،، !!"))).toBe("empty-transcript");
    for (const o of [{ passAt: 0.5, failAt: 0.2 }, { passAt: 0.3, failAt: 0.3 },
      { passAt: -0.1, failAt: 0.5 }, { passAt: 0.1, failAt: 1.5 },
      { passAt: Number.NaN, failAt: 0.5 }, { passAt: "x", failAt: 0.5 },
      { maxDiffer: -1 }, { maxDiffer: 1.5 }, { maxDiffer: "x" }]) {
      expect(result(cmp(SCRIPT, SCRIPT, o))).toBe("bad-thresholds");
    }
    expect(result(cmp(SCRIPT, SCRIPT, { protectedTerms: ["،،"] })))
      .toBe("bad-protected-term");
    expect(result(cmp(SCRIPT, SCRIPT, { protectedTerms: "x" })))
      .toBe("invalid-input");
  });
  it("refuses very long text instead of working for ever", () => {
    const long = Array.from({ length: 2500 }, (_, i) => `w${i}`).join(" ");
    expect(result(cmp(long, long))).toBe("too-long");
  });
  it("comparing any text with itself passes; one changed protected term " +
    "always fails", () => {
    const letters = /^[ابتثجحخدذرزسشصضطظعغفقكلمنهوي]{2,6}$/;
    const words = fc.array(fc.stringMatching(letters),
      { minLength: 3, maxLength: 12 });
    fc.assert(fc.property(words, fc.nat(), (ws, k) => {
      const text = ws.join(" ");
      expect(result(cmp(text, text))).toBe("passed");
      const i = k % ws.length;
      const term = ws[i]!;
      const changed = ws.map((w, n) => (n === i ? w + "ن" : w)).join(" ");
      const r = cmp(text, changed, { protectedTerms: [term],
        passAt: 0.99, failAt: 0.995 });
      expect(r.ok && r.result).toBe("failed");
    }), { numRuns: 300 });
  });
});
