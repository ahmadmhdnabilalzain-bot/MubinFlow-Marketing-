// The support view (LEDGER 4rt): every help request and complaint,
// as the `help-ticket` records hold them. The owner also
// gets each one by e-mail; this is the same list, read only.
import type { Cell, Dataset } from "./model";
import { col, l } from "./model";
import type { Facts } from "./facts";
import { kpi, table } from "./build-core";
import { supportKindL, supportStateL } from "./words";
import { queueKpis, queueTables } from "./build-queue";

export function support(x: Facts): Dataset {
  const all = [...x.support].sort((a, b) => b.at.localeCompare(a.at));
  const live = all.filter((s) => s.state !== "closed");
  const names = new Map(x.clients.map((c) => [c.client, c]));
  const rows = all.map((s): Cell[] => [s.at, names.get(s.client)
    ? l(names.get(s.client)!.nameEn, names.get(s.client)!.nameAr
      || names.get(s.client)!.nameEn) : s.client,
  supportKindL(s.kind), s.subject, supportStateL(s.state),
  s.channel]);
  return { subject: "support", asOf: x.asOf,
    title: l("Support", "الدعم"),
    lead: l("Help requests, support entries, the owner's decisions and "
      + "the operations inbox, newest first.", "طلبات المساعدة ورسائل "
      + "الدعم وقرارات المالك وصندوق العمليات، الأحدث أولًا."),
    kpis: [kpi("all", "Entries", "الرسائل", all.length),
      kpi("open", "Not closed", "غير مغلقة", live.length, "int",
        live.length > 0 ? "warn" : "good"),
      kpi("complaints", "Complaints", "الشكاوى",
        all.filter((s) => s.kind === "complaint").length, "int",
        all.some((s) => s.kind === "complaint" && s.state !== "closed")
          ? "bad" : "plain"), ...queueKpis(x)],
    tables: [table("entries", "Entries", "الرسائل",
      [col("at", "Received", "وقت الاستلام", "date"),
        col("client", "Client", "العميل"),
        col("kind", "Kind", "النوع"), col("subject", "Subject", "الموضوع"),
        col("state", "State", "الحالة"),
        col("channel", "Page", "الصفحة")], rows), ...queueTables(x)] };
}
