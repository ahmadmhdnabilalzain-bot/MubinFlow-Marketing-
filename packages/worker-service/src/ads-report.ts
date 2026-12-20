// The month's report of the ads order (LEDGER 4un): the figures from
// the 30 days before we started, set beside the figures of the month,
// platform by platform, with what was spent of what the client approved.
// It reads the figures once, keeps the report, and tells the client in
// plain words. It claims no cause: both columns are what each platform
// reports. A platform with no earlier figures shows none, never a guess.
import {
  addDays, COLL, gulfDate, ORDERS, type AdsOrderRecord, type AdsState,
} from "./ads-core";
import { addRoi, type RoiBlock } from "./ads-roi";
import { queueClientMessage } from "./client-messages";
import type { Words } from "./ads-order-texts";
import type { AdsPlatform, AdsPorts, AdsTotals } from "./ads-ports";
import type { JobEnv, JobRan } from "./jobs";

export const REPORT = "ads-report";
const KEYS = ["reach", "clicks", "results"] as const;
type Key = typeof KEYS[number];

export type Row = { platform: AdsPlatform; before: AdsTotals | null;
  now: AdsTotals;
  /** Whole per cent; null when there is nothing earlier to compare. */
  change: Record<Key, number | null> };
export type MonthReport = { client: string; order: string; from: string;
  to: string; before: { from: string; to: string }; rows: Row[];
  spentAed: number; approvedAed: number; pausedAt: string[];
  madeAt: string;
  /** What the client's own records add: sales and enquiries, in words. */
  roi?: RoiBlock;
  /** When the client was told; absent until then. */
  told?: string };

const pct = (before: number | undefined, now: number): number | null =>
  before === undefined || before <= 0 ? null
    : Math.round((now - before) * 100 / before);

/** The month the report covers is the plan's own: it starts on the
 * plan's first day and runs as long as its longest platform (WLA-04),
 * never the order's period, which begins earlier. */
export const planWindow = (s: AdsState) => ({ start: s.plan!.startDate,
  days: Math.max(...s.plan!.platforms.map((x) => x.days)) });

/** The month's report: the baseline read before the first start (kept
 * in the order's state) beside the month's figures read now. */
export async function monthReport(p: AdsPorts, client: string,
  order: string, s: AdsState, period: { start: string; days: number },
  paused: string[], at: string): Promise<MonthReport> {
  const to = addDays(period.start, period.days - 1);
  const rows: Row[] = [];
  for (const pp of s.plan!.platforms) {
    const x = pp.platform;
    if (!s.launched[x]) continue;
    const now = await p.run.totals(client, order, x, period.start, to);
    const before = s.baseline?.[x] ?? null;
    const change = {} as Row["change"];
    for (const k of KEYS) change[k] = pct(before?.[k], now[k]);
    rows.push({ platform: x, before, now, change });
  }
  return { client, order, from: period.start, to,
    before: s.baselineRange ?? { from: addDays(period.start, -30),
      to: addDays(period.start, -1) }, rows,
    spentAed: rows.reduce((t, r) => t + r.now.spendAed, 0),
    approvedAed: s.money?.totalAed ?? s.plan!.totalAed,
    pausedAt: paused, madeAt: at };
}

const n = (v: number) => String(Math.round(v)).replace(
  /\B(?=(\d{3})+(?!\d))/g, ",");
const NAMES: Record<AdsPlatform, Words> = {
  meta: { en: "Facebook and Instagram", ar: "فيسبوك وإنستغرام" },
  tiktok: { en: "TikTok", ar: "تيك توك" },
  google: { en: "Google", ar: "جوجل" },
  snapchat: { en: "Snapchat", ar: "سناب شات" },
  linkedin: { en: "LinkedIn", ar: "لينكدإن" },
  x: { en: "X", ar: "إكس" },
  pinterest: { en: "Pinterest", ar: "بنترست" } };
const LABEL: Record<Key, Words> = {
  reach: { en: "people reached", ar: "وصلنا إلى" },
  clicks: { en: "clicks", ar: "نقرات" },
  results: { en: "results", ar: "نتائج" } };

