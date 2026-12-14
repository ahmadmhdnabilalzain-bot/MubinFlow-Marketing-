/**
 * The words for each sector product, in one place, so the final copy
 * can be swapped here and nowhere else. PLACEHOLDER: written by the web
 * developer from the owner's rulings (LEDGER 4ih, 4ij); a copywriter's
 * final options replace the `line` of each. Rules (LEDGER 4is): a live
 * product gets one fair sentence of what it does today, no superlative
 * and no promise; a coming-soon product is its name and a "Coming soon"
 * mark and nothing else (no line, no action, no date, no price).
 *
 * name   the sector, shown after "MubinFlow"
 * line   one sentence on what the product is
 * action the card's link text: where the click goes, said in advance
 */
export interface SectorCopy {
  name: string;
  /** Live products only. */
  line?: string;
  /** Live products only. */
  action?: string;
}

type Ids = import("../lib/sectors").SectorId;
const soon = (name: string): SectorCopy => ({ name });

export const SECTOR_COPY: Record<"en" | "ar", Record<Ids, SectorCopy>> = {
  en: {
    marketing: {
      name: "Marketing",
      line:
        "AI specialists make your social posts, ads, logos, websites and " +
        "SEO and GEO content (being found on Google and named in AI " +
        "answers). You approve every piece before it is used.",
      action: "Start",
    },
    insurance: {
      name: "Insurance Brokers",
      line:
        "Client records, renewal reminders, quotations from several " +
        "insurers, premiums, commissions and claims, in one system for " +
        "UAE insurance brokers.",
      action: "Book a demo",
    },
    projects: soon("Projects Management"),
    legal: soon("Legal"),
    fnb: soon("F&B"),
    events: soon("Event Management"),
    facilities: soon("Facilities Management"),
    factories: soon("Factories"),
  },
  ar: {
    marketing: {
      name: "التسويق",
      line:
        "متخصصو الذكاء الاصطناعي يعدّون منشوراتك وإعلاناتك وشعاراتك " +
        "ومواقعك ومحتوى SEO وGEO (الظهور في جوجل وفي إجابات الذكاء " +
        "الاصطناعي). وأنت تعتمد كل عمل قبل استخدامه",
      action: "ابدأ",
    },
    insurance: {
      name: "وسطاء التأمين",
      line:
        "سجلات العملاء، وتذكيرات التجديد، وعروض الأسعار من عدة شركات " +
        "تأمين، والأقساط، والعمولات، والمطالبات، في نظام واحد لوسطاء " +
        "التأمين في الإمارات",
      action: "طلب عرض توضيحي",
    },
    projects: soon("إدارة المشاريع"),
    legal: soon("القانون"),
    fnb: soon("الأغذية والمشروبات"),
    events: soon("إدارة الفعاليات"),
    facilities: soon("إدارة المرافق"),
    factories: soon("المصانع"),
  },
};
