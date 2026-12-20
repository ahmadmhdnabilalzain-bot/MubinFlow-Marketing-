import { join, type T } from "./i18n";
import { marketingArabicOr } from "@payroll/contract";

export interface Q { n: string; h: T; p: T[] }

export const ARTICLE = {
  title: {
    en: "Five questions before you sign a supply agreement | Harbour Wynne",
    ar:
      marketingArabicOr("proof-law-content-article.k001",
        "Five questions before you sign a supply agreement | Harbour "
        + "Wynne"),
  } as T,
  description: {
    en: "A practice note on reading a supply agreement before signing it.",
    ar:
      marketingArabicOr("proof-law-content-article.k002",
        "A practice note on reading a supply agreement before signing it."),
  } as T,
  tag: { en: "Practice note, commercial contracts",
    ar:
      marketingArabicOr("proof-law-content-article.k003",
        "Practice note, commercial contracts") } as T,
  h1: { en: "Five questions to ask before you sign a supply agreement",
    ar:
      marketingArabicOr("proof-law-content-article.k004",
        "Five questions to ask before you sign a supply agreement") } as T,
  standfirst: {
    en: join("Most supply disputes begin in a clause nobody discussed. ",
      "These five questions find that clause while it is still cheap ",
      "to change."),
    ar: join("تبدأ معظم نزاعات التوريد في بند لم يناقشه أحد. ",
      "تكشف هذه الأسئلة الخمسة ذلك البند ما دام تغييره زهيداً."),
  } as T,
  by: { en: "By the commercial contracts team",
    ar:
      marketingArabicOr("proof-law-content-article.k005",
        "By the commercial contracts team") } as T,
  dateLabel: { en: "Dated", ar:
    marketingArabicOr("proof-law-content-article.k006", "Dated") } as T,
  date: { en: "11 December 2026", ar:
    marketingArabicOr("proof-law-content-article.k007",
      "11 December 2026") } as T,
  isoDate: "2026-12-11",
  readLabel: { en: "Reading time", ar:
    marketingArabicOr("proof-law-content-article.k008", "Reading time") } as T,
  read: { en: "6 minutes", ar:
    marketingArabicOr("proof-law-content-article.k009", "6 minutes") } as T,
  refLabel: { en: "Reference", ar:
    marketingArabicOr("proof-law-content-article.k010", "Reference") } as T,
  toc: { en: "In this note", ar:
    marketingArabicOr("proof-law-content-article.k011", "In this note") } as T,
  qs: [
    { n: "1", h: { en: "Who carries the risk while the goods move?",
      ar:
        marketingArabicOr("proof-law-content-article.k012",
          "Who carries the risk while the goods move?") },
    p: [
      { en: join("Risk and ownership usually pass at different moments, ",
        "and the contract should say both. If it names a delivery term, ",
        "check that the term and the transfer clause agree."),
      ar: join("تنتقل المخاطر والملكية عادةً في لحظتين مختلفتين، ",
        "ويجب أن يذكر العقد كلتيهما. وإن حدّد شرط تسليم فتحقّق ",
        "من اتفاقه مع بند نقل الملكية.") },
      { en: join("Ask what happens to goods that are lost in the gap, and ",
        "who must insure them. A silent contract leaves both questions ",
        "to a court."),
      ar: join("اسأل عمّا يحدث للبضاعة المفقودة في الفترة الفاصلة ",
        "ومن يلزمه التأمين عليها. العقد الصامت يترك السؤالين للمحكمة.") },
    ] },
    { n: "2", h: { en: "What exactly counts as late?",
      ar:
        marketingArabicOr("proof-law-content-article.k013",
          "What exactly counts as late?") },
    p: [
      { en: join("A delivery date without a tolerance is a trap for the ",
        "supplier; a tolerance without a limit is a trap for the buyer. ",
        "Look for the day on which a delay becomes a breach."),
      ar: join("موعد التسليم دون هامش فخٌّ للمورّد، وهامش بلا حدّ فخٌّ ",
        "للمشتري. ابحث عن اليوم الذي يصبح فيه التأخير إخلالاً.") },
    ] },
    { n: "3", h: { en: "How is the price allowed to move?",
      ar:
        marketingArabicOr("proof-law-content-article.k014",
          "How is the price allowed to move?") },
    p: [
      { en: join("Fixed prices are rare in long agreements. Find the ",
        "formula, the index it uses, and who may call for a review."),
      ar: join("الأسعار الثابتة نادرة في الاتفاقيات الطويلة. ",
        "حدّد المعادلة والمؤشر المعتمد ومن يحق له طلب المراجعة.") },
    ] },
    { n: "4", h: { en: "Which law and which forum will decide?",
      ar:
        marketingArabicOr("proof-law-content-article.k015",
          "Which law and which forum will decide?") },
    p: [
      { en: join("Choose the governing law and the forum together. A ",
        "clause that names one and not the other tends to produce the ",
        "first dispute: where the dispute is heard."),
      ar: join("اختر القانون الواجب التطبيق وجهة الفصل معاً. ",
        "البند الذي يسمّي أحدهما دون الآخر يصنع النزاع الأول: ",
        "أين يُنظر النزاع.") },
    ] },
    { n: "5", h: { en: "How does it end, and what survives?",
      ar:
        marketingArabicOr("proof-law-content-article.k016",
          "How does it end, and what survives?") },
    p: [
      { en: join("List what continues after termination: payment, ",
        "confidentiality, stock held for the other side. Then check ",
        "that each survives in writing, not by assumption."),
      ar: join("عدّد ما يستمر بعد الإنهاء: السداد والسرية والمخزون ",
        "المحتفظ به للطرف الآخر. ثم تأكد من بقاء كلٍّ منها بالكتابة ",
        "لا بالافتراض.") },
    ] },
  ] as Q[],
  quote: {
    en: join("The clause nobody discussed is the clause ",
      "that gets argued over."),
    ar: "البند الذي لم يناقشه أحد هو البند الذي سيُتنازع عليه.",
  } as T,
  tableTitle: { en: "The five questions at a glance",
    ar:
      marketingArabicOr("proof-law-content-article.k017",
        "The five questions at a glance") } as T,
  cols: [
    { en: "Clause", ar:
      marketingArabicOr("proof-law-content-article.k018",
        "Clause") }, { en: "Check", ar:
      marketingArabicOr("proof-law-content-article.k019", "Check") },
    { en: "Days to settle", ar:
      marketingArabicOr("proof-law-content-article.k020", "Days to settle") },
  ] as T[],
  rows: [
    [{ en: "Risk transfer", ar:
      marketingArabicOr("proof-law-content-article.k021", "Risk transfer") },
      { en: "Delivery term and insurance", ar:
        marketingArabicOr("proof-law-content-article.k022",
          "Delivery term and insurance") },
      "5"],
    [{ en: "Late delivery", ar:
      marketingArabicOr("proof-law-content-article.k023", "Late delivery") },
      { en: "Tolerance and breach date", ar:
        marketingArabicOr("proof-law-content-article.k024",
          "Tolerance and breach date") },
      "3"],
    [{ en: "Price review", ar:
      marketingArabicOr("proof-law-content-article.k025", "Price review") },
      { en: "Index and who may call", ar:
        marketingArabicOr("proof-law-content-article.k026",
          "Index and who may call") },
      "10"],
    [{ en: "Law and forum", ar:
      marketingArabicOr("proof-law-content-article.k027", "Law and forum") },
      { en: "Both named, and agreeing", ar:
        marketingArabicOr("proof-law-content-article.k028",
          "Both named, and agreeing") },
      "2"],
    [{ en: "Termination", ar:
      marketingArabicOr("proof-law-content-article.k029", "Termination") },
      { en: "What survives, in writing", ar:
        marketingArabicOr("proof-law-content-article.k030",
          "What survives, in writing") }, "7"],
  ] as [T, T, string][],
  note: {
    en: join("Illustrative text for a demonstration site, from an ",
      "invented firm. It is not legal advice and cites no law."),
    ar: join("نص توضيحي لموقع تجريبي من مكتب افتراضي. ",
      "ليس استشارة قانونية ولا يستند إلى نظام بعينه."),
  } as T,
  contactLead: {
    en: "Questions about a draft in front of you? Write to",
    ar:
      marketingArabicOr("proof-law-content-article.k031",
        "Questions about a draft in front of you? Write to"),
  } as T,
  back: { en: "All notes on the home page",
    ar:
      marketingArabicOr("proof-law-content-article.k032",
        "All notes on the home page") } as T,
};
