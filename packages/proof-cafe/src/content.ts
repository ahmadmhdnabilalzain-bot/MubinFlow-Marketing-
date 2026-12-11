// All words on the site, once, in English and Arabic. The pages are
// built from this one source. The Arabic is drafted for layout and
// has not been checked by a native reader (LEDGER 4cx).
export type Lang = "en" | "ar";
export type Page = "home" | "menu" | "visit";

export interface Item { name: string; note: string; price: number }
export interface Bean { name: string; origin: string; notes: string;
  roast: number }
export interface Copy {
  dir: "ltr" | "rtl";
  brand: string; tagline: string; skip: string; switchTo: string;
  nav: Record<Page, string>;
  titles: Record<Page, string>;
  descriptions: Record<Page, string>;
  home: {
    eyebrow: string; h1: string; lead: string; cta: string;
    posterAlt: string; hint: string;
    craft: { h: string; p: string }[]; craftH: string;
    stats: { n: number; label: string }[];
    visitH: string; visitP: string; visitCta: string;
  };
  story: {
    originEyebrow: string; originH: string; originLine: string;
    originRows: [string, string][];
    roastEyebrow: string; roastH: string; roastP: string;
    roastMarks: [string, string][]; curveAlt: string;
  };
  menu: {
    h1: string; lead: string; filters: Record<string, string>;
    drinksH: string; beansH: string; roast: string; currency: string;
    drinks: (Item & { kind: string })[]; beans: Bean[];
  };
  visit: {
    h1: string; lead: string; cta: string; addressH: string;
    address: string[]; hoursH: string; hours: [string, string][];
    notesH: string; notes: string[]; mapAlt: string;
  };
  notFound: { h1: string; p: string; back: string };
  footer: string;
}

const en: Copy = {
  dir: "ltr", brand: "Ember & Ghaf", tagline: "Coffee roasters, Al Quoz",
  skip: "Skip to content", switchTo: "العربية",
  nav: { home: "Home", menu: "Menu", visit: "Visit" },
  titles: { home: "Ember & Ghaf: coffee roasters in Dubai",
    menu: "Menu and beans | Ember & Ghaf",
    visit: "Visit the roastery | Ember & Ghaf" },
  descriptions: {
    home: "Small-batch specialty coffee, roasted in Al Quoz, Dubai.",
    menu: "Espresso, filter and whole beans from the Ember & Ghaf bar.",
    visit: "Find the roastery in Al Quoz and plan your visit." },
  home: {
    eyebrow: "Roasted in Al Quoz, every Tuesday",
    h1: "Coffee that tastes of the place it grew.",
    lead: "Three small-batch roasts from farms we have visited, " +
      "roasted in Dubai and packed within the week.",
    cta: "See the menu and beans",
    posterAlt: "A kraft coffee bag with the Ember and Ghaf label",
    hint: "Move your pointer to light the bag.",
    craftH: "How we roast",
    craft: [
      { h: "Buy direct", p: "We pay farms above market and tell " +
        "you the lot, the altitude and the harvest." },
      { h: "Roast light", p: "Sixty-kilo batches, profiled by hand, " +
        "stopped before the bean tastes of smoke." },
      { h: "Pack fresh", p: "Bags are sealed with a one-way valve " +
        "within a day of roasting." }],
    stats: [{ n: 3, label: "roasts on the bar" },
      { n: 14, label: "farms we have visited" },
      { n: 7, label: "days from roaster to bag" }],
    visitH: "Come and smell it",
    visitP: "The roastery bar is open six days a week, " +
      "with a bench seat by the roaster.",
    visitCta: "Plan your visit",
  },
  story: {
    originEyebrow: "Turn the bag over",
    originH: "Guji, Ethiopia",
    originLine: "Ember No. 2, light roast",
    originRows: [["Altitude", "2,100 m"], ["Process", "Washed"],
      ["Harvest", "November"], ["Farm visits", "Three"]],
    roastEyebrow: "Eleven minutes",
    roastH: "Stopped before the smoke.",
    roastP: "Every roast follows a curve we write by hand. This one " +
      "drops early, so the jasmine stays.",
    roastMarks: [["4:10", "Beans turn yellow"], ["9:40", "First crack"],
      ["11:20", "Drop at 204 degrees"]],
    curveAlt: "A roast curve: temperature climbs steeply, then " +
      "flattens towards the drop at eleven minutes twenty.",
  },
  menu: {
    h1: "Menu and beans",
    lead: "Prices are in dirhams and include VAT.",
    filters: { all: "All", espresso: "Espresso", filter: "Filter",
      cold: "Cold" },
    drinksH: "On the bar", beansH: "Whole beans, 250 g",
    roast: "Roast", currency: "AED",
    drinks: [
      { kind: "espresso", name: "Espresso", note: "Ghaf Blend, " +
        "dark cocoa and dates", price: 14 },
      { kind: "espresso", name: "Flat white", note: "Double " +
        "shot, silky milk", price: 18 },
      { kind: "espresso", name: "Cortado", note: "Equal parts " +
        "espresso and milk", price: 17 },
      { kind: "filter", name: "V60", note: "Single origin of " +
        "the day, brewed to order", price: 24 },
      { kind: "filter", name: "Batch brew", note: "Clean and " +
        "sweet, refills 6 dirhams", price: 16 },
      { kind: "cold", name: "Cold brew", note: "Steeped for " +
        "eighteen hours, over ice", price: 20 },
      { kind: "cold", name: "Espresso tonic", note: "Citrus, " +
        "tonic and a long shot", price: 22 }],
    beans: [
      { name: "Ghaf Blend", origin: "Brazil and Colombia",
        notes: "Dark cocoa, dates, toasted almond", roast: 3 },
      { name: "Ember No. 2", origin: "Ethiopia, Guji",
        notes: "Jasmine, peach, black tea", roast: 1 },
      { name: "Sidr Honey", origin: "Kenya, Nyeri",
        notes: "Blackcurrant, honey, lime", roast: 2 }],
  },
  visit: {
    h1: "Visit the roastery",
    lead: "Find us between the warehouses. Follow the smell.",
    cta: "Get directions",
    addressH: "Address",
    address: ["Unit 14, Warehouse Row", "Al Quoz Industrial 3",
      "Dubai, United Arab Emirates"],
    hoursH: "Opening hours",
    hours: [["Saturday to Thursday", "7:00 to 19:00"],
      ["Friday", "13:00 to 21:00"]],
    notesH: "Good to know",
    notes: ["Free parking in front of the unit.",
      "Roasting days are Tuesday and Friday morning.",
      "Dogs on leads are welcome on the terrace."],
    mapAlt: "A simple map: Warehouse Row runs from Sheikh Zayed Road " +
      "to the roastery, which is marked with an ember.",
  },
  notFound: { h1: "This page has gone to the roaster.",
    p: "The address is wrong or the page has moved. " +
      "The menu and the roastery are one tap away.",
    back: "Back to the home page" },
  footer: "Ember & Ghaf is an invented business made for a proof build.",
};

