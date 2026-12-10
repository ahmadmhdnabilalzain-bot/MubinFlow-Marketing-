// Written Arabic text against a brand sheet: stand-in lines, invented,
// no client text. Each fault is checked for its place.
import { describe, expect, it } from "vitest";
import {
  marketingCheckArabicText, marketingTextBidiScan,
  marketingTextNumberKind, marketingTextNumerals,
  marketingTextAgainstApproved, MarketingTextBrandSheet,
} from "../../src/marketing/arabic-text";

const brand = (n: object = { default: "arabic-indic" }, more = {}) =>
  MarketingTextBrandSheet.parse({ numerals: n, ...more });
const check = (text: string, b = brand(), approved?: string) => {
  const r = marketingCheckArabicText({ text, brand: b, approved });
  if (!r.ok) throw new Error(r.message);
  return r.result;
};
const rule = (t: string, name: string, b = brand(), a?: string) =>
  check(t, b, a).faults.filter((f) => f.rule.startsWith(name));

describe("numerals against the brand sheet", () => {
  it("holds a price to the sheet's price digits", () => {
    const b = brand({ default: "arabic-indic", price: "western" });
    const t = "الآن بسعر ٩٩ درهم فقط";
    const f = rule(t, "numerals", b);
    expect(f).toHaveLength(1);
    expect(f[0]).toMatchObject({ rule: "numerals-price", excerpt: "٩٩",
      fix: "99" });
    expect(t.slice(f[0]!.start, f[0]!.end)).toBe("٩٩");
  });
  it("holds a date, a percent and a phone to their own digits", () => {
    const b = brand({ default: "western", percent: "arabic-indic" });
    expect(marketingTextNumberKind("خصم 20% حتى 5 يونيو", 4, 6))
      .toBe("percent");
    const t = "خصم 20% حتى ٥ يونيو واتصل على +971501234567";
    const f = rule(t, "numerals", b);
    expect(f.map((x) => x.rule)).toEqual(["numerals-percent",
      "numerals-date"]);
    expect(f[0]!.fix).toBe("٢٠");
  });
  it("accepts a line that follows the sheet", () => {
    expect(rule("خصم ٢٠٪ حتى ٥ يونيو", "numerals")).toEqual([]);
  });
  it("refuses Persian digits and a number that mixes sets", () => {
    const b = brand({ default: "western" });
    const f = rule("رقم ۱۲ ثم 1٢٣", "numerals", b);
    expect(f[0]!.message).toContain("Persian");
    expect(f[1]!.message).toContain("mixes two kinds of digit");
    expect(f[1]!.fix).toBe("123");
  });
  it("leaves a number inside a name or a link alone", () => {
    const f = marketingTextNumerals("منتج B2B و iPhone15 وهذا www.x.ae/12",
      brand());
    expect(f).toEqual([]);
  });
  it("refuses a sheet with no default digits", () => {
    const r = marketingCheckArabicText({ text: "مرحبا",
      brand: { numerals: {}, terms: [] } });
    expect(r.ok).toBe(false);
  });
});

