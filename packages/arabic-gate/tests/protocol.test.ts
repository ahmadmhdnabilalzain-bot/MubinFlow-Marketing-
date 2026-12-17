import { describe, expect, it } from "vitest";
import { parseReview, parseRewrite } from "../src/protocol";
import { marketingArabicRules } from "../src/rules";
import { marketingBilingualFaults } from "../src/engine-checks";
import { hunspellMisses } from "../src/tool-hunspell";
import { LINES } from "./kit";

describe("the seat's answer", () => {
  it("reads a verdict, faults with fixes, and clears", () => {
    const a = parseReview("VERDICT: faults\nFAULT a: bad hamza | FIX: أضف\n"
      + "CLEAR F2: a brand name");
    expect(a).toEqual({ verdict: "faults", faults: [{ line: "a",
      fault: "bad hamza", fix: "أضف" }],
    clears: [{ ref: "F2", because: "a brand name" }] });
  });
  it("joins a line a gateway broke at a space", () => {
    const a = parseReview("VERDICT: faults\nFAULT a: the word is\nwrong "
      + "here | FIX: أضف\nالسجل");
    expect(a?.faults[0]).toEqual({ line: "a",
      fault: "the word is wrong here", fix: "أضف السجل" });
  });
  it("is not a pass when it lists a fault", () => {
    expect(parseReview("VERDICT: pass\nFAULT a: x")?.verdict).toBe("faults");
  });
  it("is nothing when there is no verdict line", () => {
    expect(parseReview("Looks fine to me.")).toBeNull();
  });
  it("reads a rewrite and refuses an unknown line", () => {
    expect(parseRewrite("LINE a: جديد", LINES)?.[0]!.ar).toBe("جديد");
    expect(parseRewrite("LINE zz: جديد", LINES)).toBeNull();
  });
});

describe("the house rules", () => {
  const f = (ar: string) => marketingArabicRules([{ id: "x", ar }])
    .map((x) => x.message);
  it("finds Latin punctuation and straight quotes round Arabic", () => {
    expect(f("اختر السجل, ثم احفظ.")).toHaveLength(1);
    expect(f("هل تم الحفظ ?")).toHaveLength(1);
    expect(f("اضغط \"حفظ\" الآن")).toHaveLength(1);
  });
  it("finds a spoken-Arabic word", () => {
    expect(f("شو تبي تسوي الحين؟").length).toBeGreaterThanOrEqual(3);
  });
  it("leaves clean text, figures and English alone", () => {
    expect(f("اختر «حفظ»، ثم انتظر 1,000 دقيقة.")).toEqual([]);
    expect(f("Select Save, then wait.")).toEqual([]);
  });
});

describe("the bilingual check", () => {
  it("wants every placeholder, figure and acronym in both", () => {
    const l = { id: "a", ar: "انتظر ساعة.", en: "Wait 48 hours for {domain} "
      + "DNS." };
    expect(marketingBilingualFaults(l).map((x) => x.excerpt))
      .toEqual(["{domain}", "48", "DNS"]);
    expect(marketingBilingualFaults({ ...l, ar: "انتظر ٤٨ ساعة لـ {domain} "
      + "و DNS." })).toEqual([]);
  });
});

describe("the hunspell reader", () => {
  it("reads misses with and without suggestions", () => {
    expect(hunspellMisses("*\n& اضف 2 0: أضف, أضاف\n# xyz 4")).toEqual([
      { word: "اضف", fix: "أضف" }, { word: "xyz" }]);
  });
});

describe("a provider's own words", () => {
  it("leaves a quoted screen label alone", () => {
    expect(marketingArabicRules([{ id: "x",
      ar: "اضغط «Yes, Create» ثم احفظ." }])).toEqual([]);
  });
});
