// What a text rule reads in English and in Arabic.
import { describe, expect, it } from "vitest";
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
