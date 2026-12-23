// The datasets about clients and orders. Money in dirhams is not
// shown while prices are parked (LEDGER 4qq): only counts and states.
import type { Dataset, Cell, Kpi, Table } from "./model";
import { col, l } from "./model";
import type { Facts } from "./facts";
import { STAGES } from "./facts";
import { costKindL, orderStateL, runStateL, serviceL, severityL, stageL,
  supportKindL, supportStateL, waitedL, yesNo }
  from "./words";

export const table = (id: string, en: string, ar: string,
  columns: Table["columns"], rows: Cell[][], extra: Partial<Table> = {}):
  Table => ({ id, title: l(en, ar), columns, rows, ...extra });
export const kpi = (id: string, en: string, ar: string, value: Cell,
  kind: Kpi["kind"] = "int", tone: Kpi["tone"] = "plain"): Kpi =>
  ({ id, label: l(en, ar), value, kind, tone });
export const sum = (xs: number[]) => xs.reduce((a, b) => a + b, 0);
export const group = <T>(xs: T[], key: (x: T) => string):
  Map<string, T[]> => {
  const m = new Map<string, T[]>();
  for (const x of xs) m.set(key(x), [...(m.get(key(x)) ?? []), x]);
  return m;
};
export const sorted = <T>(m: Map<string, T[]>) =>
  [...m.entries()].sort((a, b) => a[0].localeCompare(b[0]));
const age = (now: string, at: string) =>
  Math.max(0, Math.floor((Date.parse(now) - Date.parse(at)) / 86_400_000));

function alarmRows(x: Facts): Cell[][] {
  const h = (x.health?.alerts ?? []).map((a): Cell[] => [a.rule,
    severityL(a.severity), a.client, a.message, a.raisedAt,
    age(x.asOf, a.raisedAt)]);
  const s = x.standing.filter((r) => r.openAlarms > 0).map((r): Cell[] =>
    ["standing", severityL("warn"), r.client, `${r.openAlarms}`, "",
      r.oldestDays]);
  return [...h, ...s];
}

export function overview(x: Facts): Dataset {
  const alarms = alarmRows(x);
  const run = x.health?.snapshot.runs;
  const stageRows = STAGES.map((s) => [stageL(s),
    x.clients.filter((c) => c.stage === s).length]);
  const first = x.firstShot?.report;
  const rules = x.rules.filter((r) => r.cls === "rule");
  const enforced = rules.filter((r) => r.grade === "enforced").length;
  return { subject: "overview", asOf: x.asOf,
    title: l("Overview", "نظرة عامة"),
    lead: l("The whole business and app in one look.",
      "الأعمال والتطبيق كاملين في نظرة واحدة."),
    kpis: [kpi("clients", "Clients", "العملاء", x.clients.length),
      kpi("orders", "Orders", "الطلبات", x.orders.length),
      kpi("paid", "Orders paid", "طلبات مدفوعة",
        x.orders.filter((o) => o.state === "paid").length),
      kpi("alarms", "Open alarms", "إنذارات مفتوحة", alarms.length, "int",
        alarms.length > 0 ? "warn" : "good"),
      kpi("running", "Jobs running", "مهام قيد التنفيذ",
        run ? run.running : null),
      kpi("failing", "Jobs failing", "مهام متعثّرة", run ? run.failed : null,
        "int", run && run.failed > 0 ? "bad" : "plain"),
      kpi("spend", "Agent spend", "كلفة الوكلاء",
        sum(x.runs.map((r) => r.costMicros)), "usd"),
      kpi("shot", "First-shot rate", "نسبة النجاح من المحاولة الأولى",
        first && first.assets > 0 ? first.share : null, "pct"),
      kpi("rules", "Rules enforced", "قواعد مُطبَّقة",
        `${enforced} / ${rules.length}`, "text")],
    tables: [
      table("stages", "Clients by stage", "العملاء حسب المرحلة",
        [col("stage", "Stage", "المرحلة"),
          col("clients", "Clients", "العملاء", "int")], stageRows),
      table("alarms", "Alarms", "الإنذارات",
        [col("rule", "Rule", "القاعدة"),
          col("severity", "Severity", "الخطورة"),
          col("client", "Client", "العميل"),
          col("message", "What", "التفاصيل"),
          col("at", "Raised", "وقت الإنذار", "date"),
          col("age", "Days open", "أيام مفتوح", "int")], alarms),
    ] };
}

