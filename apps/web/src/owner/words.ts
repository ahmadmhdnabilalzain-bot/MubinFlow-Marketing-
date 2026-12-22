// Words the dashboard's data shares: stages, states, severities, in
// both languages. Arabic copy here waits for the Arabic editor's
// attestation like every other Arabic line of the product.
import { l, type L } from "./model";

const STAGE: Record<string, L> = {
  onboarding: l("Onboarding", "الانضمام"),
  strategy: l("Strategy", "الاستراتيجية"),
  planning: l("Planning", "التخطيط"),
  production: l("Production", "الإنتاج"),
  execution: l("Execution", "التنفيذ"),
  reporting: l("Reporting", "التقارير"),
  optimisation: l("Optimisation", "التحسين"),
  operations: l("Operations", "العمليات"),
};
const ORDER: Record<string, L> = {
  "awaiting-payment": l("Awaiting payment", "بانتظار الدفع"),
  "payment-failed": l("Payment failed", "تعذّر الدفع"),
  paid: l("Paid", "مدفوع"),
};
const WAITED: Record<string, L> = {
  client: l("Client", "العميل"), owner: l("With the owner", "عند المالك"),
  team: l("Operations", "العمليات"), time: l("Waiting", "بالانتظار"),
};
const RUN: Record<string, L> = {
  running: l("Running", "قيد التنفيذ"), waiting: l("Waiting", "بالانتظار"),
  done: l("Done", "مكتمل"), failed: l("Failed", "متعثّر"),
  held: l("Held", "معلّق"), cancelled: l("Cancelled", "ملغى"),
};
const SEVERITY: Record<string, L> = {
  info: l("Information", "معلومة"), warn: l("Warning", "تنبيه"),
  warning: l("Warning", "تنبيه"), critical: l("Critical", "حرج"),
  page: l("Urgent", "عاجل"),
};
const STANDING: Record<string, L> = {
  behind: l("Behind", "متأخر"), "not-read": l("Not read", "غير مقروء"),
  "on-the-path": l("On the path", "على المسار"),
  ahead: l("Ahead", "متقدّم"),
};
const GRADE: Record<string, L> = {
  enforced: l("Enforced", "مُطبَّق"), partial: l("Partial", "جزئي"),
  "text only": l("Text only", "نص فقط"),
  missing: l("Missing", "غير موجود"), conflict: l("Conflict", "تعارض"),
};
const SHOT: Record<string, L> = {
  "meets-aim": l("Meets the aim", "يبلغ الهدف"),
  "below-aim": l("Below the aim", "دون الهدف"),
  alarm: l("Alarm", "إنذار"),
  "too-few": l("Too few to judge", "عدد قليل للحكم"),
};

const SERVICE: Record<string, L> = {
  website: l("Website", "الموقع الإلكتروني"),
  "organic-social": l("Organic social", "المحتوى الاجتماعي العضوي"),
  "paid-social": l("Paid social", "الإعلانات الاجتماعية المدفوعة"),
  "paid-search": l("Paid search", "إعلانات البحث المدفوعة"),
  "search-keywords": l("Search keywords", "الكلمات المفتاحية للبحث"),
};
const SUPPORT_KIND: Record<string, L> = {
  stuck: l("Needs help", "طلب مساعدة"),
  complaint: l("Complaint", "شكوى"),
};
const SUPPORT_STATE: Record<string, L> = {
  open: l("Open", "مفتوح"),
  closed: l("Closed", "مغلق"),
};

const COST_KIND: Record<string, L> = {
  models: l("Language models", "النماذج اللغوية"),
  pictures: l("Pictures", "الصور"), video: l("Video", "الفيديو"),
  voice: l("Voice", "الصوت"), hosting: l("Hosting", "الاستضافة"),
  other: l("Other", "أخرى"),
};

const pick = (m: Record<string, L>, k: string): L => m[k] ?? l(k, k);
export const stageL = (s: string): L => s === "" ? l("None yet",
  "لم يبدأ بعد") : pick(STAGE, s);
export const waitedL = (who: string): L => WAITED[who]!;
export const orderStateL = (s: string) => pick(ORDER, s);
export const runStateL = (s: string) => pick(RUN, s);
export const severityL = (s: string) => pick(SEVERITY, s);
export const standingL = (s: string) => pick(STANDING, s);
export const gradeL = (s: string) => pick(GRADE, s);
export const shotL = (s: string) => pick(SHOT, s);
export const yesNo = (b: boolean): L => b ? l("Yes", "نعم")
  : l("No", "لا");
export const serviceL = (s: string | null): L => s === null
  ? l("No service named", "دون خدمة محددة") : pick(SERVICE, s);
export const supportKindL = (s: string) => pick(SUPPORT_KIND, s);
export const supportStateL = (s: string) => pick(SUPPORT_STATE, s);
export const costKindL = (s: string | null): L => s === null
  ? l("Other", "أخرى") : pick(COST_KIND, s);
