import { describe, expect, it } from "vitest";
import {
  marketingAlignWords, marketingArabicNormalise, marketingArabicReady,
  marketingCarriesArabic, marketingCompareTranscript, marketingTermSpans,
} from "../../src/marketing/arabic";
import { marketingRegulatedFromLicence } from "../../src/marketing/regulated";
import { guard as timed } from "../../../contract/tests/support/speed";

const LETTERS = "ابتثجحخدذرزسشصضطظعغفقكلمنهوي";
const FILLER = Array.from({ length: 100 }, (_, i) => {
  const [a, b, c] = [i % 28, Math.floor(i / 28) % 28, (i * 7) % 28];
  return "قط" + LETTERS[a] + LETTERS[b] + LETTERS[c];
});
const around = (middle: string) =>
  [...FILLER.slice(0, 50), middle, ...FILLER.slice(50)].join(" ");
const RULE = { failAt: 0.5, protectedTerms: [] as string[] };
const cmp = (script: string, transcript: string, over: object = {}) =>
  marketingCompareTranscript({ ...RULE, script, transcript, ...over });
const result = (r: ReturnType<typeof cmp>) => (r.ok ? r.result : r.code);
const sameText = (a: string, b: string) =>
  expect(marketingArabicNormalise(a)).toBe(marketingArabicNormalise(b));
const diffText = (a: string, b: string) =>
  expect(marketingArabicNormalise(a)).not.toBe(marketingArabicNormalise(b));

describe("a one-letter change is never harmless", () => {
  const ordinary: [string, string][] = [
    ["يمنع", "يمنح"], ["حلال", "حلاق"], ["نقبل", "نقتل"], ["أكثر", "أكبر"],
    ["بأقل", "بأكل"], ["مسموح", "مسموم"], ["Nike", "Mike"],
  ];
  it.each(ordinary)("%s to %s is unsure", (from, to) => {
    expect(result(cmp(around(from), around(to)))).toBe("unsure");
  });
  const never: [string, string][] = [
    ["وثمانية", "وثمانين"], ["الرابع", "السابع"],
    ["جيجابايت", "ميجابايت"],
  ];
  it.each(never)("%s to %s fails", (from, to) => {
    expect(result(cmp(around(from), around(to)))).toBe("failed");
  });
  it("only a transcript word for word the script passes", () => {
    expect(result(cmp(around("خدمات"), around("خدمات")))).toBe("passed");
    expect(result(cmp(around("خدمات"), around("خدماات")))).toBe("unsure");
    expect(result(cmp(around("خدمات"), around("خدمات اخرى")))).toBe("unsure");
  });
  it("spelling the normaliser unifies still compares equal", () => {
    for (const [a, b] of [["مجاناً", "مجانا"], ["مجانًا", "مجاناً"],
      ["مضمونة", "مضمونه"], ["يبدأ", "يبدا"]]) {
      expect(result(cmp(around(a!), around(b!)))).toBe("passed");
    }
  });
  it("accepts only failAt as a threshold", () => {
    const base = { script: around("خدمات"), transcript: around("خدماات"),
      protectedTerms: [] as string[] };
    const a = marketingCompareTranscript({ ...base, failAt: 0.995 });
    expect(a.ok && a.result).toBe("unsure");
    const b = marketingCompareTranscript({ ...base, failAt: 0.001 });
    expect(b.ok && b.result).toBe("failed");
    expect(marketingCompareTranscript({ ...base, failAt: 2 })).toMatchObject(
      { ok: false, code: "bad-thresholds" });
    for (const extra of [{ passAt: 0.1 }, { maxDiffer: 5 }]) {
      expect(marketingCompareTranscript({ ...base, failAt: 0.5, ...extra }))
        .toMatchObject({ ok: false, code: "invalid-input" });
    }
  });
  it("lists the differences by position and normalised word", () => {
    const r = cmp(around("خدمات"), around("خدماات"));
    expect(r.ok && r.differences).toEqual([{ kind: "substituted",
      scriptIndex: 50, scriptWord: "خدمات", transcriptIndex: 50,
      transcriptWord: "خدماات" }]);
    const d = cmp("أ ب ج د", "أ ب د");
    expect(d.ok && d.differences).toEqual([{ kind: "missing",
      scriptIndex: 2, scriptWord: "ج", transcriptIndex: null,
      transcriptWord: null }]);
  });
});

