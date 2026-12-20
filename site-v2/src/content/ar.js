import { SOURCE } from "./source.js";

const S = SOURCE.ar;
// LEDGER 4kl: no "AI" or its Arabic in site copy; "ذكي" instead.
const MARKETING_LINE = [
  "وكلاء أذكياء يعدّون منشوراتك وإعلاناتك وشعاراتك ومواقعك، ويتولون عملك ",
  "في البحث. SEO: الظهور في نتائج بحث Google. GEO: أن يُذكر اسمك في ",
  "الإجابات التي تقدمها المساعدات الذكية. AEO: أن تظهر إجابتك مباشرة ",
  "عندما يطرح الناس سؤالهم. AIO: الظهور في الملخص الذي يعرضه Google ",
  "أعلى نتائجه. SXO: أن تجيب الصفحة التي يصل إليها الزائر عن سؤاله ",
  "وتقوده إلى التواصل. وأنت تعتمد كل عمل قبل استخدامه.",
].join("");
export const ar = {
  lang: "ar", dir: "rtl", prefix: "/ar",
  other: { href: "/en/", label: "English" },
  meta: {
    title: "MubinFlow: اسم واحد لكل قطاع في الإمارات",
    description: [
      "MubinFlow عائلة من الأنظمة، لكل قطاع في الإمارات نظامه، ",
      "صُنعت في دبي. نظاما التسويق ووسطاء التأمين يعملان اليوم.",
    ].join(""),
  },
  skip: "انتقل إلى الجولة",
  ui: {
    menu: "القائمة", close: "إغلاق القائمة", loading: "جارٍ التحميل",
    skipIntro: "تخطَّ المقدمة", home: "الصفحة الرئيسية لـ MubinFlow",
    live: "يعمل", soon: "قريباً", progress: "تقدم الجولة",
    pause: "إيقاف", play: "تشغيل",
  },
  nav: [
    ["#marketing", "التسويق"], ["#insurance", "وسطاء التأمين"],
    ["#family", "العائلة"], ["#questions", "الأسئلة"],
  ],
  cta: S.sectors.insurance.action,
  hero: {
    h1: "اسم واحد. كل القطاعات.",
    lede: [
      "عائلة من الأنظمة، لكل قطاع في الإمارات نظامه، ",
      "صُنعت في دبي. نظامان يعملان اليوم.",
    ].join(""),
    cue: "مرّر لجولة في العائلة",
    still: "شاشتان مضاءتان في قاعة معتمة، وخلفهما ستة ألواح خافتة",
  },
  tour: [
    { id: "marketing", count: "التسويق", h: "التسويق، بموافقتك",
      line: MARKETING_LINE, action: S.sectors.marketing.action,
      alt: "صفحة العمل في MubinFlow - Marketing" },
    { id: "insurance", count: "وسطاء التأمين",
      h: "الوسطاء في نظام واحد", line: S.sectors.insurance.line,
      action: S.sectors.insurance.action,
      alt: "مكتب التجديدات في MubinFlow - Insurance Brokers" },
    { id: "soon", count: "قريباً", h: "ستة أنظمة قادمة",
      line: "كل نظام لقطاع واحد. لا مواعيد بعد.",
      action: null, alt: "" },
  ],
  family: { h: "العائلة", lede: "نظامان يعملان. وستة قادمة." },
  company: {
    h: "من يقف خلفها؟",
    plate: SOURCE.ar.plate,
    rows: [
      ["شركة واحدة", [
        "تصنع MubinFlow شركة QuotesDone Technologies في دبي. ",
        "رخصتها التجارية مطبوعة في أسفل هذه الصفحة.",
      ].join("")],
      ["اسم واحد", [
        "كل منتج يحمل اسم MubinFlow وقطاعه، مثل MubinFlow - Marketing، ",
        "فلا يختلط منتجان.",
      ].join("")],
      ["صُنع للإمارات", [
        "المنتجات لأعمال الإمارات، قطاعاً بعد قطاع، بدءاً بوسطاء ",
        "التأمين والتسويق.",
      ].join("")],
    ],
  },
  faq: {
    h: "الأسئلة",
    items: [
      ["ما هي MubinFlow؟", [
        "عائلة من الأنظمة، لكل قطاع في الإمارات نظامه، تصنعها ",
        "QuotesDone Technologies في دبي. يحمل كل منتج اسم MubinFlow ",
        "وقطاعه.",
      ].join("")],
      ["أي المنتجات أستخدمه اليوم؟", [
        "MubinFlow - Marketing وMubinFlow - Insurance Brokers. وستة منتجات ",
        "قادمة قريباً، بلا مواعيد بعد.",
      ].join("")],
      ["كيف يجري العرض التوضيحي؟", [
        "أرسل نموذج التواصل مع اختيار وسطاء التأمين. وسنردّ عليك ",
        "بالبريد الإلكتروني لترتيبه.",
      ].join("")],
      ["هل ينشر الوكلاء الأذكياء تسويقي دون علمي؟",
        "لا. أنت تعتمد كل عمل قبل استخدامه."],
    ],
  },
  close: {
    h: "شاهده يعمل",
    line: "اذكر قطاعك، وسنردّ عليك بالبريد الإلكتروني لترتيب العرض.",
    second: "ابدأ مع MubinFlow - Marketing",
  },
  footer: S.footer,
  social: SOURCE.social,
  sectors: {
    ...S.sectors,
    marketing: { ...S.sectors.marketing, line: MARKETING_LINE },
  },
  // No terms or privacy page is built yet (4kl), so no link.
  legalLinks: [],
};
