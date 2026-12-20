// The period report of the content service, set out as results a small
// client can trust (rv-roi-content): what we posted, what the platforms
// recorded, the enquiries the client tells us about, and "not
// measurable yet" said plainly where a count cannot be known. It never
// states money earned or a return, and never says a post caused an
// enquiry. The wording is held here until the shared results wording
// (rv-k-roi) is merged. English and Arabic; Gulf dates.
import type { Totals } from "@payroll/marketing-connect-zernio";
import type { ServiceRecords } from "./records";
import type { Words } from "./schedule-order-texts";

export const REPORTED = "period-reported";
export type Reported = { enquiries?: number; at?: string };
type Range = { from: string; to: string };
type Change = Record<keyof Totals, number | null>;

const key = (client: string, order: string, start: string) =>
  `${client}/${order}/${start}`;
const count = (v: unknown): number | undefined =>
  typeof v === "number" && Number.isInteger(v) && v >= 0 ? v : undefined;

/** The enquiries the client told us they counted for a period. */
export async function readReported(records: ServiceRecords, client: string,
  order: string, start: string): Promise<Reported> {
  const v = await records.get<Reported>(REPORTED, key(client, order, start));
  const n = count(v?.enquiries);
  return n === undefined ? {} : { enquiries: n, at: v?.at ?? "" };
}

/** Keeps the number the client gave; a bad number is refused. */
export async function recordEnquiries(records: ServiceRecords,
  client: string, order: string, start: string, n: number, at: string):
  Promise<boolean> {
  if (count(n) === undefined) return false;
  await records.put(REPORTED, key(client, order, start),
    { enquiries: n, at });
  return true;
}

function reach(t: Totals, c: Change): Words {
  if (t.reach === 0) return {
    en: "reach: not measurable yet, the platforms have sent no count",
    ar: "الوصول: لا يمكن قياسه بعد، فلم ترسل المنصات أي رقم" };
  return c.reach === null ? {
    en: `reach ${t.reach}, there is no earlier period to compare with`,
    ar: `الوصول ${t.reach}، لا توجد فترة سابقة للمقارنة` } : {
    en: `reach changed by ${c.reach} per cent against the period before `
      + `we started, to ${t.reach}`,
    ar: `تغيّر الوصول بنسبة ${c.reach} بالمئة مقارنة بالفترة التي سبقت `
      + `بدايتنا، ليبلغ ${t.reach}` };
}

const clicks = (t: Totals): Words => t.posts === 0 ? {
  en: "link clicks: not measurable yet, nothing was posted in the period",
  ar: "نقرات الروابط: لا يمكن قياسها بعد، فلم يُنشر شيء في الفترة" }
  : t.clicks === 0 ? {
    en: "link clicks: the platforms recorded none",
    ar: "نقرات الروابط: لم تسجّل المنصات أي نقرة" }
    : { en: `${t.clicks} link ${t.clicks === 1 ? "click" : "clicks"}`,
      ar: `عدد النقرات على الروابط: ${t.clicks}` };

const enquiries = (r: Reported): Words => r.enquiries === undefined ? {
  en: "Enquiries: not measurable yet. We only know the enquiries you tell "
    + "us about; send us the number you counted and we will add it.",
  ar: "الاستفسارات: لا يمكن قياسها بعد، فنحن لا نعرف إلا ما تخبروننا به؛ "
    + "أرسلوا لنا العدد الذي سجلتموه ونضيفه." } : {
  en: `What you told us: ${r.enquiries} `
    + `${r.enquiries === 1 ? "enquiry" : "enquiries"}.`,
  ar: `ما أخبرتمونا به: عدد الاستفسارات ${r.enquiries}.` };

/** The report: posted, recorded by the platforms, told by the client. */
export function roiReport(g: Range, t: Totals, c: Change,
  rep: Reported): Words {
  const r = reach(t, c), k = clicks(t), q = enquiries(rep);
  return {
    en: `Your report for ${g.from} to ${g.to}. What we posted: ${t.posts} `
      + `${t.posts === 1 ? "post" : "posts"}. What the platforms `
      + `recorded: ${r.en}; ${t.engagements} `
      + `${t.engagements === 1 ? "engagement" : "engagements"}; `
      + `${k.en}. ${q.en} These are counts of activity, not money `
      + "earned, and they cannot show that a post caused an enquiry.",
    ar: `تقريركم عن الفترة من ${g.from} إلى ${g.to}. `
      + `ما نشرناه: عدد المنشورات ${t.posts}. ما سجّلته المنصات: `
      + `${r.ar}؛ عدد التفاعلات: ${t.engagements}؛ ${k.ar}. ${q.ar} `
      + "هذه أعداد للنشاط وليست مبالغ محصّلة، ولا تثبت أن منشوراً بعينه "
      + "جلب استفساراً." };
}