export function clients(x: Facts): Dataset {
  const rows = x.clients.map((c): Cell[] => [c.client, c.nameEn, c.nameAr,
    c.sector, stageL(c.stage), c.documents,
    c.waitingFor.client, c.waitingFor.operator, c.lastAct?.at ?? null,
    c.lastAct?.kind ?? null]);
  return { subject: "clients", asOf: x.asOf,
    title: l("Clients", "العملاء"),
    lead: l("Every client, its stage and what waits.",
      "كل عميل ومرحلته وما ينتظر."),
    kpis: [kpi("n", "Clients", "العملاء", x.clients.length),
      kpi("wc", "Waiting on clients", "بانتظار العملاء",
        sum(x.clients.map((c) => c.waitingFor.client))),
      kpi("wo", "Waiting on the agency", "بانتظار الوكالة",
        sum(x.clients.map((c) => c.waitingFor.operator)))],
    tables: [table("clients", "Clients", "العملاء",
      [col("id", "Id", "المعرّف"), col("en", "Name", "الاسم"),
        col("ar", "Name (Arabic)", "الاسم بالعربية"),
        col("sector", "Sector", "القطاع"), col("stage", "Stage", "المرحلة"),
        col("docs", "Documents", "المستندات", "int"),
        col("wc", "Waiting: client", "بانتظار العميل", "int"),
        col("wo", "Waiting: agency", "بانتظار الوكالة", "int"),
        col("at", "Last act", "آخر إجراء", "date"),
        col("kind", "Kind", "النوع")], rows,
      { links: x.clients.map((c) => `/owner/clients/${c.client}`) })] };
}

export function client(x: Facts, id: string): Dataset | null {
  const v = x.views[id];
  if (!v) return null;
  const mine = x.runs.filter((r) => r.client === id);
  const byAgent = [...new Set(mine.map((r) => r.agent))].sort().map((a) => {
    const rs = mine.filter((r) => r.agent === a);
    return [a, rs.length, sum(rs.map((r) => r.costMicros))] as Cell[];
  });
  return { subject: "client", asOf: x.asOf,
    title: l(v.nameEn, v.nameAr || v.nameEn),
    lead: l(`Client ${id} · ${v.sector}`, `العميل ${id} · ${v.sector}`),
    kpis: [kpi("docs", "Documents", "المستندات", v.documents.length),
      kpi("tasks", "Tasks", "المهام", v.tasks.length),
      kpi("wait", "Waiting", "بانتظار", v.waiting.length),
      kpi("cost", "Agent spend", "كلفة الوكلاء",
        sum(mine.map((r) => r.costMicros)), "usd")],
    tables: [
      table("docs", "Documents", "المستندات",
        [col("name", "Document", "المستند"),
          col("version", "Version", "الإصدار", "int"),
          col("status", "Status", "الحالة"), col("stage", "Stage", "المرحلة"),
          col("author", "Author", "المعدّ"), col("date", "Date", "التاريخ"),
          col("released", "Released", "صدر")],
        v.documents.map((d): Cell[] => [d.name, d.version, d.status,
          stageL(d.stage), d.author, d.date,
          yesNo(d.released)])),
      table("orders", "Orders and what each cost", "الطلبات وكلفة كل منها",
        [col("id", "Order", "الطلب"), col("svc", "Service", "الخدمة"),
          col("st", "Payment", "الدفع"), col("stage", "Work stage",
            "مرحلة العمل"), col("n", "Cost lines", "بنود الكلفة", "int"),
          col("c", "Cost", "الكلفة", "usd")],
        x.orders.filter((o) => o.client === id).map((o): Cell[] => {
          const cs = x.costs.filter((c) => c.order === o.id);
          return [o.id, serviceL(o.service), orderStateL(o.state),
            stageL(o.stage ?? ""), cs.length,
            sum(cs.map((c) => c.costMicros))];
        }),
        { links: x.orders.filter((o) => o.client === id)
          .map((o) => `/owner/orders/${o.id}`) }),
      table("reviews", "Reviews of its documents", "مراجعات مستنداته",
        [col("doc", "Document", "المستند"), col("by", "By", "بواسطة"),
          col("verdict", "Verdict", "الحكم"), col("note", "Note", "الملاحظة")],
        v.documents.flatMap((d) => d.reviews.map((r): Cell[] =>
          [d.name, r.by, r.verdict, r.note ?? null]))),
      table("tickets", "Help requests and complaints", "طلبات المساعدة "
        + "والشكاوى", [col("at", "When", "متى", "date"),
        col("kind", "Kind", "النوع"), col("w", "Words", "الكلمات"),
        col("st", "State", "الحالة")],
      x.support.filter((t) => t.client === id).map((t): Cell[] =>
        [t.at, supportKindL(t.kind), t.subject, supportStateL(t.state)])),
      table("waiting", "What waits", "ما ينتظر",
        [col("for", "For", "لمن"), col("what", "What", "ماذا"),
          col("why", "Why", "السبب")],
        v.waiting.map((w): Cell[] => [w.for, w.what, w.why])),
      table("agents", "Agent seats on this client", "مقاعد الوكلاء",
        [col("agent", "Agent", "الوكيل"), col("runs", "Runs", "التشغيلات",
          "int"), col("cost", "Cost", "الكلفة", "usd")], byAgent),
      table("history", "History", "السجل",
        [col("at", "When", "متى", "date"), col("kind", "What", "ماذا"),
          col("who", "By", "بواسطة")],
        v.audit.map((a): Cell[] => [a.at, a.kind, a.who])),
    ] };
}

