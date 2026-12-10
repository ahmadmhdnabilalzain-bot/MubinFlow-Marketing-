// Written Arabic copy: stand-in ad and post lines, each fault named
// with its place. The stand-ins are invented; no client text.
import { describe, expect, it } from "vitest";
import {
  MARKETING_ARABIC_NEVER_DIFFER, marketingArabicNormalise,
} from "../../src/marketing/arabic";
import {
  MARKETING_COPY_CLAIM_WORDS, marketingCheckArabicCopy,
} from "../../src/marketing/arabic-copy";

const check = (text: string, extra: object = {}) => {
  const r = marketingCheckArabicCopy({ text, ...extra });
  if (!r.ok) throw new Error(r.message);
  return r.result;
};
const rule = (text: string, name: string, extra: object = {}) =>
  check(text, extra).faults.filter((f) => f.rule === name);

describe("numerals", () => {
  it("flags Western digits when the brief asks for Arabic-Indic", () => {
    const t = "خصم 50 بالمئة حتى ٣٠ يونيو";
    const f = rule(t, "numerals", { numerals: "arabic-indic" });
    expect(f).toHaveLength(1);
    expect(f[0]).toMatchObject({ start: 4, end: 6, excerpt: "50",
      fix: "٥٠" });
  });
  it("flags Arabic-Indic digits when the brief asks for Western", () => {
    const f = rule("وفر ٢٠ درهم", "numerals", { numerals: "western" });
    expect(f[0]).toMatchObject({ excerpt: "٢٠", fix: "20" });
  });
  it("holds the first number as the norm when the brief is silent", () => {
    const t = "من ١٠ إلى 20 ثم ٣٠";
    const f = rule(t, "numerals");
    expect(f.map((x) => x.excerpt)).toEqual(["20"]);
    expect(f[0]!.fix).toBe("٢٠");
  });
  it("flags a number that mixes two digit sets", () => {
    const f = rule("رقم 1٢٣ هنا", "numerals", { numerals: "western" });
    expect(f[0]).toMatchObject({ excerpt: "1٢٣", fix: "123" });
    expect(f[0]!.message).toContain("mixes two kinds of digit");
  });
  it("flags Persian digits, never right for Arabic copy", () => {
    const f = rule("سعر ۱۲۰ درهم", "numerals", { numerals: "arabic-indic" });
    expect(f[0]).toMatchObject({ excerpt: "۱۲۰", fix: "١٢٠" });
  });
  it("leaves names with digits and links alone", () => {
    const t = "منتج B2B و iPhone15 وموقع https://a.ae/2025 و #عرض2025";
    expect(rule(t, "numerals", { numerals: "arabic-indic" })).toEqual([]);
  });
  it("keeps 1,500.50 as one number", () => {
    const f = rule("بسعر 1,500.50 فقط", "numerals", { numerals: "western" });
    expect(f).toEqual([]);
    const g = rule("بسعر 1,500.50", "numerals", { numerals: "arabic-indic" });
    expect(g[0]!.excerpt).toBe("1,500.50");
  });
});

describe("direction", () => {
  it("flags a piece that starts with a Latin word", () => {
    const t = "iPhone 15 متوفر الآن في دبي.";
    const f = rule(t, "direction-start");
    expect(f[0]).toMatchObject({ start: 0, end: 9, excerpt: "iPhone 15" });
    expect(f[0]!.fix!.startsWith("‏")).toBe(true);
  });
  it("passes the same piece with a mark first, or Arabic first", () => {
    expect(rule("‏iPhone 15 متوفر الآن.", "direction-start"))
      .toEqual([]);
    expect(rule("متوفر الآن iPhone 15 في دبي.", "direction-start"))
      .toEqual([]);
  });
  it("does not apply to English copy", () => {
    expect(check("Shop the iPhone 15 today.").faults).toEqual([]);
  });
  it("flags an embedding control and an unpaired isolate", () => {
    const t = "عرض ‫خاص‬ اليوم";
    const f = rule(t, "direction-control");
    expect(f.map((x) => x.start)).toEqual([4, 8]);
    const u = rule("عرض ⁧خاص اليوم", "direction-isolate");
    expect(u[0]).toMatchObject({ start: 4 });
  });
});

