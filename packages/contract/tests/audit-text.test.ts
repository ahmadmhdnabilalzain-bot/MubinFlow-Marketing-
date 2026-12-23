// What a text rule reads in English and in Arabic.
import { describe, expect, it } from "vitest";
import { marketingCdNumbers } from "../src/marketing-cd-count";
import { marketingClientWordIn } from "../src/marketing-hidden-names";
import {
  MarketingLessonRule, marketingLongestQuote,
} from "../src/marketing-lesson";

describe("a lesson rule is refused for a quotation only", () => {
  it.each([
    "Do not move the client's logo anywhere off the brand's own grid",
    "Do not use 'we' where the client's own voice says it's 'us'",
  ])("accepts apostrophes: %s", (rule) => {
    expect(MarketingLessonRule.safeParse(rule).success).toBe(true);
  });
  it.each([
    "Do not write 'our cakes are the best in the whole city'",
    "Do not write 'the city's best cakes, baked every morning'",
    "Do not write (‘our cakes are the best in the whole city’)",
  ])("refuses a long single-quoted passage: %s", (rule) => {
    expect(MarketingLessonRule.safeParse(rule).success).toBe(false);
  });
  it("measures a quotation that holds an apostrophe", () => {
    expect(marketingLongestQuote("say 'the city's best cakes, daily'"))
      .toBe("the city's best cakes, daily".length);
  });
});

describe("Arabic words for agents", () => {
  it.each([
    "نخدم وكلاء العقارات في دبي",
    "عروض خاصة لوكلاء السفر",
    "انضم إلى وكلاء التوزيع المعتمدين",
  ])("lets a business's own agents be named: %s", (text) => {
    expect(marketingClientWordIn(text)).toBe(null);
  });
  it.each([
    "أنجزه وكلاء الذكاء الاصطناعي",
    "عمل وكلاء ذكيون على الخطة",
    "كتبه وكلاؤنا الآليون",
    "عدد الوكلاء الذين عملوا: خمسة",
  ])("never says how the work was made: %s", (text) => {
    expect(marketingClientWordIn(text)).not.toBe(null);
  });
});

describe("numbers in a list are each their own", () => {
  it.each([
    ["الأيام ١،٢،٣", ["1", "2", "3"]],
    ["sizes 2,4,6", ["2", "4", "6"]],
    ["1,200 عميل و ٥٬٠٠٠ درهم", ["1200", "5000"]],
    ["AED 1,234,567.50", ["1234567.50"]],
  ])("reads %s", (text, want) => {
    expect(marketingCdNumbers(text)).toEqual(want);
  });
});

describe("a quotation in Arabic marks", () => {
  it("is counted like any other", () => {
    expect(MarketingLessonRule.safeParse(
      "Do not write «أفضل كعك في المدينة كلها يخبز كل صباح»").success)
      .toBe(false);
  });
});