export function orders(x: Facts): Dataset {
  const by = (s: string) => x.orders.filter((o) => o.state === s).length;
  const stage = (o: Facts["orders"][number]) => stageL(o.stage
    ?? x.clients.find((r) => r.client === o.client)?.stage ?? "");
  const rows = x.orders.map((o): Cell[] => [o.id, o.client, o.tier,
    serviceL(o.service), o.start, o.end, orderStateL(o.state),
    stage(o)]);
  return { subject: "orders", asOf: x.asOf,
    title: l("Orders", "الطلبات"),
    lead: l("Every order and its state. Amounts stay hidden while "
      + "prices are parked.", "كل طلب وحالته. تبقى المبالغ مخفية "
      + "ما دامت الأسعار معلّقة."),
    kpis: [kpi("n", "Orders", "الطلبات", x.orders.length),
      kpi("paid", "Paid", "مدفوعة", by("paid")),
      kpi("await", "Awaiting payment", "بانتظار الدفع",
        by("awaiting-payment")),
      kpi("failed", "Payment failed", "تعذّر الدفع", by("payment-failed"),
        "int", by("payment-failed") > 0 ? "bad" : "plain")],
    tables: [table("orders", "Orders", "الطلبات",
      [col("id", "Order", "الطلب"), col("client", "Client", "العميل"),
        col("tier", "Tier", "الباقة"), col("service", "Service", "الخدمة"),
        col("start", "From", "من"), col("end", "To", "إلى"),
        col("state", "Payment", "الدفع"),
        col("stage", "Work stage", "مرحلة العمل")], rows,
      { links: x.orders.map((o) => `/owner/orders/${o.id}`) }),
    waitsTable(x)] };
}

const waitsTable = (x: Facts) => table("waits", "Waiting", "بالانتظار",
  [col("client", "Client", "العميل"), col("id", "Order", "الطلب"),
    col("step", "Step", "الخطوة"), col("who", "Waiting", "بالانتظار"),
    col("why", "Why held", "سبب التعليق"),
    col("at", "Since", "منذ", "date")],
  (x.waits ?? []).map((w): Cell[] => [w.client, w.order, w.step, waitedL(w.who),
    w.why, w.since]));