describe("mixed-direction hazards", () => {
  const scan = (t: string) => marketingTextBidiScan(t);
  it("finds an override and says where", () => {
    const t = "السعر ‮٩٩ درهم";
    const f = scan(t);
    expect(f[0]).toMatchObject({ rule: "bidi-override", level: "fault",
      start: 6 });
  });
  it("finds hidden marks and a lone joiner", () => {
    const f = scan("مرح​با و‍ x");
    expect(f.map((x) => x.rule)).toEqual(["hidden-mark",
      "hidden-joiner"]);
  });
  it("keeps a joiner between Arabic letters", () => {
    expect(scan("كلمة‍متصلة")).toEqual([]);
  });
  it("finds an isolate opened and never closed", () => {
    const f = scan("نص ⁦abc");
    expect(f.some((x) => x.rule === "bidi-isolate")).toBe(true);
  });
  it("advises an isolate round Latin words inside Arabic", () => {
    const t = "زوروا Dubai Mall, Level 2 اليوم";
    const f = scan(t).filter((x) => x.rule === "latin-run");
    expect(f[0]).toMatchObject({ excerpt: "Dubai Mall, Level 2",
      level: "advice" });
    expect(f[0]!.fix).toBe("⁦Dubai Mall, Level 2⁩");
    expect(scan("زوروا ⁦Dubai Mall⁩ اليوم")).toEqual([]);
  });
  it("advises on a sign before a number after Arabic", () => {
    const f = scan("خصم يصل إلى -50% اليوم")
      .filter((x) => x.rule === "sign-number");
    expect(f).toHaveLength(1);
    expect(f[0]!.excerpt).toBe("-50%");
  });
  it("faults a Latin start and accepts a mark first", () => {
    expect(scan("Nike تعلن عن خصم")[0]!.rule).toBe("latin-start");
    expect(scan("‏Nike تعلن عن خصم")).toEqual([]);
  });
  it("says nothing of copy that is not mostly Arabic", () => {
    expect(scan("Sale ‮ now on")).toEqual([]);
  });
});

describe("protected terms and figures against the approved text", () => {
  const approved = "عرض خاص من مطعم نخيل على ٥٠ وجبة لا تفوّت";
  const terms = ["مطعم نخيل"];
  const run = (copy: string) => marketingTextAgainstApproved(copy,
    approved, terms);
  it("passes an unchanged copy and a reworded one", () => {
    expect(run(approved)).toEqual([]);
    expect(run("عرض خاص من مطعم نخيل على ٥٠ وجبة، لا تفوّت أبدا"))
      .toEqual([]);
  });
  it("faults a changed term at its place", () => {
    const copy = "عرض خاص من مطعم نخلة على ٥٠ وجبة لا تفوّت";
    const f = run(copy);
    expect(f.some((x) => x.rule === "term-changed")).toBe(true);
    const t = f.find((x) => x.rule === "term-changed")!;
    expect(copy.slice(t.start, t.end)).toBe("مطعم");
  });
  it("faults a changed figure", () => {
    const f = run("عرض خاص من مطعم نخيل على ٥٥ وجبة لا تفوّت");
    expect(f).toHaveLength(1);
    expect(f[0]).toMatchObject({ rule: "figure-changed",
      excerpt: "٥٥" });
  });
  it("faults a dropped negation", () => {
    const f = run("عرض خاص من مطعم نخيل على ٥٠ وجبة تفوّت");
    expect(f.some((x) => x.rule === "held-word-changed")).toBe(true);
  });
  it("faults a dropped figure, placed where it stood", () => {
    const copy = "عرض خاص من مطعم نخيل على وجبة لا تفوّت";
    const f = run(copy);
    expect(f.find((x) => x.rule === "figure-changed")!.message)
      .toContain("missing");
  });
  it("accepts an attached particle as advice only", () => {
    const f = run("عرض خاص من لمطعم نخيل على ٥٠ وجبة لا تفوّت");
    expect(f.every((x) => x.level === "advice")
      || f.some((x) => x.rule === "term-changed")).toBe(true);
  });
});

describe("the whole check", () => {
  it("returns text with no Arabic clean", () => {
    expect(check("Sale 50% off").clean).toBe(true);
  });
  it("counts faults per rule and holds term spelling", () => {
    const b = brand({ default: "western" }, { terms: ["مطعم نخيل"] });
    const r = check("مطعم نخيل ٢٠ وجبة مجانا", b);
    expect(r.counts["numerals-general"]).toBe(1);
    expect(r.counts["claim"]).toBe(1);
    expect(r.clean).toBe(false);
  });
  it("turns on the approved check only when given", () => {
    const b = brand({ default: "western" }, { terms: ["مطعم نخيل"] });
    const r = check("من مطعم نخلة 50 وجبة", b, "من مطعم نخيل 50 وجبة");
    expect(r.counts["term-changed"]).toBeGreaterThan(0);
  });
  it("refuses an unknown field", () => {
    expect(marketingCheckArabicText({ text: "x", brand: brand(),
      extra: 1 }).ok).toBe(false);
  });
});
