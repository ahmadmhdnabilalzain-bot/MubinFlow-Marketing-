/**
 * The sector products under the MubinFlow brand, and the only place their
 * names and lines are written. One entry here puts a new product on the
 * page (cards, form, scene). A missing Arabic entry is a compile error.
 *
 * LEDGER 4ij, 4is: a live product has one fair line of what it does today
 * (no superlative, no promise) and an action; a coming-soon product is its
 * name and a "Coming soon" mark, nothing else: no line, no action, no
 * date, no price, no link.
 *
 * Where a card leads (LEDGER 4il): "external" is the one exception, the
 * Marketing product's own site; every other live card is "contact": the
 * form on this page with that product selected.
 */
type SectorStatus = "live" | "soon";

export interface SectorCopy {
  /** The sector, shown after "MubinFlow". */
  name: string;
  /** Live products only: one sentence on what it does today. */
  line?: string;
  /** Live products only: the link text, which says where the click goes. */
  action?: string;
}

export interface Sector {
  id:
    | "marketing"
    | "insurance"
    | "projects"
    | "legal"
    | "fnb"
    | "events"
    | "facilities"
    | "factories";
  status: SectorStatus;
  kind: "contact" | "external";
  /** A real screen of the product (live products only), under
   * public/products, with its size. */
  screen?: { src: string; width: number; height: number };
  copy: Record<"en" | "ar", SectorCopy>;
}

// The marketing address is a placeholder until the site exists.
const MARKETING_URL = "https://marketing.mubinflow.ae/";

const soon = (en: string, ar: string): Sector["copy"] => ({
  en: { name: en },
  ar: { name: ar },
});

export const SECTORS: readonly Sector[] = [
  {
    id: "marketing",
    status: "live",
    kind: "external",
    screen: { src: "/products/marketing-work.webp", width: 780, height: 520 },
    copy: {
      en: {
        name: "Marketing",
        line:
          "AI specialists make your social posts, ads, logos, websites " +
          "and SEO and GEO content (being found on Google and named in " +
          "AI answers). You approve every piece before it is used.",
        action: "Start",
      },
      ar: {
        name: "التسويق",
        line:
          "متخصصو الذكاء الاصطناعي يعدّون منشوراتك وإعلاناتك وشعاراتك " +
          "ومواقعك ومحتوى SEO وGEO (الظهور في جوجل وفي إجابات الذكاء " +
          "الاصطناعي). وأنت تعتمد كل عمل قبل استخدامه",
        action: "ابدأ",
      },
    },
  },
  {
    id: "insurance",
    status: "live",
    kind: "contact",
    screen: {
      src: "/products/insurance-renewals.webp",
      width: 1440,
      height: 500,
    },
    copy: {
      en: {
        name: "Insurance Brokers",
        line:
          "Client records, renewal reminders, quotations from several " +
          "insurers, premiums, commissions and claims, in one system " +
          "for UAE insurance brokers.",
        action: "Book a demo",
      },
      ar: {
        name: "وسطاء التأمين",
        line:
          "سجلات العملاء، وتذكيرات التجديد، وعروض الأسعار من عدة شركات " +
          "تأمين، والأقساط، والعمولات، والمطالبات، في نظام واحد لوسطاء " +
          "التأمين في الإمارات",
        action: "طلب عرض توضيحي",
      },
    },
  },
  {
    id: "projects",
    status: "soon",
    kind: "contact",
    copy: soon("Projects Management", "إدارة المشاريع"),
  },
  {
    id: "legal",
    status: "soon",
    kind: "contact",
    copy: soon("Legal", "القانون"),
  },
  {
    id: "fnb",
    status: "soon",
    kind: "contact",
    copy: soon("F&B", "الأغذية والمشروبات"),
  },
  {
    id: "events",
    status: "soon",
    kind: "contact",
    copy: soon("Event Management", "إدارة الفعاليات"),
  },
  {
    id: "facilities",
    status: "soon",
    kind: "contact",
    copy: soon("Facilities Management", "إدارة المرافق"),
  },
  {
    id: "factories",
    status: "soon",
    kind: "contact",
    copy: soon("Factories", "المصانع"),
  },
];

export type SectorId = Sector["id"];

/** The words by language and id, for the dictionaries. */
export const SECTOR_COPY = Object.fromEntries(
  (["en", "ar"] as const).map((l) => [
    l,
    Object.fromEntries(SECTORS.map((s) => [s.id, s.copy[l]])),
  ]),
) as Record<"en" | "ar", Record<SectorId, SectorCopy>>;

/** Where a card goes: its own site, or the contact form with the product
 * already selected (the form reads `?product=` on load). */
export function sectorHref(s: Sector, lang: string): string {
  if (s.kind === "external") return MARKETING_URL;
  const home = lang === "ar" ? "/ar/" : "/";
  return `${home}?product=${s.id}#contact`;
}
