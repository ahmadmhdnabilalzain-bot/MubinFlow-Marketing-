import { describe, expect, it } from "vitest";
import { parseReview, parseRewrite } from "../src/protocol";
import { marketingArabicRules } from "../src/rules";
import {
  marketingBilingualFaults, marketingRewriteDrift,
} from "../src/engine-checks";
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
  it("reads the words a model uses: FAIL, and a FIX with no bar", () => {
    const a = parseReview("VERDICT: FAIL. Two faults stand.\n\nFAULT "
      + "[godaddy.add-record]: labels are translated. FIX: اختر «Save»");
    expect(a).toEqual({ verdict: "faults", clears: [], faults: [{
      line: "godaddy.add-record", fault: "labels are translated.",
      fix: "اختر «Save»" }] });
  });
  it("takes a list of faults as a fail even with no verdict line", () => {
    expect(parseReview("FAULT a: bad")?.verdict).toBe("faults");
  });
  it("is nothing when there is no verdict line", () => {
    expect(parseReview("Looks fine to me.")).toBeNull();
  });
  it("lets a writer change only the lines named, one line each", () => {
    const t = "LINE a: جديد\nI also tidied b.\nLINE b: غيرته";
    const r = parseRewrite(t, LINES, new Set(["a"]));
    expect(r?.map((l) => l.ar)).toEqual(["جديد", LINES[1]!.ar]);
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

describe("a code written out in Arabic", () => {
  it("accepts VAT and UAE as their Arabic names", () => {
    expect(marketingBilingualFaults({ id: "a", en: "UAE VAT and AED 5",
      ar: "ضريبة القيمة المضافة في الإمارات و5 درهم" })).toEqual([]);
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

describe("a clear that names its line, a list or a range", () => {
  it("reads CLEAR F1 [line]: reason", () => {
    const a = parseReview("VERDICT: pass\nCLEAR F1 [godaddy.provider]: a "
      + "brand name");
    expect(a?.clears.map((c) => c.ref)).toEqual(["F1"]);
  });
  it("expands F2, F3 and F4-F6", () => {
    const a = parseReview("VERDICT: pass\nCLEAR F2, F3: same\nCLEAR F4-F6: "
      + "same");
    expect(a?.clears.map((c) => c.ref)).toEqual(["F2", "F3", "F4", "F5",
      "F6"]);
  });
});

describe("a fault written with the line in brackets after the colon", () => {
  it("reads FAULT: [id] text | FIX: x", () => {
    const a = parseReview("VERDICT: FAIL\nFAULT: [a.b] bad label FIX: «Save»");
    expect(a?.faults).toEqual([{ line: "a.b", fault: "bad label",
      fix: "«Save»" }]);
  });
});

describe("a code written as its Arabic name (paid run, 22 December)", () => {
  const en = "AI specialists make your posts for the HR team.";
  const named = "يتولى متخصصون في الذكاء الاصطناعي إعداد منشورات فريق "
    + "الموارد البشرية.";
  const id = "a";
  it("is the code, in the Arabic and after a rewrite", () => {
    expect(marketingBilingualFaults({ id, en, ar: named })).toEqual([]);
    const before = named.replace("الذكاء الاصطناعي", "AI");
    expect(marketingRewriteDrift({ id, en, ar: before },
      { id, en, ar: named })).toEqual([]);
  });
  it("is still asked for when it is neither", () => {
    const ar = "يتولى متخصصون إعداد منشورات فريق الشركة.";
    expect(marketingBilingualFaults({ id, en, ar }).map((f) => f.excerpt))
      .toEqual(["AI", "HR"]);
  });
});