describe("never-differ words with attached particles, and the new list", () => {
  const attached = ["وغير", "بغير", "وليس", "ولن", "لعدم", "وثمانية",
    "الرابع", "للدرهم", "بالمجان"];
  it.each(attached)("%s fails when it changes", (w) => {
    expect(result(cmp(around(w), around("كتاب")))).toBe("failed");
    expect(result(cmp(around(w), around("")))).toBe("failed");
  });
  const added = ["عدا", "لولا", "بلا", "خلا", "حاشا", "ماعدا", "باستثناء",
    "ليسا", "ليستا", "لسن", "لست", "مجانية", "مجانيا", "مجان", "بلاش",
    "ضمان", "مضمونا", "الثاني", "ثانية", "الثالثة", "الخامسة", "السادس",
    "الثامنة", "التاسع", "العاشرة", "أولا", "ثانيا", "ثالثا", "عاشرا",
    "سدس", "ثمن", "أرباع", "أخماس", "أثلاث", "ثلاثمئة", "تسعمائة",
    "مئات", "عشرات", "مليونين", "مليونان", "ملياران", "ألفا", "ألفي",
    "مئتا", "مئتي", "اثنا", "اثني", "ساعتين", "يومين", "شهرين", "سنتين",
    "أسبوعين", "ساعتان", "يومان", "يومي", "شهري", "أسبوعي", "سنوي",
    "جانفي", "فيفري", "أفريل", "جوان", "جويلية", "أوت", "غشت", "شتنبر",
    "نونبر", "دجنبر", "كيلومتر", "سنتيمتر", "ميجابايت", "جيجابايت",
    "ميجا", "جيجا", "لتر", "جنيه", "يورو", "ليرة", "روبية",
    "fee", "fees", "only", "sale", "off"];
  it("the new words fail when dropped", () => {
    for (const w of added) {
      const r = cmp(around(w), around(""));
      expect([w, result(r)]).toEqual([w, "failed"]);
    }
  });
  it("a caller's list only adds to the default", () => {
    const add = { neverDiffer: ["زهرة"] };
    expect(result(cmp(around("زهرة"), around(""), add))).toBe("failed");
    expect(result(cmp(around("لا"), around(""), add))).toBe("failed");
    expect(result(cmp(around("لا"), around(""), { neverDiffer: [] })))
      .toBe("failed");
  });
});

describe("signs and separators", () => {
  it.each([
    ["–50", "50"], ["—50", "50"], ["‑50", "50"], ["-50", "50"],
    ["A-5", "A 5"], ["5-10", "5 10"], ["5.250", "5250"], ["1.500", "1500"],
    ["1٫250", "1250"], ["12,50", "1250"], ["1,5", "15"],
  ])("%s differs from %s", (a, b) => diffText(a, b));
  it.each([
    ["1,250", "1250"], ["1،250", "1250"], ["1٬250", "1250"],
    ["1,234,567", "1234567"], ["–50", "−50"], ["-50", "−50"],
  ])("%s equals %s", (a, b) => sameText(a, b));
  it("a lost dash, hyphen, range or point fails the comparison", () => {
    for (const [a, b] of [["ربح –50", "ربح 50"], ["من 5-10", "من 5 10"],
      ["سعر 5.250", "سعر 5250"], ["رمز A-5", "رمز A 5"]]) {
      expect(result(cmp(around(a!), around(b!)))).toBe("failed");
    }
  });
  it("keeps the idempotence of the normaliser", () => {
    for (const t of ["5-10", "–50", "A-5", "1٫250", "1,250.500", "٪–5"]) {
      const n = marketingArabicNormalise(t);
      expect(marketingArabicNormalise(n)).toBe(n);
    }
  });
});

describe("anything in the Arabic blocks carries Arabic", () => {
  it("is true for digits, signs, marks and tatweel alone", () => {
    for (const t of ["٥٠٪", "۰۵۰", "﷼", "﷽", "ـ", "ً", "ٰ", "٫",
      "ࢠ", "ﭐ", "ﹰ", "ݐ", "؀"]) {
      expect([t, marketingCarriesArabic(t)]).toEqual([t, true]);
    }
    expect(marketingCarriesArabic("Hello 123 !?")).toBe(false);
  });
  it("makes the gate require the checks", () => {
    for (const texts of [{ onScreen: ["٥٠٪"] }, { speechScript: "٠٥٠١٢٣" },
      { caption: "﷼" }, { caption: "ـ" }]) {
      const r = marketingArabicReady({ texts });
      expect(r).toMatchObject({ ok: true, ready: false });
    }
  });
});