export function order(x: Facts, id: string): Dataset | null {
  const o = x.orders.find((r) => r.id === id);
  if (!o) return null;
  const ts = x.tasks.filter((t) => t.client === o.client);
  const runs = x.runs.filter((r) => r.client === o.client);
  const line = STAGES.flatMap((s) => {
    const mine = ts.filter((t) => t.stage === s);
    if (mine.length === 0) return [];
    const at = mine.map((t) => t.createdAt).sort();
    return [[stageL(s), at[0]!, at.at(-1)!, mine.length,
      mine.filter((t) => t.state === "done").length,
      mine.filter((t) => t.blockedReason).length] as Cell[]];
  });
  const retried = (t: { id: string }) =>
    Math.max(0, runs.filter((r) => r.task === t.id).length - 1);
  const steps = ts.map((t): Cell[] => [stageL(t.stage), t.agent, t.step,
    runStateL(t.state), t.startedAt ?? null, t.endedAt ?? null,
    retried(t), t.refused, t.costMicros]);
  const lines = x.costs.filter((c) => c.order === id);
  const held = ts.filter((t) => t.blockedReason).map((t): Cell[] =>
    [t.agent, t.step, t.blockedReason ?? "", t.createdAt]);
  const waits = (x.views[o.client]?.waiting ?? []).map((w): Cell[] =>
    [w.for, w.what, w.why]);
  return { subject: "order", asOf: x.asOf, title: l(`Order ${o.id}`,
    `الطلب ${o.id}`), lead: l(`${o.client} · ${o.tier} · ${o.start} → `
    + `${o.end}`, `${o.client} · ${o.tier} · ${o.start} ← ${o.end}`),
  kpis: [kpi("state", "State", "الحالة", orderStateL(o.state), "text"),
    kpi("steps", "Steps", "الخطوات", ts.length),
    kpi("retries", "Retries", "إعادات", sum(ts.map(retried)), "int",
      sum(ts.map(retried)) > 0 ? "warn" : "plain"),
    kpi("paid", "Paid calls and fees", "النداءات والرسوم المدفوعة",
      sum(lines.map((c) => c.costMicros)), "usd"),
    kpi("held", "Held steps", "خطوات معلّقة", held.length, "int",
      held.length > 0 ? "warn" : "plain")],
  tables: [
    table("timeline", "Stage timeline", "الخط الزمني للمراحل",
      [col("stage", "Stage", "المرحلة"),
        col("from", "First step", "أول خطوة", "date"),
        col("to", "Last step", "آخر خطوة", "date"),
        col("n", "Steps", "الخطوات", "int"),
        col("done", "Done", "مكتملة", "int"),
        col("held", "Held", "معلّقة", "int")], line),
    table("steps", "Steps", "الخطوات",
      [col("stage", "Stage", "المرحلة"), col("agent", "Agent", "الوكيل"),
        col("step", "Step", "الخطوة"), col("state", "State", "الحالة"),
        col("start", "Started", "بدأت", "date"),
        col("end", "Ended", "انتهت", "date"),
        col("retries", "Retries", "إعادات", "int"),
        col("refused", "Refused calls", "نداءات مرفوضة", "int"),
        col("cost", "Cost", "الكلفة", "usd")], steps),
    table("lines", "Cost lines", "بنود الكلفة",
      [col("day", "Day", "اليوم"), col("p", "Provider", "المزوّد"),
        col("k", "For", "المقابل"), col("c", "Cost", "الكلفة", "usd")],
      lines.map((c): Cell[] => [c.day, c.provider, costKindL(c.kind),
        c.costMicros])),
    table("waits", "Waits", "الانتظار",
      [col("for", "For", "لمن"), col("what", "What", "ماذا"),
        col("why", "Why", "السبب")], waits),
    table("triage", "Triage records", "سجلات الفرز",
      [col("agent", "Agent", "الوكيل"), col("step", "Step", "الخطوة"),
        col("why", "Why held", "سبب التعليق"),
        col("at", "Since", "منذ", "date")], held),
  ] };
}
