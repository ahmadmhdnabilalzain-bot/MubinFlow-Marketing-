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

// a count between the verb and the agents, in its usual forms
describe("a counted number of agents did the work", () => {
  it.each([
    "عمل ستة وكلاء على خطتك",
    "عمل ستّة وكلاء على خطتك",
    "أنجز ثلاثة وكلاء التقرير",
    "أعدّ خمس وكلاء المحتوى",
    "كتب 6 وكلاء هذا النص",
    "عمل ٣١ وكيلاً على موقعك",
    "نفذ أحد عشر وكيلاً الحملة",
    "عمل واحد وثلاثون وكيلا على الخطة",
    "صمم اثنا عشر وكيلا الصفحات",
    "أنجز عشرون وكيلا المهمة",
    "أعد ثلاثة من وكلائنا الخطة",
    "عمل فريق من الوكلاء على خطتك",
    "عملت عدة وكلاء على خطتك",
    "تم إنجازه بواسطة ستة وكلاء",
    "ستة وكلاء عملوا على خطتك",
  ])("refuses: %s", (t) => {
    expect(marketingClientWordIn(t)).not.toBeNull();
  });
  it.each([
    "عمل ثلاثة وكلاء تأمين على المطالبة",
    "أنجز ستة وكلاء عقاريين الصفقة",
    "أعدّ خمسة وكلاء سفر البرنامج",
    "كتب وكيل التأمين العرض",
    "عمل وكيلان عقاريان على البيع",
    "تواصل مع ستة وكلاء في دبي",
    "لدينا ثلاثة وكلاء في الشارقة",
    "العمل مع خمسة وكلاء مفيد",
    "Six estate agents worked on the sale",
    "Three insurance agents prepared the quote",
  ])("lets an honest agent be: %s", (t) => {
    expect(marketingClientWordIn(t)).toBeNull();
  });
});
