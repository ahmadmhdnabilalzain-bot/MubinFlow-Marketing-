// The words of the search form's page, English and Arabic.
type L = "en" | "ar";
export type Pair = Record<L, string>;

export const SECTORS: [string, Pair][] = [
  ["food", { en: "Food and drink", ar: "الأغذية والمشروبات" }],
  ["retail", { en: "Retail and online shops", ar: "التجزئة والمتاجر" }],
  ["health", { en: "Health and clinics", ar: "الصحة والعيادات" }],
  ["beauty", { en: "Beauty and wellness", ar: "التجميل والعافية" }],
  ["property", { en: "Property", ar: "العقارات" }],
  ["education", { en: "Education", ar: "التعليم" }],
  ["hospitality", { en: "Hotels and tourism", ar: "الفنادق والسياحة" }],
  ["automotive", { en: "Cars and workshops", ar: "السيارات والورش" }],
  ["professional", { en: "Professional services",
    ar: "الخدمات المهنية" }],
  ["trades", { en: "Home and trade services",
    ar: "خدمات المنازل والحِرَف" }],
  ["technology", { en: "Technology", ar: "التقنية" }],
  ["other", { en: "Something else", ar: "نشاط آخر" }]];

export const AREAS: [string, Pair][] = [
  ["dubai", { en: "Dubai", ar: "دبي" }],
  ["abu-dhabi", { en: "Abu Dhabi", ar: "أبوظبي" }],
  ["sharjah", { en: "Sharjah", ar: "الشارقة" }],
  ["ajman", { en: "Ajman", ar: "عجمان" }],
  ["umm-al-quwain", { en: "Umm Al Quwain", ar: "أم القيوين" }],
  ["ras-al-khaimah", { en: "Ras Al Khaimah", ar: "رأس الخيمة" }],
  ["fujairah", { en: "Fujairah", ar: "الفجيرة" }],
  ["al-ain", { en: "Al Ain", ar: "العين" }],
  ["dubai-marina", { en: "Dubai Marina", ar: "مرسى دبي" }],
  ["downtown-dubai", { en: "Downtown Dubai", ar: "وسط مدينة دبي" }],
  ["business-bay", { en: "Business Bay", ar: "الخليج التجاري" }],
  ["jumeirah", { en: "Jumeirah", ar: "جميرا" }],
  ["yas-island", { en: "Yas Island", ar: "جزيرة ياس" }]];

export const GOALS: [string, Pair][] = [
  ["calls", { en: "More phone calls", ar: "مكالمات أكثر" }],
  ["enquiries", { en: "More enquiries", ar: "استفسارات أكثر" }],
  ["bookings", { en: "More bookings", ar: "حجوزات أكثر" }],
  ["orders", { en: "More online orders", ar: "طلبات أكثر عبر الإنترنت" }],
  ["footfall", { en: "More visitors to my shop",
    ar: "زوار أكثر لمتجري" }],
  ["ai-answers", { en: "Be named in AI answers",
    ar: "أن يُذكر نشاطي في إجابات الذكاء الاصطناعي" }]];

export const W: Record<string, Pair> = {
  title: { en: "Set up your search work", ar: "إعداد عمل البحث" },
  lead: { en: "Tell us your site, your sector, where you serve and what "
    + "you want. We check your site and write the fixes for your approval.",
  ar: "أخبرنا بموقعك وقطاعك والمناطق التي تخدمها وما تريده. نفحص موقعك "
    + "ونكتب الإصلاحات لتوافق عليها." },
  site: { en: "Your site address", ar: "عنوان موقعك" },
  sector: { en: "Your sector", ar: "قطاعك" },
  areas: { en: "Where you serve (up to five)",
    ar: "المناطق التي تخدمها (حتى خمس)" },
  goals: { en: "What you want (up to three)",
    ar: "ما تريده (حتى ثلاثة)" },
  send: { en: "Save", ar: "حفظ" },
  done: { en: "Saved", ar: "تم الحفظ" },
  doneBody: { en: "We have your choices. The site check starts once "
    + "payment is received.", ar: "وصلتنا اختياراتك. يبدأ فحص الموقع "
    + "فور استلام الدفعة." },
  price: { en: "Your price", ar: "السعر" },
  month: { en: "a month, paid in advance", ar: "شهريًا، يُدفع مقدّمًا" },
  pay: { en: "Pay now", ar: "ادفع الآن" },
  payWait: { en: "You can pay once your brief is confirmed.",
    ar: "يمكنك الدفع بعد تأكيد الملخص." },
  none: { en: "There is no search order to set up yet.",
    ar: "لا يوجد طلب بحث لإعداده بعد." },
  "bad-site": { en: "Give the address of your public site.",
    ar: "أدخل عنوان موقعك العام." },
  "bad-sector": { en: "Choose your sector.", ar: "اختر قطاعك." },
  "no-area": { en: "Choose at least one area.",
    ar: "اختر منطقة واحدة على الأقل." },
  "bad-area": { en: "Choose up to five of the areas offered.",
    ar: "اختر حتى خمس مناطق من المعروضة." },
  "no-goal": { en: "Choose at least one goal.",
    ar: "اختر هدفًا واحدًا على الأقل." },
  "bad-goal": { en: "Choose up to three of the goals offered.",
    ar: "اختر حتى ثلاثة أهداف من المعروضة." },
  "already-filed": { en: "This order is already set up.",
    ar: "تم إعداد هذا الطلب من قبل." },
  "too-many": { en: "Too many tries. Please wait a little.",
    ar: "محاولات كثيرة. يرجى الانتظار قليلًا." },
  other: { en: "This could not be saved. Please try again.",
    ar: "تعذّر الحفظ. يرجى المحاولة مرة أخرى." } };