const ar: Copy = {
  dir: "rtl", brand: "إمبر وغاف", tagline: "محمصة قهوة، القوز",
  skip: "انتقل إلى المحتوى", switchTo: "English",
  nav: { home: "الرئيسية", menu: "القائمة", visit: "زيارتنا" },
  titles: { home: "إمبر وغاف: محمصة قهوة في دبي",
    menu: "القائمة والبن | إمبر وغاف",
    visit: "زوروا المحمصة | إمبر وغاف" },
  descriptions: {
    home: "قهوة مختصة بدفعات صغيرة، محمصة في القوز بدبي.",
    menu: "إسبريسو وقهوة مفلترة وبن كامل من بار إمبر وغاف.",
    visit: "اعثروا على المحمصة في القوز وخططوا لزيارتكم." },
  home: {
    eyebrow: "نحمّص في القوز كل يوم ثلاثاء",
    h1: "قهوة تحمل طعم المكان الذي نبتت فيه.",
    lead: "ثلاث تحميصات بدفعات صغيرة من مزارع زرناها، " +
      "نحمّصها في دبي ونعبّئها خلال أسبوع.",
    cta: "شاهدوا القائمة والبن",
    posterAlt: "كيس قهوة من الورق الكرافت عليه شعار إمبر وغاف",
    hint: "حرّكوا المؤشر لإضاءة الكيس.",
    craftH: "كيف نحمّص",
    craft: [
      { h: "نشتري مباشرة", p: "ندفع للمزارع فوق سعر السوق، ونخبركم " +
        "بالدفعة والارتفاع وموسم الحصاد." },
      { h: "تحميص خفيف", p: "دفعات من ستين كيلوغراماً بمنحنى يدوي، " +
        "نوقفها قبل أن تفوح رائحة الدخان." },
      { h: "تعبئة طازجة", p: "نغلق الأكياس بصمام أحادي الاتجاه " +
        "خلال يوم من التحميص." }],
    stats: [{ n: 3, label: "تحميصات على البار" },
      { n: 14, label: "مزرعة زرناها" },
      { n: 7, label: "أيام من المحمصة إلى الكيس" }],
    visitH: "تعالوا واستنشقوها",
    visitP: "بار المحمصة مفتوح ستة أيام في الأسبوع، " +
      "ومعه مقعد خشبي بجانب المحمصة.",
    visitCta: "خططوا لزيارتكم",
  },
  story: {
    originEyebrow: "اقلبوا الكيس",
    originH: "غوجي، إثيوبيا",
    originLine: "إمبر رقم 2، تحميص خفيف",
    originRows: [["الارتفاع", "2,100 م"], ["المعالجة", "مغسولة"],
      ["الحصاد", "نوفمبر"], ["زيارات المزرعة", "ثلاث"]],
    roastEyebrow: "إحدى عشرة دقيقة",
    roastH: "نوقفها قبل أن يفوح الدخان.",
    roastP: "لكل تحميصة منحنى نكتبه بأيدينا. هذه تنتهي مبكراً، " +
      "فيبقى الياسمين.",
    roastMarks: [["4:10", "تصفرّ الحبوب"], ["9:40", "الفرقعة الأولى"],
      ["11:20", "الإنزال عند 204 درجات"]],
    curveAlt: "منحنى تحميص: ترتفع الحرارة بحدة ثم تستقر نحو " +
      "الإنزال عند الدقيقة الحادية عشرة والعشرين ثانية.",
  },
  menu: {
    h1: "القائمة والبن",
    lead: "الأسعار بالدرهم وتشمل ضريبة القيمة المضافة.",
    filters: { all: "الكل", espresso: "إسبريسو", filter: "مفلترة",
      cold: "باردة" },
    drinksH: "على البار", beansH: "بن كامل، 250 غراماً",
    roast: "التحميص", currency: "درهم",
    drinks: [
      { kind: "espresso", name: "إسبريسو", note: "خليط غاف، " +
        "كاكاو داكن وتمر", price: 14 },
      { kind: "espresso", name: "فلات وايت", note: "جرعة مزدوجة " +
        "وحليب ناعم", price: 18 },
      { kind: "espresso", name: "كورتادو", note: "أجزاء متساوية " +
        "من الإسبريسو والحليب", price: 17 },
      { kind: "filter", name: "في 60", note: "أصل واحد لليوم، " +
        "يُحضّر عند الطلب", price: 24 },
      { kind: "filter", name: "قهوة مفلترة", note: "صافية " +
        "وحلوة، والتعبئة الثانية بستة دراهم", price: 16 },
      { kind: "cold", name: "كولد برو", note: "منقوعة ثماني " +
        "عشرة ساعة، تُقدَّم على الثلج", price: 20 },
      { kind: "cold", name: "إسبريسو تونك", note: "حمضيات " +
        "وتونك وجرعة طويلة", price: 22 }],
    beans: [
      { name: "خليط غاف", origin: "البرازيل وكولومبيا",
        notes: "كاكاو داكن، تمر، لوز محمص", roast: 3 },
      { name: "إمبر رقم 2", origin: "إثيوبيا، غوجي",
        notes: "ياسمين، خوخ، شاي أسود", roast: 1 },
      { name: "عسل السدر", origin: "كينيا، نيري",
        notes: "كشمش أسود، عسل، ليمون أخضر", roast: 2 }],
  },
  visit: {
    h1: "زوروا المحمصة",
    lead: "نحن بين المستودعات. اتبعوا الرائحة.",
    cta: "احصلوا على الاتجاهات",
    addressH: "العنوان",
    address: ["وحدة 14، شارع المستودعات", "القوز الصناعية 3",
      "دبي، الإمارات العربية المتحدة"],
    hoursH: "ساعات العمل",
    hours: [["من السبت إلى الخميس", "7:00 إلى 19:00"],
      ["الجمعة", "13:00 إلى 21:00"]],
    notesH: "معلومات مفيدة",
    notes: ["مواقف مجانية أمام الوحدة.",
      "أيام التحميص: الثلاثاء وصباح الجمعة.",
      "نرحب بالكلاب المربوطة على الشرفة."],
    mapAlt: "خريطة مبسطة: شارع المستودعات يمتد من شارع الشيخ زايد " +
      "إلى المحمصة المعلّمة بجمرة.",
  },
  notFound: { h1: "هذه الصفحة ذهبت إلى المحمصة.",
    p: "العنوان غير صحيح أو انتقلت الصفحة. " +
      "القائمة والمحمصة على بعد نقرة واحدة.",
    back: "العودة إلى الصفحة الرئيسية" },
  footer: "إمبر وغاف نشاط تجاري متخيَّل صُنع لبناء تجريبي.",
};

export const COPY: Record<Lang, Copy> = { en, ar };
