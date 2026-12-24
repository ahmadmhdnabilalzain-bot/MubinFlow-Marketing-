// The creative director's rubric (LEDGER 4oh), pinned rule by rule.
import { describe, expect, it } from "vitest";
import {
  MARKETING_CD_DEFINITIONS, MARKETING_CD_WEIGHTS,
  MarketingCdVerdict, marketingCdAspectsOf, marketingCdBuzzwords,
  marketingCdCount, marketingCdFaultsOf, marketingCdFocal,
  marketingCdGateProblems, marketingCdInvented, marketingCdMath,
  marketingCdNumbers, marketingCdPassive, marketingCdWeights,
  marketingCdWords, type MarketingCdAspect,
} from "../src";
import { ALL, piece, sc, verdict } from "./cd-kit";

describe("the aspects, their weights and deductions (4oh 1)", () => {
  it("six aspects, weights 25/20/20/15/10/10 of 100, each defined", () => {
    expect(ALL).toEqual(["hook", "arc", "brand", "copy", "proof",
      "restraint"]);
    expect(ALL.map((a) => MARKETING_CD_WEIGHTS[a]))
      .toEqual([25, 20, 20, 15, 10, 10]);
    for (const a of ALL) expect(MARKETING_CD_DEFINITIONS[a].length)
      .toBeGreaterThan(40);
    expect(MARKETING_CD_DEFINITIONS.proof).toMatch(/brief/);
  });
  it("the deductions are -15, -10, -10, -5", () => {
    const m = (c: object, t = false) => marketingCdMath("post", true,
      sc(10), { headlineWords: 3, buzzwords: [], passive: [], focal: 1,
        invented: [], ...c }, t).deductions;
    expect(m({}, true).map((d) => d.points)).toEqual([15]);
    expect(m({ buzzwords: ["seamless"] }).map((d) => d.points))
      .toEqual([10]);
    expect(m({ focal: 2 }).map((d) => d.points)).toEqual([10]);
    expect(m({ focal: 1 })).toEqual([]);
    expect(m({ passive: ["Submit"] }).map((d) => d.points)).toEqual([5]);
    expect(marketingCdMath("post", true, sc(10), { headlineWords: 3,
      buzzwords: ["innovative"], passive: ["Submit"], focal: 5,
      invented: [] }, true).total).toBe(60);
  });
});

describe("which kinds carry which aspects (4oh 2)", () => {
  it("pages, ads and posts carry all six", () => {
    for (const k of ["page", "card-page", "ad", "post", "story"]) {
      expect(marketingCdAspectsOf(k), k).toEqual(ALL);
    }
  });
  it("an app screen has no arc and no proof; weights are rescaled", () => {
    expect(marketingCdAspectsOf("app-screen")).toEqual(["hook", "brand",
      "copy", "restraint"]);
    const w = marketingCdWeights("app-screen", true);
    expect(Object.values(w).reduce((t, x) => t + (x ?? 0), 0))
      .toBeCloseTo(100, 1);
    expect(w.hook).toBeCloseTo(35.71, 2);
  });
  it("a background effect carries none of the copy aspects", () => {
    const a = marketingCdAspectsOf("effect") as readonly string[];
    for (const copy of ["hook", "arc", "copy", "proof"]) {
      expect(a).not.toContain(copy);
    }
    expect(marketingCdWeights("effect", false)).toEqual({ brand: 66.67,
      restraint: 33.33 });
  });
  it("a kind with no rubric carries nothing", () => {
    expect(marketingCdAspectsOf("logo")).toEqual([]);
  });
  it("not applicable is never zero: a missing score is refused", () => {
    const s = { ...sc(9), arc: null } as Record<string,
      number | null>;
    expect(() => marketingCdMath("post", true, s, marketingCdCount(
      marketingCdFaultsOf(piece({ results: ["r"] }) as never, false)),
    false)).toThrow(/arc has no score/);
  });
});

