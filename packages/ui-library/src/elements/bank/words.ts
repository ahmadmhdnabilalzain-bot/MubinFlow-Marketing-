import type { MarketingLang } from "../../theme";

/** Sample words for the bank: invented demo text, English and formal
 * Modern Standard Arabic (4rh). No client reads it. */
export const BW: Record<MarketingLang, Record<string, string>> = {
  en: {
    book: "Book a visit", view: "See the work", read: "Read the story",
    start: "Start the brief", send: "Send the brief",
    saved: "Saved to your list", notify: "Reminders by message",
    quiet: "Quiet hours", load: "Loading the page",
    name: "Your name", email: "Work email",
  },
  ar: {
    book: "احجز زيارة", view: "شاهد الأعمال", read: "اقرأ القصة",
    start: "ابدأ الطلب", send: "أرسل الطلب",
    saved: "تم الحفظ في قائمتك", notify: "تذكيرات بالرسائل",
    quiet: "ساعات الهدوء", load: "جارٍ تحميل الصفحة",
    name: "اسمك", email: "البريد الإلكتروني للعمل",
  },
};

/** A few more sample words, for cards, lists and blocks. */
export const BX: Record<MarketingLang, Record<string, string>> = {
  en: {
    eyebrow: "Brand identity", title: "A name that reads in two scripts",
    text: "Logo, colour and type, drawn for English and Arabic together.",
    link: "See the identity work", badge: "Open for bookings",
    stat: "Brands launched", num: "128", quote: "They drew our name in "
      + "two scripts and both look native.", who: "Owner, tea house",
    note: "Note", noteText: "Every line is written in Arabic and in "
      + "English, not translated afterwards.", i1: "Brief", i2: "Direction",
    i3: "Build", i4: "Launch", home: "Home", work: "Work",
    page: "Identity", crumbs: "You are here", or: "or", surface:
      "Quiet surface for a line of text.", ab: "LH", cd: "MS", ef: "AK",
    y1: "2023", y2: "2024", y3: "2025", t1: "First shop identity",
    t2: "Bilingual site", t3: "Studio opens in Dubai",
  },
  ar: {
    eyebrow: "هوية العلامة", title: "اسم يُقرأ بخطّين",
    text: "شعار ولون وخط، مرسومة للعربية والإنجليزية معًا.",
    link: "شاهد أعمال الهوية", badge: "الحجز متاح الآن",
    stat: "علامة أُطلقت", num: "١٢٨", quote: "رسموا اسمنا بخطّين "
      + "ويبدو كلاهما أصيلًا.", who: "مالكة بيت الشاي",
    note: "ملاحظة", noteText: "كل سطر يُكتب بالعربية وبالإنجليزية، "
      + "لا يُترجم بعد ذلك.", i1: "الطلب", i2: "الاتجاه",
    i3: "البناء", i4: "الإطلاق", home: "الرئيسية", work: "الأعمال",
    page: "الهوية", crumbs: "موقعك الآن", or: "أو", surface:
      "سطح هادئ لسطر من النص.", ab: "ل ح", cd: "م س", ef: "أ ك",
    y1: "٢٠٢٣", y2: "٢٠٢٤", y3: "٢٠٢٥", t1: "هوية المتجر الأول",
    t2: "موقع بلغتين", t3: "افتتاح الاستوديو في دبي",
  },
};
