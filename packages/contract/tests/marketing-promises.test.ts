import { describe, expect, it } from "vitest";
import { marketingPromises } from "../src/marketing-assessment";

const refused = [
  "We guarantee your orders will double.",
  "We promise 40% more enquiries in a month.",
  "Our plan will double your sales.",
  "Guaranteed results within 90 days.",
  "We will definitely rank first for every keyword.",
  "Traffic will triple.",
  "نضمن لك مضاعفة المبيعات خلال شهر.",
  "سنضاعف عدد الطلبات.",
  "ضمان النتائج في تسعين يوماً.",
  "نعدكم بزيادة 50% في الاستفسارات.",
  "The site is slow, and we promise a fix that ensures results.",
];
const passes = [
  "The site promises quotes in three days.",
  "The competitor's page guarantees delivery within a day.",
  "Their headline reads \"guaranteed lowest price\".",
  "We noted that the page promises a free survey.",
  "The ad says 30% more reach for the same price.",
  "Target: 10% more enquiries by day 90, based on the last 90 days.",
  "We aim for a range of 8 to 12% more bookings, assuming the baseline.",
  "We do not promise a result; the target rests on the baseline.",
  "There is no guarantee of any result.",
  "يعد الموقع بتسليم العروض خلال ثلاثة أيام.",
  "تضمن صفحة المنافس توصيلاً خلال يوم.",
  "لا نضمن نتيجة، والهدف قراءة مبنية على خط الأساس.",
  "الهدف زيادة 10% في الاستفسارات بناءً على خط الأساس.",
  "لا ضمان لأي نتيجة.",
];

describe("an agency promise", () => {
  it.each(refused)("refuses: %s", (s) => {
    expect(marketingPromises(s)).toBe(true);
  });
  it.each(passes)("lets pass: %s", (s) => {
    expect(marketingPromises(s)).toBe(false);
  });
  it("judges each sentence on its own", () => {
    expect(marketingPromises(
      "The site promises quotes in a day. We guarantee a rise."))
      .toBe(true);
    expect(marketingPromises(
      "We do not promise a result. The site promises quotes."))
      .toBe(false);
  });
});