describe("faults counted by code, in English and Arabic (4oh 3)", () => {
  it("buzzwords", () => {
    expect(marketingCdBuzzwords("Innovative, seamless cutting-edge "
      + "solutions that leverage synergy and empower you"))
      .toEqual(["innovative", "seamless", "cutting edge", "leverage",
        "synergy", "empower"]);
    expect(marketingCdBuzzwords("Fresh tea, brewed slow")).toEqual([]);
    expect(marketingCdBuzzwords("حلول مبتكرة وسلسة لتمكين عملك"))
      .toEqual(["مبتكرة", "وسلسة", "لتمكين"]);
    expect(marketingCdBuzzwords("شاي طازج يُحضَّر ببطء")).toEqual([]);
  });
  it("headline words: eight or more fails the piece", () => {
    const n = (h: string) => marketingCdWords(h);
    expect(n("one two three four five six seven")).toBe(7);
    expect(n("one two three four five six seven eight")).toBe(8);
    expect(n("شاي طازج كل يوم في قلب دبي القديمة")).toBe(8);
    expect(n("Tea — fresh & slow")).toBe(3);
    const fails = (h: string) => marketingCdMath("post", true, sc(10),
      marketingCdCount(marketingCdFaultsOf(piece({ headline: h,
        results: ["r"] }) as never, false)), false);
    expect(fails("one two three four five six seven").pass).toBe(true);
    expect(fails("one two three four five six seven eight").hardFails[0])
      .toMatch(/8 words/);
  });
  it("passive calls to action", () => {
    expect(marketingCdPassive(["Learn more", "Book a table", "Submit »",
      "click here", "  Read more → "])).toEqual(["Learn more", "Submit »",
      "click here", "  Read more → "]);
    expect(marketingCdPassive(["اعرف المزيد", "احجز طاولتك", "إرسال",
      "اضغط هنا"])).toEqual(["اعرف المزيد", "إرسال", "اضغط هنا"]);
  });
  it("focal points above the fold from the capture's layout", () => {
    const img = (x: number, y: number, w: number, h: number) => ({
      box: { x, y, w, h } });
    const s = (o: object) => ({ box: { x: 0, y: 0, w: 1440, h: 900 },
      heading: "", buttons: [] as string[], images: [] as never[], ...o });
    const view = (sections: object[]) => marketingCdFocal({
      viewport: { w: 1440, h: 900 }, sections: sections as never });
    expect(view([s({ heading: "Tea", buttons: ["Book", "Menu"],
      images: [img(720, 0, 720, 900)] })]).count).toBe(1);
    const busy = view([s({ heading: "Tea", buttons: ["Book"],
      images: [img(0, 0, 700, 450), img(720, 0, 700, 450)] })]);
    expect(busy).toEqual({ count: 2, headline: 1, pictures: 2, action: 1 });
    // a small icon and a picture below the fold are not focal points
    expect(view([s({ images: [img(0, 0, 60, 60), img(0, 1000, 900, 600)] }),
      s({ box: { x: 0, y: 1200, w: 1440, h: 600 }, heading: "More",
        buttons: ["Go"] })]).count).toBe(0);
  });
  it("numbers in Arabic-Indic digits are read as ours", () => {
    expect(marketingCdNumbers("٢٤ ساعة و 1,200 عميل و 3.5%"))
      .toEqual(["24", "1200", "3.5"]);
  });
});

