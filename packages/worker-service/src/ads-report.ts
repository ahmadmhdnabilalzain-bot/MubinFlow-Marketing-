// The month's report of the ads order (LEDGER 4un): the figures from
// the 30 days before we started, set beside the figures of the month,
// platform by platform, with what was spent of what the client approved.
// It reads the figures once, keeps the report, and tells the client in
// plain words. It claims no cause: both columns are what each platform
// reports. A platform with no earlier figures shows none, never a guess.
import {
  addDays, COLL, gulfDate, MAX_TRIES, ORDERS, type AdsOrderRecord,
  type AdsState,
} from "./ads-core";
import { addRoi, type RoiBlock } from "./ads-roi";
import { queueClientMessage } from "./client-messages";
import { barLinesFor, fileChannelFigures } from "./client-memory";
import { lessonsNote } from "./result-lessons-job";
import { PLATFORM_NAMES } from "./platform-names";
import { adsLine, AR_COMMA } from "./ads-lines";
import type { Words } from "./ads-order-texts";
import type { AdsPlatform, AdsPorts, AdsTotals } from "./ads-ports";
import type { JobEnv, JobRan } from "./jobs";

export const REPORT = "ads-report";
const TRIES = "ads-report-tries";
const KEYS = ["reach", "clicks", "results"] as const;
type Key = typeof KEYS[number];

export type Row = { platform: AdsPlatform; before: AdsTotals | null;
  now: AdsTotals;
  /** The figures could not be read: none is shown, never a zero. */
  missing?: true;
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
  paused: string[], at: string, last = false): Promise<MonthReport> {
  const to = addDays(period.start, period.days - 1);
  const rows: Row[] = [];
  for (const pp of s.plan!.platforms) {
    const x = pp.platform;
    if (!s.launched[x]) continue;
    const read = await p.run.totals(client, order, x, period.start, to)
      .catch((e: unknown) => { if (!last) throw e; return undefined; });
    const now = read ?? { spendAed: 0, clicks: 0, results: 0 };
    const before = s.baseline?.[x] ?? null;
    const change = {} as Row["change"];
    for (const k of KEYS) {
      change[k] = now[k] === undefined ? null : pct(before?.[k], now[k]);
    }
    rows.push({ platform: x, before, now, change,
      ...(read ? {} : { missing: true as const }) });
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
const NAMES = PLATFORM_NAMES;
const LABEL: Record<Key, Words> = {
  reach: adsLine("ads-report.reach"), clicks: adsLine("ads-report.clicks"),
  results: adsLine("ads-report.results") };

function delta(c: number | null, lang: "en" | "ar"): string {
  if (c === null) return adsLine("ads-report.fresh")[lang];
  return adsLine(c >= 0 ? "ads-report.up" : "ads-report.down",
    { c: Math.abs(c) })[lang];
}

function rowLine(r: Row, lang: "en" | "ar"): string {
  if (r.missing) return adsLine("ads-report.missing",
    { name: NAMES[r.platform].en }, { name: NAMES[r.platform].ar })[lang];
  // a figure the platform does not give is left out, never shown as 0
  const bits = KEYS.filter((k) => r.now[k] !== undefined).map((k) => {
    const was = r.before?.[k];
    return adsLine("ads-report.bit", { now: n(r.now[k]!),
      label: LABEL[k][lang], was: was === undefined ? "-" : n(was),
      delta: delta(r.before ? r.change[k] : null, lang) })[lang];
  });
  return `${NAMES[r.platform][lang]}: ${bits.join(lang === "en" ? ", "
    : AR_COMMA)}.`;
}

/** The report as the client reads it: plain, in both languages. */
export function reportWords(r: MonthReport): Words {
  const lines = (l: "en" | "ar") => r.rows.map((x) => rowLine(x, l))
    .join(" ");
  const gap = r.rows.some((x) => x.before === null)
    ? adsLine("ads-report.gap") : { en: "", ar: "" };
  // before we started there were no ads of ours: the earlier figures
  // are all that ran in the account
  const whole = r.rows.some((x) => x.before !== null)
    ? adsLine("ads-report.wholeAccount") : { en: "", ar: "" };
  const v = { from: r.from, to: r.to, spent: n(r.spentAed),
    approved: n(r.approvedAed) };
  // nothing read at all: no sum is said, for it would read as nothing
  if (r.rows.length > 0 && r.rows.every((x) => x.missing)) {
    const none = adsLine("ads-report.unreadAll", v);
    return { en: `${none.en}${r.roi?.words.en ?? ""}`,
      ar: `${none.ar}${r.roi?.words.ar ?? ""}` };
  }
  return adsLine("ads-report.report",
    { ...v, lines: lines("en"), gap: gap.en + whole.en,
      roi: r.roi?.words.en ?? "" },
    { ...v, lines: lines("ar"), gap: gap.ar + whole.ar,
      roi: r.roi?.words.ar ?? "" });
}

/** The month's report states the bar (client memory): the month's
 * totals join the client's record, and each channel's figure is said
 * beside last period's. Arabic is held (4wa): the English line is added
 * to the English only. */
async function barOf(e: JobEnv, client: string, rep: MonthReport):
Promise<string> {
  const period = rep.from.slice(0, 7);
  for (const r of rep.rows.filter((x) => !x.missing)) {
    await fileChannelFigures(e.records, client, period, r.platform,
      { ...(r.now.reach === undefined ? {} : { reach: r.now.reach }),
        clicks: r.now.clicks, results: r.now.results });
  }
  const lines = await barLinesFor(e.records, client, period);
  return lines.length ? `Against last period: ${lines.join("; ")}.` : "";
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
      const tries = (await e.records.get<number>(TRIES, key) ?? 0) + 1;
      await e.records.put(TRIES, key, tries);
      rep = await monthReport(p, client, order, s, period,
        Object.keys(run?.paused ?? {}), at, tries >= MAX_TRIES);
      rep = await addRoi(e, rep, at);
      await e.records.put(REPORT, key, rep);
    }
    const w = reportWords(rep);
    const bar = await barOf(e, client, rep);
    await queueClientMessage(e, { client, key: `ads/${order}/report`,
      kind: "stage", at, ...w, en: bar ? `${w.en} ${bar}` : w.en });
    await e.records.put(REPORT, key, { ...rep, told: at });
    // the month's results teach the agents (4wl); never fails the report
    await lessonsNote(e, client, "ads", rep.from.slice(0, 7), at,
      rep.rows.map((r) => r.platform));
    return { job, slot: rep.from, state: "done" };
  } catch { return { job, slot: period.start, state: "retrying" }; }
}
