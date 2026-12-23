// The dashboard's own chrome in both languages. Arabic lines wait for
// the Arabic editor's attestation like the rest of the product.
import { l, type L, type Subject } from "./model";

export const NAV: [string, Subject | "reports", L][] = [
  ["/owner", "overview", l("Overview", "نظرة عامة")],
  ["/owner/clients", "clients", l("Clients", "العملاء")],
  ["/owner/orders", "orders", l("Orders", "الطلبات")],
  ["/owner/health", "health", l("Health", "الصحة")],
  ["/owner/costs", "costs", l("Costs", "الكلف")],
  ["/owner/support", "support", l("Support", "الدعم")],
  ["/owner/quality", "quality", l("Quality", "الجودة")],
  ["/owner/standing", "standing", l("Standing", "الموقف")],
  ["/owner/agents", "agents", l("Agents", "الوكلاء")],
  ["/owner/rules", "rules", l("Rules", "القواعد")],
  ["/owner/reports", "reports", l("Reports", "التقارير")],
];

export const UI = {
  nav: l("Owner dashboard", "لوحة المالك"),
  readOnly: l("Read only", "للقراءة فقط"),
  decideLink: l("Decisions waiting for you", "قرارات بانتظارك"),
  asOf: l("As of", "حتى"),
  empty: l("Nothing to show yet.", "لا شيء لعرضه بعد."),
  from: l("From", "من"), to: l("To", "إلى"),
  client: l("Client", "العميل"), agent: l("Agent", "الوكيل"),
  state: l("State", "الحالة"), all: l("All", "الكل"),
  apply: l("Apply", "تطبيق"), reset: l("Reset", "إعادة ضبط"),
  report: l("Make a report", "إنشاء تقرير"),
  subject: l("Subject", "الموضوع"), language: l("Language", "اللغة"),
  format: l("Format", "الصيغة"), range: l("Date range", "النطاق الزمني"),
  preview: l("On screen", "على الشاشة"),
  download: l("Download", "تنزيل"),
  schedule: l("Schedule", "جدولة"),
  scheduleLead: l("Queue this report to be made on a rhythm. Nothing "
    + "is sent yet: the queue only holds the job.",
  "ضع هذا التقرير في الطابور ليُعدّ دوريًا. لا يُرسل شيء الآن: "
    + "الطابور يحفظ المهمة فقط."),
  cadence: l("Rhythm", "الإيقاع"),
  daily: l("Daily", "يوميًا"), weekly: l("Weekly", "أسبوعيًا"),
  monthly: l("Monthly", "شهريًا"),
  queued: l("Queued", "في الطابور"),
  queuedJobs: l("Queued reports", "تقارير في الطابور"),
  noJobs: l("No reports are queued.", "لا تقارير في الطابور."),
  queuedNote: l("The report is queued.", "وُضع التقرير في الطابور."),
  idNeeded: l("Choose a client or an order for this subject.",
    "اختر عميلًا أو طلبًا لهذا الموضوع."),
  idLabel: l("Client or order id", "معرّف العميل أو الطلب"),
  back: l("Back", "رجوع"), open: l("Open", "فتح"),
  english: l("English", "الإنجليزية"), arabic: l("Arabic", "العربية"),
  screen: l("On screen", "على الشاشة"),
  notFound: l("Not found", "غير موجود"),
};

export const SUBJECT_L: Record<Subject, L> = {
  overview: l("Overview", "نظرة عامة"), clients: l("Clients", "العملاء"),
  client: l("One client", "عميل واحد"), orders: l("Orders", "الطلبات"),
  order: l("One order", "طلب واحد"), health: l("Health", "الصحة"),
  costs: l("Costs", "الكلف"), support: l("Support", "الدعم"),
  quality: l("Quality", "الجودة"),
  standing: l("Standing", "الموقف"), agents: l("Agents", "الوكلاء"),
  rules: l("Rules", "القواعد"),
};