describe("proof is never invented (4oh 4)", () => {
  it("a number the brief does not hold is a hard fail", () => {
    expect(marketingCdInvented(["Loved by 5,000 guests"],
      ["Open since 2019"])).toEqual(["5000"]);
    expect(marketingCdInvented(["مفتوح منذ ٢٠١٩"], ["Open since 2019"]))
      .toEqual([]);
    const c = marketingCdCount(marketingCdFaultsOf(piece({
      headline: "Rated 4.9 by guests",
      results: ["Rated 4.8 on Google"] }) as never, false));
    expect(c.invented).toEqual(["4.9"]);
    const m = marketingCdMath("post", true, sc(10), c, false);
    expect(m.pass).toBe(false);
    expect(m.hardFails).toEqual(["the number 4.9 is not in the brief"]);
  });
  it("with no real result proof is not applicable, not zero", () => {
    const v = verdict();
    expect(v.critique.find((c: any) => c.aspect === "proof").score)
      .toBeNull();
    expect(v.math.rows.map((r: any) => r.aspect))
      .not.toContain("proof");
    expect(v.math.rows.reduce((t: number, r: any) => t + r.weight, 0))
      .toBeCloseTo(100, 1);
    expect(v.math.total).toBe(90);
    expect(MarketingCdVerdict.safeParse(v).success).toBe(true);
  });
  it("with a real result proof is scored", () => {
    const v = verdict({ piece: { results: ["Rated 4.8 on Google"] } });
    expect(v.math.rows.map((r: any) => r.aspect)).toContain("proof");
    expect(MarketingCdVerdict.safeParse(v).success).toBe(true);
  });
});

describe("the verdict holds the critique, the math and three notes", () => {
  it("a whole verdict parses", () => {
    expect(MarketingCdVerdict.safeParse(verdict()).success).toBe(true);
    expect(MarketingCdVerdict.safeParse(verdict({ kind: "effect",
      piece: { headline: "Orb" } })).success).toBe(true);
  });
  it.each([
    ["a missing note", (v: any) => { delete v.notes.art; }],
    ["an empty critique of an element seen", (v: any) => {
      v.critique[0].visual = ""; }],
    ["a missing aspect", (v: any) => { v.critique.pop(); }],
    ["an aspect twice", (v: any) => { v.critique[1] = v.critique[0]; }],
    ["a zero for an aspect not applicable", (v: any) => {
      v.critique.find((c: any) => c.aspect === "proof").score = 0; }],
    ["a figure that does not follow", (v: any) => { v.math.total = 99; }],
    ["a pass that does not follow", (v: any) => { v.pass = !v.pass; }],
    ["counts that were changed", (v: any) => { v.counts.buzzwords = []; },
      { headline: "Seamless tea" }],
  ] as [string, (v: any) => void, object?][])("refuses %s", (_n, tweak,
    p) => {
    const v = verdict({ tweak, ...(p ? { piece: p } : {}) });
    expect(MarketingCdVerdict.safeParse(v).success).toBe(false);
  });
  it("a template look takes 15 and can fail an 90", () => {
    const v = verdict({ template: true, score: 9 });
    expect(v.math.deductions).toEqual([{ id: "template", points: 15,
      why: "a template look" }]);
    expect(v.pass).toBe(false);
    expect(verdict({ score: 9 }).pass).toBe(true);
    expect(verdict({ score: 8.9 }).pass).toBe(false);
  });
});

describe("the gate: the rubric beside the floor (4oh 6)", () => {
  const at = "2026-12-18T09:00:00.000Z";
  it("a verdict from the day of 4oh needs the rubric", () => {
    expect(marketingCdGateProblems({ kind: "page", at })).toHaveLength(1);
    expect(marketingCdGateProblems({ kind: "logo", at })).toEqual([]);
    expect(marketingCdGateProblems({ kind: "page",
      at: "2026-12-17T09:00:00.000Z" })).toEqual([]);
  });
  it("a rubric below 90 does not pass", () => {
    expect(marketingCdGateProblems({ kind: "page", at,
      cd: { pass: false } })).toHaveLength(1);
    expect(marketingCdGateProblems({ kind: "page", at,
      cd: { pass: true } })).toEqual([]);
  });
});

describe("types", () => {
  it("every aspect is a MarketingCdAspect", () => {
    const a: MarketingCdAspect = "hook";
    expect(ALL).toContain(a);
  });
});
