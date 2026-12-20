// The costs dataset: what the agents cost, and what each paid call
// cost by order, by service and by provider, read from the usage
// records. No price and no revenue (LEDGER 4qq, 4ro).
import type { Cell, Dataset } from "./model";
import { col, l } from "./model";
import type { Facts } from "./facts";
import { group, kpi, sorted, sum, table } from "./build-core";
import { serviceL } from "./words";

/** What each paid call cost, by order and by service, read from the
 * usage records (cost entries). An entry with no order, or an order
 * with no service, is shown as such, never guessed. */
function usage(x: Facts) {
  const of = new Map(x.orders.map((o) => [o.id, o]));
  const svc = (c: Facts["costs"][number]) =>
    c.order ? (of.get(c.order)?.service ?? null) : null;
  const byOrder = sorted(group(x.costs, (c) => c.order ?? ""))
    .map(([o, cs]): Cell[] => [o === "" ? l("Unassigned", "غير مُسنَد")
      : o, cs[0] && of.get(o) ? of.get(o)!.client : null,
    serviceL(cs[0] ? svc(cs[0]) : null), cs.length,
    sum(cs.map((c) => c.costMicros))]);
  const byService = sorted(group(x.costs, (c) => svc(c) ?? ""))
    .map(([k, cs]): Cell[] => [serviceL(k === "" ? null : k),
      new Set(cs.map((c) => c.order ?? "")).size, cs.length,
      sum(cs.map((c) => c.costMicros))]);
  const byProvider = sorted(group(x.costs, (c) => c.provider))
    .map(([p, cs]): Cell[] => [p, cs.length,
      sum(cs.map((c) => c.costMicros))]);
  return { byOrder, byService, byProvider };
}

export function costs(x: Facts): Dataset {
  const total = sum(x.runs.map((r) => r.costMicros));
  const paid = sum(x.costs.map((c) => c.costMicros));
  const { byOrder, byService, byProvider } = usage(x);
  const byAgent = sorted(group(x.runs, (r) => r.agent))
    .map(([a, rs]): Cell[] => [a, rs.length,
      rs.filter((r) => r.failed).length, sum(rs.map((r) => r.costMicros))]);
  const byModel = sorted(group(x.runs, (r) => r.model))
    .map(([m, rs]): Cell[] => [m, rs.length,
      sum(rs.map((r) => r.costMicros))]);
  const byDay = sorted(group(x.runs, (r) => r.day))
    .map(([d, rs]): Cell[] => [d, rs.length,
      sum(rs.map((r) => r.costMicros))]);
  const waste = x.firstShot?.report.wasteByCause ?? {};
  const wasted = sum(Object.values(waste).map((w) => w.micros));
  return { subject: "costs", asOf: x.asOf, title: l("Costs", "الكلف"),
    lead: l("What the agents cost, by order, seat, model and day, and "
      + "what was wasted.", "كلفة الوكلاء حسب الطلب والمقعد والنموذج "
      + "واليوم، وما ذهب هدرًا."),
    kpis: [kpi("total", "Agent spend", "كلفة الوكلاء", total, "usd"),
      kpi("paid", "Paid calls and fees", "النداءات والرسوم المدفوعة",
        paid, "usd"),
      kpi("runs", "Runs", "التشغيلات", x.runs.length),
      kpi("waste", "Waste", "الهدر", wasted, "usd",
        wasted > 0 ? "warn" : "plain")],
    tables: [
      table("service", "By service", "حسب الخدمة",
        [col("s", "Service", "الخدمة"), col("o", "Orders", "الطلبات", "int"),
          col("n", "Entries", "القيود", "int"),
          col("c", "Cost", "الكلفة", "usd")], byService,
        { note: l("From the usage records, costs only. Prices wait until "
          + "every service's real cost is known.",
        "من سجلات الاستخدام، للكلف فقط. تنتظر الأسعار حتى تُعرف "
          + "الكلفة الفعلية لكل خدمة.") }),
      table("order", "By order", "حسب الطلب", [col("o", "Order", "الطلب"),
        col("cl", "Client", "العميل"), col("s", "Service", "الخدمة"),
        col("n", "Entries", "القيود", "int"), col("c", "Cost", "الكلفة",
          "usd")], byOrder),
      table("provider", "By provider (paid calls)",
        "حسب المزوّد (النداءات المدفوعة)",
        [col("p", "Provider", "المزوّد"), col("n", "Calls", "النداءات",
          "int"), col("c", "Cost", "الكلفة", "usd")], byProvider),
      table("agent", "By agent seat", "حسب مقعد الوكيل",
        [col("a", "Agent", "الوكيل"), col("n", "Runs", "التشغيلات", "int"),
          col("f", "Failed", "المتعثّرة", "int"),
          col("c", "Cost", "الكلفة", "usd")], byAgent),
      table("model", "By model", "حسب النموذج", [col("m", "Model",
        "النموذج"), col("n", "Runs", "التشغيلات", "int"),
      col("c", "Cost", "الكلفة", "usd")], byModel),
      table("day", "By day", "حسب اليوم", [col("d", "Day", "اليوم"),
        col("n", "Runs", "التشغيلات", "int"),
        col("c", "Cost", "الكلفة", "usd")], byDay),
      table("waste", "Waste by cause", "الهدر حسب السبب",
        [col("k", "Cause", "السبب"), col("n", "Pieces", "القطع", "int"),
          col("c", "Cost", "الكلفة", "usd")],
        Object.entries(waste).map(([k, w]): Cell[] => [k, w.count,
          w.micros])),
    ] };
}
