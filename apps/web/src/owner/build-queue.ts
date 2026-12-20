// The support entries, the owner's decision queue and the operations
// inbox, as three tables of the support view (LEDGER 4rm, 4td). Read
// only: the seats answer and the owner decides elsewhere.
import type { Cell, Kpi, Table } from "./model";
import { col, l } from "./model";
import type { Facts } from "./facts";
import { kpi, table } from "./build-core";

const TOPIC: Record<string, ReturnType<typeof l>> = {
  complaint: l("Complaint", "شكوى"), payment: l("Payment", "الدفع"),
  delivery: l("Delivery", "التسليم"), account: l("Account", "الحساب"),
  other: l("Other", "أخرى") };
const STANDS: Record<string, ReturnType<typeof l>> = {
  open: l("Waiting for its seat", "بانتظار المختص"),
  answered: l("Answered", "تمت الإجابة"),
  owner: l("With the owner", "عند المالك") };
const KIND: Record<string, ReturnType<typeof l>> = {
  "operator-advice": l("Advice", "إشعار"),
  "failure-notice": l("Failure", "إخفاق"),
  "to-read": l("To read", "للقراءة"), "to-release": l("To release", "للإفراج"),
  "to-approve": l("To approve", "للاعتماد") };
const word = (m: Record<string, ReturnType<typeof l>>, k: string) =>
  m[k] ?? l(k, k);
const newest = <T extends { at: string }>(xs: T[]) =>
  [...xs].sort((a, b) => b.at.localeCompare(a.at));
const nameOf = (x: Facts, c: string) => {
  const r = x.clients.find((y) => y.client === c);
  return r ? l(r.nameEn, r.nameAr || r.nameEn) : c;
};

export function queueKpis(x: Facts): Kpi[] {
  const open = x.decisions.filter((d) => d.state === "open").length;
  return [kpi("decisions", "Waiting for the owner", "بانتظار قرار المالك",
    open, "int", open > 0 ? "warn" : "good"),
  kpi("inbox", "Unread in operations", "غير مقروء في العمليات",
    x.inbox.filter((i) => !i.read).length)];
}

export function queueTables(x: Facts): Table[] {
  const decisions = newest(x.decisions).map((d): Cell[] => [d.at,
    nameOf(x, d.client), word(TOPIC, d.topic), d.subject, d.promisedDays,
    d.state === "open" ? l("Open", "مفتوح") : l("Decided", "تم القرار")]);
  const entries = newest(x.entries).map((e): Cell[] => [e.at,
    nameOf(x, e.client), word(TOPIC, e.topic), e.seat, e.subject,
    word(STANDS, e.stands)]);
  const inbox = newest(x.inbox).map((i): Cell[] => [i.at,
    nameOf(x, i.client), word(KIND, i.kind), i.refersTo,
    i.read ? l("Read", "مقروء") : l("Unread", "غير مقروء")]);
  return [
    table("decisions", "The owner's decision queue", "قائمة قرارات المالك",
      [col("at", "Filed", "وقت الإيداع", "date"),
        col("client", "Client", "العميل"), col("topic", "About", "الموضوع"),
        col("what", "What they wrote", "ما كتبوه"),
        col("days", "Working days promised", "أيام العمل الموعودة", "int"),
        col("state", "State", "الحالة")], decisions,
      { note: l("A refund, a change of price or an exception: the client "
        + "has been told management decides.", "استرداد أو تغيير سعر أو "
        + "استثناء: أُبلغ العميل بأن الإدارة تقرر.") }),
    table("support-entries", "Support form entries", "رسائل نموذج الدعم",
      [col("at", "Received", "وقت الاستلام", "date"),
        col("client", "Client", "العميل"), col("topic", "About", "الموضوع"),
        col("seat", "Seat", "المختص"),
        col("what", "What they wrote", "ما كتبوه"),
        col("stands", "Where it stands", "حالتها")], entries),
    table("inbox", "Operations inbox", "صندوق العمليات",
      [col("at", "Received", "وقت الاستلام", "date"),
        col("client", "Client", "العميل"), col("kind", "Kind", "النوع"),
        col("about", "About", "بخصوص"), col("state", "State", "الحالة")],
      inbox)];
}
