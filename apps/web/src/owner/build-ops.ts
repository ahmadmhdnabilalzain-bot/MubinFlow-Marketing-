// The datasets about the machine: health, costs, quality, standing,
// the agent seats and the state of the rules.
import type { Cell, Dataset } from "./model";
import { col, l } from "./model";
import type { Facts } from "./facts";
import { kpi, table } from "./build-core";
import { gradeL, severityL, shotL, standingL, yesNo }
  from "./words";

const sum = (xs: number[]) => xs.reduce((a, b) => a + b, 0);
const group = <T>(xs: T[], key: (x: T) => string): Map<string, T[]> => {
  const m = new Map<string, T[]>();
  for (const x of xs) m.set(key(x), [...(m.get(key(x)) ?? []), x]);
  return m;
};
const sorted = <T>(m: Map<string, T[]>) =>
  [...m.entries()].sort((a, b) => a[0].localeCompare(b[0]));

export function health(x: Facts): Dataset {
  const h = x.health;
  const s = h?.snapshot;
  const none = l("Health is not joined to a source yet.",
    "لم يُربط مصدر الصحة بعد.");
  return { subject: "health", asOf: x.asOf,
    title: l("Health", "الصحة"),
    lead: l("Jobs running, waiting and failing, and the queue.",
      "المهام الجارية والمنتظرة والمتعثّرة، وقائمة الانتظار."),
    kpis: s ? [kpi("run", "Running", "قيد التنفيذ", s.runs.running),
      kpi("wait", "Waiting", "بالانتظار", s.runs.waiting),
      kpi("fail", "Failing", "متعثّرة", s.runs.failed, "int",
        s.runs.failed > 0 ? "bad" : "good"),
      kpi("held", "Held", "معلّقة", s.runs.held),
      kpi("hour", "Failed in the last hour", "تعثّرت في الساعة الأخيرة",
        s.lastHour.failed, "int", s.lastHour.failed > 0 ? "bad" : "plain"),
    ] : [],
    tables: !s ? [table("none", "Health", "الصحة", [col("n", "Note",
      "ملاحظة")], [[none]])] : [
      table("queue", "Queue", "قائمة الانتظار",
        [col("kind", "Kind", "النوع"), col("depth", "Waiting", "منتظرة",
          "int"), col("since", "Oldest since", "الأقدم منذ", "date"),
        col("bound", "Bound (min)", "الحد (دقيقة)", "int"),
        col("person", "A person waits", "شخص ينتظر")],
        s.queue.map((q): Cell[] => [q.kind, q.depth, q.oldestSince,
          q.boundMs === null ? null : Math.round(q.boundMs / 60000),
          yesNo(q.personFacing)])),
      table("failures", "Failures, last day", "الإخفاقات، آخر يوم",
        [col("at", "When", "متى", "date"), col("client", "Client",
          "العميل"), col("unit", "Unit", "الوحدة"),
        col("kind", "Kind", "النوع"), col("cause", "Cause", "السبب")],
        s.failures.map((f): Cell[] => [f.at, f.client, f.unit, f.kind,
          f.cause])),
      table("alerts", "Alerts", "التنبيهات",
        [col("rule", "Rule", "القاعدة"), col("sev", "Severity", "الخطورة"),
          col("client", "Client", "العميل"), col("msg", "What", "التفاصيل"),
          col("at", "Raised", "وقت التنبيه", "date")],
        (h?.alerts ?? []).map((a): Cell[] => [a.rule,
          severityL(a.severity), a.client, a.message, a.raisedAt])),
      table("vendors", "Vendors", "المزوّدون",
        [col("v", "Vendor", "المزوّد"),
          col("m", "Used this minute", "المستخدم هذه الدقيقة", "int"),
          col("ml", "Minute limit", "حد الدقيقة", "int"),
          col("d", "Used today", "المستخدم اليوم", "int"),
          col("dl", "Day limit", "حد اليوم", "int"),
          col("r", "Slowed until", "مُبطَّأ حتى", "date")],
        s.vendors.map((v): Cell[] => [v.vendor, v.minute.used,
          v.minute.limit, v.day.used, v.day.limit, v.refusedUntil])),
    ] };
}