describe("punctuation", () => {
  it("flags a Latin comma, semicolon and question mark", () => {
    const t = "هل تريد خصما? نعم, اليوم; غدا";
    const f = rule(t, "punctuation");
    expect(f.map((x) => [x.excerpt, x.fix, x.start])).toEqual([
      ["?", "؟", t.indexOf("?")], [",", "،", t.indexOf(",")],
      [";", "؛", t.indexOf(";")]]);
  });
  it("leaves 1,500 and 10:30 and an English sentence alone", () => {
    expect(rule("بسعر 1,500 درهم الساعة 10:30", "punctuation")).toEqual([]);
    expect(check("Yes, we deliver; call us?").faults).toEqual([]);
  });
  it("flags an Arabic mark between English words", () => {
    const t = "عرض Apple، Samsung وغيرها";
    expect(rule(t, "punctuation")).toEqual([]);
    const f = rule("Buy now، save more! مرحبا", "punctuation");
    expect(f[0]).toMatchObject({ excerpt: "،", fix: "," });
  });
  it("flags a space before an Arabic mark", () => {
    const t = "هل تريد خصما ؟ نعم";
    const f = rule(t, "punctuation-space");
    expect(f[0]).toMatchObject({ start: t.indexOf(" ؟"), fix: "؟" });
  });
});

describe("the term list", () => {
  const terms = ["مدينة الإمارات", "برج الأمل"];
  it("flags a term written without its hamza", () => {
    const t = "زوروا مدينة الامارات اليوم";
    const f = rule(t, "term-spelling", { terms });
    expect(f[0]).toMatchObject({ excerpt: "مدينة الامارات",
      fix: "مدينة الإمارات", start: 6 });
  });
  it("flags ta marbuta for ha in a name", () => {
    const f = rule("نحن في برج الامل", "term-spelling", { terms });
    expect(f[0]!.excerpt).toBe("برج الامل");
  });
  it("passes the term as listed, with or without a particle", () => {
    expect(rule("في برج الأمل وبرج الأمل", "term-spelling", { terms }))
      .toEqual([]);
    expect(rule("ذهبنا إلى مدينة الإمارات", "term-spelling", { terms }))
      .toEqual([]);
  });
  it("does not fault a term that is absent", () => {
    expect(rule("نص عادي", "term-spelling", { terms })).toEqual([]);
  });
  it("marks absolute claims as advice, not a fault", () => {
    const t = "توصيل مجانا وضمان لسنة";
    const r = check(t);
    expect(r.clean).toBe(true);
    expect(r.faults.map((f) => f.excerpt)).toEqual(["مجانا", "وضمان"]);
    expect(r.faults.every((f) => f.level === "advice")).toBe(true);
  });
  it("only names claim words the held list holds", () => {
    const held = new Set(MARKETING_ARABIC_NEVER_DIFFER.map(
      marketingArabicNormalise));
    for (const w of MARKETING_COPY_CLAIM_WORDS) {
      expect(held.has(marketingArabicNormalise(w))).toBe(true);
    }
  });
});

describe("a whole stand-in post", () => {
  const post = "iPhone 15 متوفر الآن, بسعر 3,500 درهم فقط. "
    + "خصم 50 بالمئة حتى ٣٠ يونيو! زوروا مدينة الامارات؟ توصيل مجانا";
  it("names each fault with its place", () => {
    const r = check(post, { numerals: "arabic-indic",
      terms: ["مدينة الإمارات"] });
    expect(r.clean).toBe(false);
    const got = r.faults.map((f) => [f.rule, f.excerpt]);
    expect(got).toEqual(expect.arrayContaining([
      ["direction-start", "iPhone 15"], ["punctuation", ","],
      ["numerals", "3,500"], ["numerals", "50"],
      ["term-spelling", "مدينة الامارات"], ["claim", "مجانا"]]));
    const starts = r.faults.map((f) => f.start);
    expect(starts).toEqual([...starts].sort((a, b) => a - b));
    for (const f of r.faults) {
      expect(post.slice(f.start, f.end)).toBe(f.excerpt);
    }
  });
  it("passes a clean piece", () => {
    const ok = "‏iPhone 15 متوفر الآن، بسعر ٣٥٠٠ درهم فقط.";
    expect(check(ok, { numerals: "arabic-indic" })).toMatchObject(
      { clean: true, faults: [] });
  });
});

describe("refusals", () => {
  it("refuses input that is not a text with known fields", () => {
    for (const bad of [{}, { text: 5 }, { text: "a", extra: 1 },
      { text: "a", numerals: "roman" }, "text", null]) {
      expect(marketingCheckArabicCopy(bad)).toMatchObject(
        { ok: false, code: "invalid-input" });
    }
  });
  it("returns English copy clean without reading it as Arabic", () => {
    expect(check("Free delivery, 50% off!")).toEqual(
      { carriesArabic: false, clean: true, faults: [] });
  });
});