describe("guards", () => {
  it("a revoked Proxy and a throwing array never throw", () => {
    const { proxy, revoke } = Proxy.revocable([], {});
    revoke();
    const bad = new Proxy(["a"], { get() { throw new Error("boom"); } });
    for (const x of [proxy, bad]) {
      expect(() => marketingTermSpans(x as never, ["a"])).not.toThrow();
      expect(() => marketingTermSpans(["a"], x as never)).not.toThrow();
      expect(() => marketingAlignWords(x as never, ["a"])).not.toThrow();
      expect(() => marketingAlignWords(["a"], x as never)).not.toThrow();
    }
  });
});

describe("time", () => {
  // each job is timed against the same job on a quarter of the input, in
  // this run, so a busy machine slows both alike; the ratio must stay
  // near the one measured idle, and a path twice as slow on the big
  // input must go over the limit
  const guard = (small: () => unknown, big: () => unknown, base: number) => {
    const m = timed(small, big, base);
    expect(m.ratio).toBeLessThan(m.limit);
    expect(m.planted).toBeGreaterThan(m.limit);
  };
  it("normalises 300,000 characters of thousands in one pass", () => {
    const text = (n: number) => "1,000 ".repeat(n);
    guard(() => marketingArabicNormalise(text(12_500)),
      () => marketingArabicNormalise(text(50_000)), 4.4);
    const mixed = (n: number) => "٪–5 A-5 ،٫ ".repeat(n);
    guard(() => marketingArabicNormalise(mixed(7_500)),
      () => marketingArabicNormalise(mixed(30_000)), 4.2);
  });
  it("compares the largest text it allows", () => {
    const run = (n: number) => {
      const words = Array.from({ length: n }, (_, i) =>
        "كلمة" + LETTERS[i % 28] + LETTERS[Math.floor(i / 28) % 28])
        .join(" ");
      const terms = Array.from({ length: n / 4 }, (_, i) => `مصطلح${i}`
        .replace(/\d/g, (d) => LETTERS[Number(d)]!));
      const never = Array.from({ length: n }, (_, i) => `ممنوع${i}`
        .replace(/\d/g, (d) => LETTERS[Number(d)]!));
      return () => cmp(words, words, { protectedTerms: terms,
        neverDiffer: never });
    };
    guard(run(500), run(2000), 9.7);
    // Both texts are over the largest word count (2000) but under the
    // largest size in characters (200 000), so the refusal is reached
    // after the words are split: work that grows with the text, which a
    // timing can show. Past the size in characters the schema refuses
    // without reading the text, a constant that no ratio can guard.
    const refuse = (n: number) => {
      const big = "1,000 ".repeat(n);
      expect(result(cmp(big, big))).toBe("too-long");
      return () => cmp(big, big);
    };
    guard(refuse(2_500), refuse(30_000), 12);
    const huge = "1,000 ".repeat(40_000);
    expect(cmp(huge, huge)).toMatchObject({ ok: false,
      code: "invalid-input" });
  });
  it("answers on the largest gate and licence input", () => {
    const gate = (n: number) => {
      const huge = "مرحبا ".repeat(n);
      return () => marketingArabicReady({ texts: {
        caption: huge, speechScript: huge, onScreen: [huge] } });
    };
    guard(gate(8_250), gate(33_000), 1);
    const licence = (n: number) => {
      const table = { version: 1, sectors: Array.from({ length: 200 },
        (_, i) => ({ id: `s${i}`, advertising: "regulated",
          termsEn: [`term${i} alpha`], termsAr: [`مصطلح ${LETTERS[i % 28]}`
            + LETTERS[Math.floor(i / 28)]] })),
      ordinaryTerms: { en: ["cafe"], ar: ["مقهى"] } };
      const acts = Array.from({ length: n }, () => "مرحبا ".repeat(330));
      return () => marketingRegulatedFromLicence({ activities: acts, table });
    };
    guard(licence(50), licence(200), 3.6);
  });
});
