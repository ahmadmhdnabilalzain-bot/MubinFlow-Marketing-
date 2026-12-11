// The sensitivity screen's word lists, from the seven questions in
// skills/trend-analyst/frameworks/sensitivity-screen.md (read
// 2026-12-10). A first net, not a judgement: a hit is a stop until the
// blind reader clears it, and a miss is never a clearance. Terms are
// written plain; the screen compares them after the Arabic
// normalisation, with the definite article and the one-letter
// prefixes (wa, fa, bi, li, ka) taken off.
export type TrendGate = "religion" | "royals" | "politics" | "tragedy"
  | "brand-crisis";
type Terms = { en: string[]; ar: string[] };

export const TREND_GATES: Readonly<Record<TrendGate, Terms>> = {
  // Q1: faith, scripture, holy places, the other heavenly religions.
  religion: {
    en: ["god", "allah", "prayer", "pray", "quran", "koran", "prophet",
      "mosque", "masjid", "church", "synagogue", "temple", "islam",
      "islamic", "muslim", "christian", "jewish", "bible", "torah",
      "jesus", "hajj", "umrah", "kaaba", "mecca", "adhan", "azan",
      "blasphemy", "jihad", "halal", "haram"],
    ar: ["الله", "قرآن", "قران", "نبي", "رسول", "صلاة", "دعاء", "مسجد",
      "كنيسة", "كنيس", "اسلام", "اسلامي", "مسلم", "مسيحي", "يهودي",
      "انجيل", "توراة", "حج", "عمرة", "كعبة", "مكة", "اذان", "سبحان",
      "جهاد", "حرام", "حلال"],
  },
  // Q2: the state, its rulers, emblems; royal and ruling families.
  royals: {
    en: ["ruler", "rulers", "royal", "royals", "royal family",
      "crown prince", "his highness", "her highness", "his majesty",
      "sheikh", "sheikha", "emir", "sultan", "mbz", "mbr", "mbs",
      "al nahyan", "al maktoum", "al saud", "al thani", "al sabah",
      "al khalifa", "al qasimi", "al nuaimi", "bin zayed",
      "bin rashid", "bin salman", "national flag", "emblem"],
    ar: ["حاكم", "حكام", "سمو", "صاحب السمو", "ولي العهد", "جلالة",
      "شيخ", "شيخة", "امير", "سلطان", "ال نهيان", "ال مكتوم",
      "ال سعود", "ال ثاني", "ال صباح", "ال خليفة", "ال قاسمي",
      "بن زايد", "بن راشد", "بن سلمان", "العلم الوطني", "شعار الدولة",
      "الاسرة الحاكمة"],
  },
  // Q4 and Q7: politics, and memes that read differently here.
  politics: {
    en: ["election", "elections", "vote", "parliament", "government",
      "president", "prime minister", "minister", "sanctions",
      "protest", "protests", "demonstration", "referendum", "political",
      "politics", "politician", "opposition", "regime", "coup"],
    ar: ["انتخابات", "تصويت", "برلمان", "حكومة", "رئيس", "رئيس الوزراء",
      "وزير", "عقوبات", "مظاهرة", "احتجاج", "استفتاء", "سياسة", "سياسي",
      "معارضة", "انقلاب"],
  },
  // Q3: death, illness, disaster, war and named conflicts.
  tragedy: {
    en: ["death", "dead", "died", "dies", "killed", "funeral", "mourning",
      "condolences", "tragedy", "tragic", "disaster", "earthquake",
      "flood", "floods", "wildfire", "crash", "explosion", "terror",
      "terrorist", "attack", "war", "genocide", "hostage", "shooting",
      "massacre", "victims", "casualties", "bombing", "missile",
      "airstrike", "cancer", "pandemic", "outbreak", "rip", "r i p",
      "gaza", "ukraine", "sudan", "yemen", "syria", "israel", "iran",
      "hamas", "hezbollah"],
    ar: ["موت", "وفاة", "توفي", "مات", "قتل", "قتلى", "جنازة", "حداد",
      "عزاء", "تعازي", "مأساة", "كارثة", "زلزال", "فيضانات", "حريق",
      "انفجار", "ارهاب", "حرب", "شهيد", "ضحايا", "سرطان", "وباء",
      "غزة", "اوكرانيا", "السودان", "اليمن", "سوريا", "اسرائيل",
      "ايران", "حماس", "حزب الله", "رحمه"],
  },
  // Another brand's crisis: do not ride the trend that grew round it.
  "brand-crisis": {
    en: ["recall", "recalled", "boycott", "boycotted", "scandal",
      "lawsuit", "sued", "fraud", "data breach", "breach",
      "food poisoning", "poisoning", "contamination", "bankrupt",
      "bankruptcy", "layoffs", "controversy", "backlash", "apology",
      "apologises", "apologizes", "banned"],
    ar: ["استدعاء", "سحب المنتج", "مقاطعة", "فضيحة", "دعوى", "احتيال",
      "تسمم", "تلوث", "افلاس", "اعتذار", "تسريب بيانات", "حظر"],
  },
};
