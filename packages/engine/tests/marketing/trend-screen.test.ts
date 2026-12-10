import { describe, expect, it } from "vitest";
import { trendCheckFigures, trendFigures, trendRate, trendScreen }
  from "../../src/marketing";

const gates = (text: string, lang?: string) => trendScreen(
  [{ source: "caption", text, ...(lang ? { lang } : {}) }]).gates;

describe("red gates in English", () => {
  it.each([
    ["a prayer challenge", "religion"],
    ["roast the royal family", "royals"],
    ["vote in the election", "politics"],
    ["rest in peace R.I.P", "tragedy"],
    ["Gaza fundraiser dance", "tragedy"],
    ["brand X product recall", "brand-crisis"],
    ["#boycott this chain", "brand-crisis"],
  ])("%s -> %s", (text, gate) => {
    expect(gates(text, "en")).toContain(gate);
  });
  it("passes a plain coffee caption, with a note that it is no "
    + "clearance", () => {
    const r = trendScreen([{ source: "caption", text: "v60 pour over "
      + "reel, 3 steps", lang: "en" }]);
    expect(r.stop).toBe(false);
    expect(r.say).toMatch(/within the word lists we hold/);
  });
  it("matches whole words only", () => {
    expect(gates("godfather pizza")).toEqual([]);
    expect(gates("warm bread")).toEqual([]);
  });
});

describe("red gates in Arabic", () => {
  it.each([
    ["تحدي الصلاة", "religion"],
    ["والقرآن الكريم", "religion"],
    ["سمو ولي العهد", "royals"],
    ["نتائج الانتخابات", "politics"],
    ["تعازينا في الوفاة", "tragedy"],
    ["حملة مقاطعة المنتج", "brand-crisis"],
  ])("%s -> %s", (text, gate) => {
    expect(gates(text, "ar")).toContain(gate);
  });
  it("sees through the article, prefixes and diacritics", () => {
    expect(gates("الحَرب")).toContain("tragedy");
    expect(gates("بالانتخابات")).toContain("politics");
    expect(gates("إسلام")).toContain("religion");
  });
  it("passes a plain Arabic caption", () => {
    expect(trendScreen([{ source: "caption", text: "قهوة مختصة ولاتيه",
      lang: "ar" }]).stop).toBe(false);
  });
});

describe("not known is a stop, never a no", () => {
  it("stops on a language or script it does not read", () => {
    const r = trendScreen([{ source: "lyrics", text: "gaana", lang: "hi" },
      { source: "caption", text: "यह गाना" }]);
    expect(r.stop).toBe(true);
    expect(r.notKnown).toHaveLength(2);
    expect(r.say).toMatch(/not known \(a stop, never a no\)/);
  });
  it("stops on Arabic in Latin letters", () => {
    expect(trendScreen([{ source: "caption", text: "7abibi ya 3ayni" }])
      .notKnown).toHaveLength(1);
  });
  it("reports each hit with its source and term", () => {
    const r = trendScreen([{ source: "sound", text: "Allah is great" },
      { source: "news", text: "Fraud scandal at chain" }]);
    expect(r.hits).toEqual(expect.arrayContaining([
      { gate: "religion", term: "allah", source: "sound" },
      { gate: "brand-crisis", term: "scandal", source: "news" }]));
  });
});

describe("the document check", () => {
  const rate = trendRate({ now: "2026-12-10T00:00:00Z", posts:
    [1, 2, 3, 4, 5, 6, 8, 9].map((n, i) => ({ at: new Date(Date.parse(
      "2026-12-10T00:00:00Z") - n * 86_400_000 + 1000).toISOString(),
    creator: `c${i % 4}` })) });
  if (!rate.ok) throw new Error("rate");
  const computed = trendFigures(rate);
  it("passes when every written figure matches", () => {
    expect(trendCheckFigures(computed, { ...computed }).ok).toBe(true);
  });
  it("names each figure that differs, is missing or is made up", () => {
    const w: Record<string, any> = { ...computed, ratio: 9.9 };
    delete w.windowDays; w.invented = 4;
    const r = trendCheckFigures(computed, w);
    expect(r.ok).toBe(false);
    expect(r.differs.map((d) => [d.figure, d.why])).toEqual(
      expect.arrayContaining([["ratio", "differs"],
        ["windowDays", "not written"], ["invented", "not computed"]]));
    expect(r.say).toMatch(/ratio \(differs\)/);
  });
  it("allows a rounding slip under half a hundredth", () => {
    expect(trendCheckFigures({ ratio: 2.4 }, { ratio: 2.402 }).ok)
      .toBe(true);
    expect(trendCheckFigures({ ratio: 2.4 }, { ratio: 2.5 }).ok)
      .toBe(false);
  });
});
