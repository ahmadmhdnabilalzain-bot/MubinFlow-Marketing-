import { describe, expect, it } from "vitest";
import { guard as timed } from "../../../contract/tests/support/speed";
import {
  MARKETING_ARABIC_NEVER_DIFFER, marketingArabicNormalise,
  marketingCompareTranscript,
} from "../../src/marketing/arabic";

const LETTERS = "ابتثجحخدذرزسشصضطظعغفقكلمنهوي";
/** 100 distinct five-letter filler words, none a never-differ word. */
const FILLER = Array.from({ length: 100 }, (_, i) => {
  const [a, b, c] = [i % 28, Math.floor(i / 28) % 28, (i * 7) % 28];
  return "قط" + LETTERS[a] + LETTERS[b] + LETTERS[c];
});
const around = (middle: string, tail = "") =>
  [...FILLER.slice(0, 50), middle, ...FILLER.slice(50), tail].join(" ");
const RULE = { failAt: 0.5, protectedTerms: [] };
const cmp = (script: string, transcript: string, over: object = {}) =>
  marketingCompareTranscript({ ...RULE, script, transcript, ...over });
const result = (r: ReturnType<typeof cmp>) => (r.ok ? r.result : r.code);

describe("a changed word in a long script never passes", () => {
  const reversed: [string, string][] = [
    ["لن اقبل", "ان اقبل"], ["غير محدود", "محدود"],
    ["ليس مجانا", "مجانا"], ["الاثنين", "الاحد"], ["مئة", "ألف"],
    ["لا تدفع", "تدفع"],
  ];
  it.each(reversed)("%s to %s fails", (from, to) => {
    expect(result(cmp(around(from), around(to)))).toBe("failed");
  });
  it("a changed ordinary word is unsure, not passed", () => {
    expect(result(cmp(around("متوفر"), around("منتهي")))).toBe("unsure");
  });
  it("a dropped disclaimer is not passed", () => {
    const tail = "تطبق شروط واحكام اخرى هنا";
    expect(result(cmp(around("خدمات", tail), around("خدمات")))).toBe("unsure");
    const negated = "لا تطبق اي شروط هنا";
    expect(result(cmp(around("خدمات", negated), around("خدمات"))))
      .toBe("failed");
  });
  it("an added word is unsure, and a never-differ word added fails", () => {
    expect(result(cmp(around("خدمات"), around("خدمات جديدة")))).toBe("unsure");
    expect(result(cmp(around("خدمات"), around("خدمات لا")))).toBe("failed");
  });
  it("a one-letter slip in a long word no longer passes", () => {
    expect(result(cmp(around("خدمات"), around("خدمات")))).toBe("passed");
    expect(result(cmp(around("خدمات"), around("خدماات")))).toBe("unsure");
    expect(result(cmp(around("خدمات"), around("خدمان")))).toBe("unsure");
    expect(result(cmp(around("بيت"), around("بنت")))).toBe("unsure");
    expect(result(cmp(around("قريب"), around("غريب")))).toBe("unsure");
  });
  it("takes more never-differ words from its argument", () => {
    expect(result(cmp(around("خدمات"), around("خدماات"),
      { neverDiffer: ["خدمات"] }))).toBe("failed");
    expect(result(cmp(around("لا"), around("نعم"),
      { neverDiffer: ["لا"] }))).toBe("failed");
    expect(result(cmp(around("لا"), around("نعم"), { neverDiffer: ["،،"] })))
      .toBe("bad-never-differ");
  });
  it("every word of the default list fails when it is dropped", () => {
    for (const entry of MARKETING_ARABIC_NEVER_DIFFER) {
      const word = marketingArabicNormalise(entry).split(" ")[0]!;
      const r = cmp(around(word), around(""));
      expect([entry, result(r)]).toEqual([entry, "failed"]);
    }
  });
});

describe("numbers keep their separators and signs", () => {
  const same: [string, string][] = [
    ["1,250", "1250"], ["1٬250", "1250"],
    ["1,234,567", "1234567"], ["50%", "50٪"], ["50 %", "50٪"],
    ["-5", "−5"], ["١,٢٥٠", "1250"],
  ];
  it.each(same)("%s equals %s", (a, b) => {
    expect(marketingArabicNormalise(a)).toBe(marketingArabicNormalise(b));
  });
  const apart: [string, string][] = [
    ["12,50", "1250"], ["1,5", "15"], ["12.50", "1250"], ["1,2345", "12345"],
    ["خصم 50٪", "خصم 50"], ["-5", "5"], ["$5", "5"], ["50%", "50"],
    ["0.125", "125"], ["1,5", "1.5"], ["5 AED", "5"], ["€5", "$5"],
  ];
  it.each(apart)("%s differs from %s", (a, b) => {
    expect(marketingArabicNormalise(a)).not.toBe(marketingArabicNormalise(b));
  });
  it("a lost percent sign, minus or currency sign fails", () => {
    expect(result(cmp(around("خصم 50٪"), around("خصم 50")))).toBe("failed");
    expect(result(cmp(around("ربح -5"), around("ربح 5")))).toBe("failed");
    expect(result(cmp(around("12,50"), around("1250")))).toBe("failed");
    expect(result(cmp(around("$5"), around("5")))).toBe("failed");
  });
});

describe("protected terms", () => {
  const terms = { protectedTerms: ["نوفا"] };
  const run = (script: string, transcript: string) =>
    cmp(script, transcript, { ...terms, failAt: 0.99 });
  it.each([
    ["اشتر نوفا الان", "اشتر نوفا بلس الان"],
    ["اشتر نوفا الان", "اشتر سوبر نوفا الان"],
    ["اشتر منتج نوفا الان", "اشتر نوفا الان"],
    ["اشتر نوفا اليوم الان", "اشتر نوفا الان"],
  ])("a word added or removed beside it fails: %s", (a, b) => {
    expect(result(run(a, b))).toBe("failed");
  });
  it("an attached particle only is unsure with its own reason", () => {
    for (const t of ["بنوفا", "ونوفا", "لنوفا", "النوفا", "وبنوفا"]) {
      const r = run("اشتر نوفا الان", `اشتر ${t} الان`);
      expect(result(r)).toBe("unsure");
      expect(r.ok && r.reasons.join(" ")).toMatch(/attached particle/);
    }
    expect(result(run("اشتر بنوفا الان", "اشتر نوفا الان"))).toBe("unsure");
  });
  it("any other change to it still fails", () => {
    expect(result(run("اشتر نوفا الان", "اشتر نوفي الان"))).toBe("failed");
    expect(result(run("اشتر نوفا الان", "اشتر نفا الان"))).toBe("failed");
  });
  it("is checked in good time with many long terms", () => {
    const pick = (i: number) => (i * 7919) % 13 < 7 ? "كلمةواحد" : "كلمةاثنان";
    // n words and n / 4 terms of ten words each, the same text on both sides
    const job = (n: number) => {
      const words = Array.from({ length: n }, (_, i) => pick(i));
      const text = words.join(" ");
      const protectedTerms = Array.from({ length: n / 4 }, (_, k) =>
        words.slice(k, k + 10).join(" "));
      return () => cmp(text, text, { protectedTerms, failAt: 0.5 });
    };
    const r = job(2000)();
    expect(r.ok && r.result).toBe("passed");
    // timed against a quarter of the input in this run; a path twice as
    // slow on the big input must go over the limit
    const m = timed(job(500), job(2000), 6.1);
    expect(m.ratio).toBeLessThan(m.limit);
    expect(m.planted).toBeGreaterThan(m.limit);
  });
});
