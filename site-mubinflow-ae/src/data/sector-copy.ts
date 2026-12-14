/**
 * The words for each sector product, in one place, so the final copy
 * can be swapped here and nowhere else. PLACEHOLDER: written by the web
 * developer from the owner's rulings (LEDGER 4ih, 4ij); a copywriter's
 * final options replace the `line` of each. Rules: one sentence each; a
 * coming-soon product states its scope and nothing else (no date, no
 * price, no feature list). Arabic needs the Arabic editor.
 *
 * name   the sector, shown after "MubinFlow"
 * line   one sentence on what the product is
 * action the card's link text: where the click goes, said in advance
 */
export interface SectorCopy {
  name: string;
  line: string;
  action: string;
}

type Ids = "insurance" | "marketing" | "projects" | "legal" | "events" | "fnb";

export const SECTOR_COPY: Record<"en" | "ar", Record<Ids, SectorCopy>> = {
  en: {
    insurance: {
      name: "Insurance Broker",
      line:
        "The all-in-one system for UAE insurance brokers.",
      action: "Book a demo",
    },
    marketing: {
      name: "Marketing",
      line:
        "Social, search, ads, logos and websites, made by AI agents and " +
        "approved by you.",
      action: "Open MubinFlow Marketing",
    },
    projects: {
      name: "Projects",
      line:
        "The all-in-one system for construction projects, from tender to " +
        "the end of the defects liability period.",
      action: "Request early access",
    },
    legal: {
      name: "Legal",
      line:
        "The all-in-one system for law offices: cases, court follow-up and CRM.",
      action: "Request early access",
    },
    events: {
      name: "Event Management",
      line: "Everything an events business needs, in one system.",
      action: "Request early access",
    },
    fnb: {
      name: "F&B",
      line:
        "Everything a venue needs: ERP, CRM, table bookings, customer " +
        "service and purchasing.",
      action: "Request early access",
    },
  },
  ar: {
    insurance: {
      name: "وسطاء التأمين",
      line:
        "النظام المتكامل لوسطاء التأمين في الإمارات",
      action: "طلب عرض توضيحي",
    },
    marketing: {
      name: "التسويق",
      line:
        "منصات التواصل والبحث والإعلانات والشعارات والمواقع، ينفذها " +
        "وكلاء الذكاء الاصطناعي وتعتمدها أنت",
      action: "فتح MubinFlow للتسويق",
    },
    projects: {
      name: "المشاريع",
      line:
        "النظام المتكامل لمشاريع البناء، من المناقصة حتى نهاية فترة " +
        "مسؤولية العيوب.",
      action: "طلب وصول مبكر",
    },
    legal: {
      name: "القانون",
      line:
        "النظام المتكامل للمكاتب القانونية: القضايا، ومتابعة المحاكم، وإدارة العملاء",
      action: "طلب وصول مبكر",
    },
    events: {
      name: "إدارة الفعاليات",
      line: "كل ما تحتاجه شركة الفعاليات، في نظام واحد",
      action: "طلب وصول مبكر",
    },
    fnb: {
      name: "الأغذية والمشروبات",
      line:
        "كل ما تحتاجه المنشأة: تخطيط الموارد، وإدارة العملاء، وحجز " +
        "الطاولات، وخدمة العملاء، والمشتريات",
      action: "طلب وصول مبكر",
    },
  },
};