function delta(c: number | null, lang: "en" | "ar"): string {
  if (c === null) return lang === "en" ? "new" : "جديد";
  const up = c >= 0;
  return lang === "en" ? `${up ? "up" : "down"} ${Math.abs(c)}%`
    : `${up ? "ارتفاع" : "انخفاض"} ${Math.abs(c)}%`;
}

function rowLine(r: Row, lang: "en" | "ar"): string {
  const bits = KEYS.map((k) => {
    const was = r.before ? n(r.before[k]) : "-";
    return `${n(r.now[k])} ${LABEL[k][lang]} (${lang === "en" ? "before"
      : "قبل"} ${was}; ${delta(r.before ? r.change[k] : null, lang)})`;
  });
  return `${NAMES[r.platform][lang]}: ${bits.join(lang === "en" ? ", "
    : "، ")}.`;
}

/** The report as the client reads it: plain, in both languages. */
export function reportWords(r: MonthReport): Words {
  const lines = (l: "en" | "ar") => r.rows.map((x) => rowLine(x, l))
    .join(" ");
  const gap = r.rows.some((x) => x.before === null);
  return {
    en: `Your first month of ads is complete (${r.from} to ${r.to}). `
      + `Spent AED ${n(r.spentAed)} of the AED ${n(r.approvedAed)} you `
      + `approved. This month beside the 30 days before we started: `
      + `${lines("en")}${gap ? " Where earlier figures are missing, we "
        + "show none." : ""} These are the figures each platform reports.`
      + (r.roi?.words.en ?? ""),
    ar: `اكتمل شهركم الأول من الإعلانات (${r.from} إلى ${r.to}). صُرف `
      + `${n(r.spentAed)} درهماً من ${n(r.approvedAed)} درهماً التي `
      + `وافقتم عليها. هذا الشهر مقابل الثلاثين يوماً قبل أن نبدأ: `
      + `${lines("ar")}${gap ? " حيث تغيب أرقام سابقة لا نعرض شيئاً."
        : ""} هذه الأرقام كما تعلنها كل منصة.` + (r.roi?.words.ar ?? "") };
}

/** Makes each due report once. It is due the day after the month ends;
 * the record keeps it, so the figures are read once and the client is
 * told once. A read that fails leaves no record: the next pass tries. */
export async function adsReportJobs(e: JobEnv, p: AdsPorts, client: string,
  at: string): Promise<JobRan[]> {
  const out: JobRan[] = [];
  for (const order of await p.order.orders(client)) {
    const ran = await due(e, p, client, order, at)
      .catch((): JobRan => ({ job: `ads-report:${order}`,
        slot: gulfDate(at), state: "retrying" }));
    if (ran) out.push(ran);
  }
  return out;
}

/** One order's report: made once, then told until told (the message
 * has its own key, so telling again never sends a second). */
async function due(e: JobEnv, p: AdsPorts, client: string, order: string,
  at: string): Promise<JobRan | null> {
  const key = `${client}/${order}`, job = `ads-report:${order}`;
  const rec = await e.records.get<AdsOrderRecord>(ORDERS, key);
  const s = await e.records.get<AdsState>(COLL, key);
  if (!rec || rec.closed || !s || s.step !== "running" || !s.plan) {
    return null;
  }
  const cfg = await p.order.config(client, order);
  const period = planWindow(s);
  if (cfg.closed || gulfDate(at) < addDays(period.start, period.days)) {
    return null;
  }
  const have = await e.records.get<MonthReport>(REPORT, key);
  if (have?.told) return null;
  try {
    let rep = have;
    if (!rep) {
      const run = await e.records.get<{ paused: Record<string, unknown> }>(
        "ads-run", key);
      rep = await monthReport(p, client, order, s, period,
        Object.keys(run?.paused ?? {}), at);
      rep = await addRoi(e, rep, at);
      await e.records.put(REPORT, key, rep);
    }
    await queueClientMessage(e, { client, key: `ads/${order}/report`,
      kind: "stage", at, ...reportWords(rep) });
    await e.records.put(REPORT, key, { ...rep, told: at });
    return { job, slot: rep.from, state: "done" };
  } catch { return { job, slot: period.start, state: "retrying" }; }
}
