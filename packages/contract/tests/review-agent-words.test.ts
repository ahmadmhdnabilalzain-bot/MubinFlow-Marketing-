import { describe, expect, it } from "vitest";
import { marketingClientWordIn } from "../src/marketing-hidden-names";

describe("a client is never told agents did the work", () => {
  it.each([
    "أنجزه وكلاؤنا",
    "أنهى وكلاؤنا العمل",
    "وكلاؤنا أنهوا الخطة",
    "وكلاؤنا أنجزوه أمس",
    "تم إنجازه بواسطة وكلائنا",
    "هذه الخطة من إعداد وكلائنا",
    "أعدّ وكلاؤنا التقرير",
    "قام وكلاؤنا بإعداد المحتوى",
    "أكمل الوكلاء المهمة",
    "صمّم وكلاؤنا الإعلان",
    "انجز وكلاؤنا الحملة",
    "The agents finished it",
    "The agents have completed your plan",
    "This report was written by agents",
    "Prepared by our team of agents",
  ])("refuses: %s", (t) => {
    expect(marketingClientWordIn(t)).not.toBeNull();
  });
  it.each([
    "تواصل مع وكلائنا في دبي",
    "وكلاء العقارات أنجزوا الصفقة",
    "أعدّ وكلاؤنا العقاريون العرض",
    "أنهى وكلاء التأمين المطالبة",
    "وكيل السفر أتم الحجز",
    "يعمل وكلاء السفر طوال الأسبوع",
    "Estate agents made 40 sales",
    "Our estate agents finished the viewing",
    "Travel agents worked late",
    "Insurance agents prepared the quote",
    "Listed by the estate agents",
  ])("lets an honest agent be: %s", (t) => {
    expect(marketingClientWordIn(t)).toBeNull();
  });
});