export function costs(x: Facts): Dataset {
  const total = sum(x.runs.map((r) => r.costMicros));
  const byOrder = sorted(group(x.costs, (c) => c.order ?? ""))
    .map(([o, cs]): Cell[] => [o === "" ? l("Unassigned", "غير مُسنَد") : o,
      cs.length, sum(cs.map((c) => c.costMicros))]);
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
      kpi("runs", "Runs", "التشغيلات", x.runs.length),
      kpi("waste", "Waste", "الهدر", wasted, "usd",
        wasted > 0 ? "warn" : "plain")],
    tables: [
      table("order", "By order", "حسب الطلب", [col("o", "Order", "الطلب"),
        col("n", "Entries", "القيود", "int"), col("c", "Cost", "الكلفة",
          "usd")], byOrder),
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

const PASS = /pass|approv|accept|clear|ok/i;

export function quality(x: Facts): Dataset {
  const ids = new Set(x.clients.map((c) => c.client));
  const docs = Object.entries(x.views).filter(([c]) => ids.has(c))
    .flatMap(([c, v]) => v.documents.map((d) => ({ ...d, client: c })));
  const reviews = docs.flatMap((d) => d.reviews.map((r) => ({ ...r,
    doc: d })));
  const gates = sorted(group(reviews, (r) => r.by))
    .map(([by, rs]): Cell[] => [by, rs.length,
      rs.filter((r) => PASS.test(r.verdict)).length,
      rs.length ? rs.filter((r) => PASS.test(r.verdict)).length
        / rs.length : null]);
  const judge = sorted(group(reviews, (r) => `${r.by}|${r.verdict}`))
    .map(([k, rs]): Cell[] => [k.split("|")[0]!, k.split("|")[1]!,
      rs.length]);
  const held = docs.filter((d) => !d.released
    && d.reviews.some((r) => !PASS.test(r.verdict)))
    .flatMap((d) => d.reviews.filter((r) => !PASS.test(r.verdict))
      .map((r): Cell[] => [d.client, d.name, d.status, r.by, r.verdict,
        r.note ?? null]));
  const f = x.firstShot;
  const rate = (rows: Record<string, { assets: number; firstShot: number;
    share: number; wasteMicros: number; status: string }>) =>
    Object.entries(rows).sort((a, b) => a[0].localeCompare(b[0]))
      .map(([k, r]): Cell[] => [k, r.assets, r.firstShot, r.share,
        r.wasteMicros, shotL(r.status)]);
  const cols = (a: string, b: string) => [col("k", a, b),
    col("n", "Assets", "الأصول", "int"),
    col("u", "First shot", "من المحاولة الأولى", "int"),
    col("s", "Rate", "النسبة", "pct"),
    col("w", "Waste", "الهدر", "usd"), col("t", "State", "الحالة")];
  const pass = reviews.filter((r) => PASS.test(r.verdict)).length;
  return { subject: "quality", asOf: x.asOf,
    title: l("Quality", "الجودة"),
    lead: l("Gate pass rates, judge outcomes, first shot and held work.",
      "نسب اجتياز البوابات ونتائج المحكّمين والمحاولة الأولى والأعمال "
      + "المعلّقة."),
    kpis: [kpi("rev", "Reviews", "المراجعات", reviews.length),
      kpi("pass", "Pass rate", "نسبة الاجتياز",
        reviews.length ? pass / reviews.length : null, "pct"),
      kpi("shot", "First-shot rate", "نسبة المحاولة الأولى",
        f && f.report.assets > 0 ? f.report.share : null, "pct",
        f?.report.status === "alarm" ? "bad" : "plain"),
      kpi("aim", "Aim", "الهدف", f?.aim ?? null, "pct"),
      kpi("held", "Held pieces", "قطع معلّقة", held.length, "int",
        held.length > 0 ? "warn" : "plain")],
    tables: [
      table("gates", "Gate pass rates", "نسب اجتياز البوابات",
        [col("by", "Reviewer", "المراجع"), col("n", "Reviews",
          "المراجعات", "int"), col("p", "Passed", "اجتازت", "int"),
        col("r", "Rate", "النسبة", "pct")], gates),
      table("judge", "Judge outcomes", "نتائج المحكّمين",
        [col("by", "Reviewer", "المراجع"), col("v", "Verdict", "الحكم"),
          col("n", "Count", "العدد", "int")], judge),
      table("agent", "First shot by agent", "المحاولة الأولى حسب الوكيل",
        cols("Agent", "الوكيل"), rate(f?.report.byAgent ?? {})),
      table("service", "First shot by service",
        "المحاولة الأولى حسب الخدمة", cols("Service", "الخدمة"),
        rate(f?.report.byService ?? {})),
      table("held", "Held concepts and why", "المفاهيم المعلّقة وسببها",
        [col("c", "Client", "العميل"), col("d", "Document", "المستند"),
          col("s", "Status", "الحالة"), col("by", "Reviewer", "المراجع"),
          col("v", "Verdict", "الحكم"), col("n", "Why", "السبب")], held),
    ] };
}

export function standing(x: Facts): Dataset {
  const rows = x.standing.map((r): Cell[] => [r.client, r.nameEn,
    standingL(r.standing), r.targets.length,
    r.targets.filter((t) => t.standing === "behind").length,
    r.openAlarms, r.oldestDays, r.escalated]);
  return { subject: "standing", asOf: x.asOf,
    title: l("Standing", "الموقف"),
    lead: l("Each client against its targets, with open alarms and "
      + "their age.", "كل عميل مقابل أهدافه، مع الإنذارات المفتوحة "
      + "وعمرها."),
    kpis: [kpi("behind", "Clients behind", "عملاء متأخرون",
      x.standing.filter((r) => r.standing === "behind").length, "int",
      x.standing.some((r) => r.standing === "behind") ? "bad" : "good"),
    kpi("alarms", "Open alarms", "إنذارات مفتوحة",
      sum(x.standing.map((r) => r.openAlarms))),
    kpi("old", "Oldest alarm (days)", "أقدم إنذار (أيام)",
      Math.max(0, ...x.standing.map((r) => r.oldestDays)))],
    tables: [table("standing", "Standing", "الموقف",
      [col("id", "Client", "العميل"), col("n", "Name", "الاسم"),
        col("s", "Standing", "الموقف"),
        col("t", "Targets", "الأهداف", "int"),
        col("b", "Behind", "متأخرة", "int"),
        col("a", "Open alarms", "إنذارات مفتوحة", "int"),
        col("o", "Oldest (days)", "الأقدم (أيام)", "int"),
        col("e", "Escalated", "مُصعَّدة", "int")], rows,
      { links: x.standing.map((r) => `/owner/clients/${r.client}`) }),
    table("targets", "Targets", "الأهداف",
      [col("c", "Client", "العميل"), col("p", "Platform", "المنصة"),
        col("m", "Measure", "المقياس"), col("s", "Standing", "الموقف"),
        col("d", "Day", "اليوم")],
      x.standing.flatMap((r) => r.targets.map((t): Cell[] => [r.client,
        t.platform, t.measure, standingL(t.standing), t.day])))] };
}

export function agents(x: Facts): Dataset {
  const rows = x.agents.map((a): Cell[] => {
    const rs = x.runs.filter((r) => r.agent === a);
    const ts = x.tasks.filter((t) => t.agent === a);
    return [a, ts.length, rs.length, rs.filter((r) => r.failed).length,
      ts.filter((t) => t.blockedReason).length,
      sum(ts.map((t) => t.refused)), sum(rs.map((r) => r.costMicros))];
  });
  const idle = rows.filter((r) => r[2] === 0).length;
  return { subject: "agents", asOf: x.asOf, title: l("Agents", "الوكلاء"),
    lead: l("The seats of the agency: work done and failures.",
      "مقاعد الوكالة: العمل المنجز والإخفاقات."),
    kpis: [kpi("seats", "Seats", "المقاعد", x.agents.length),
      kpi("idle", "Seats with no runs", "مقاعد بلا تشغيل", idle),
      kpi("fail", "Failed runs", "تشغيلات متعثّرة",
        x.runs.filter((r) => r.failed).length, "int",
        x.runs.some((r) => r.failed) ? "warn" : "plain")],
    tables: [table("agents", "Agent seats", "مقاعد الوكلاء",
      [col("a", "Agent", "الوكيل"), col("t", "Tasks", "المهام", "int"),
        col("r", "Runs", "التشغيلات", "int"),
        col("f", "Failed runs", "تشغيلات متعثّرة", "int"),
        col("b", "Held tasks", "مهام معلّقة", "int"),
        col("x", "Refused calls", "نداءات مرفوضة", "int"),
        col("c", "Cost", "الكلفة", "usd")], rows)] };
}

export function rules(x: Facts): Dataset {
  const rs = x.rules.filter((r) => r.cls === "rule");
  const n = (g: string) => rs.filter((r) => r.grade === g).length;
  const order = ["missing", "conflict", "text only", "partial",
    "enforced"];
  const rows = [...rs].sort((a, b) => order.indexOf(a.grade)
    - order.indexOf(b.grade) || a.id.localeCompare(b.id));
  return { subject: "rules", asOf: x.asOf,
    title: l("Rules", "القواعد"),
    lead: l("The owner's rules and whether a check enforces each.",
      "قواعد المالك وهل يفرضها فحص."),
    kpis: [kpi("all", "Rules", "القواعد", rs.length),
      kpi("enf", "Enforced", "مُطبَّقة", n("enforced"), "int", "good"),
      kpi("par", "Partial", "جزئية", n("partial"), "int",
        n("partial") > 0 ? "warn" : "plain"),
      kpi("txt", "Text only", "نص فقط", n("text only"), "int",
        n("text only") > 0 ? "warn" : "plain"),
      kpi("mis", "Missing", "غير موجودة", n("missing"), "int",
        n("missing") > 0 ? "bad" : "plain")],
    tables: [table("rules", "Rules", "القواعد",
      [col("id", "Entry", "البند"), col("t", "Rule", "القاعدة"),
        col("g", "State", "الحالة"), col("e", "Evidence", "الدليل")],
      rows.map((r): Cell[] => [r.id, r.title, gradeL(r.grade),
        r.evidence[0] ?? null]))] };
}


