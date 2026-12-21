// The figures message of the ads order (WLA-03): the client hears
// nothing between the start and the month's report unless a limit is
// near, so one plain message of figures goes at 72 hours after the
// first start and then each week. It is made from the daily spend the
// run already keeps (`ads-run`): nothing is read from a platform here,
// and a day not yet read is never guessed. The words are the `ads`
// group of org/client-arabic (LEDGER 4me).
import { marketingClientLine } from "@payroll/contract";
import {
  addDays, COLL, gulfDate, HOUR, ORDERS, type AdsOrderRecord, type AdsState,
} from "./ads-core";
import type { Words } from "./ads-order-texts";
import type { RunState } from "./ads-run";
import { creativeNotes, type AdRow } from "./ads-creative-note";
import type { AdsPorts } from "./ads-ports";
import { queueClientMessage } from "./client-messages";
import type { JobEnv, JobRan } from "./jobs";

export const FIGURES = "ads-figures";
export const FIRST_HOURS = 72, WEEK_HOURS = 168;
type Told = { slots: number[]; advice?: string[] };

const sum = (m: Record<string, number> = {}) =>
  Object.values(m).reduce((a, b) => a + b, 0);

/** The words for one slot: 0 is the 72-hour message, then each week. */
export function figuresWords(slot: number, f: { spent: number;
  total: number; week: number; days: number }): Words {
  const pct = f.total > 0 ? Math.min(100, Math.floor(f.spent * 100
    / f.total)) : 0;
  const vars = { spent: f.spent, total: f.total, pct, days: f.days,
    week: f.week, span: 7 };
  return marketingClientLine(slot === 0 ? "ads.figures.first"
    : "ads.figures.week", vars);
}

/** One row a platform: the days read so far, as one set of ads. */
function setRows(s: AdsState, rs: RunState, days: number): AdRow[] {
  return Object.entries(rs.seen ?? {}).map(([x, d]) => {
    const v = Object.values(d ?? {}), n = (k: "clicks" | "impressions") =>
      v.reduce((t, y) => t + y[k], 0);
    const has = v.length > 0 && v.every((y) => y.plays3 !== undefined);
    return { id: x, days, credit: false,
      spendAed: sum(rs.days[x as keyof RunState["days"]]), results: 0,
      clicks: n("clicks"), impressions: n("impressions"),
      ...(has ? { plays3: v.reduce((t, y) => t + (y.plays3 ?? 0), 0),
        plays15: v.reduce((t, y) => t + (y.plays15 ?? 0), 0) } : {}),
    };
  });
}

async function one(e: JobEnv, p: AdsPorts, client: string, order: string,
  at: string): Promise<JobRan | null> {
  const key = `${client}/${order}`, job = `ads-figures:${order}`;
  const rec = await e.records.get<AdsOrderRecord>(ORDERS, key);
  const s = await e.records.get<AdsState>(COLL, key);
  if (!rec || rec.closed || !s?.plan || !s.money) return null;
  if ((await p.order.config(client, order)).closed) return null;
  const began = Object.values(s.launched).map((x) => Date.parse(x.at))
    .sort((a, b) => a - b)[0];
  if (began === undefined) return null;
  const hours = (Date.parse(at) - began) / HOUR;
  if (hours < FIRST_HOURS) return null;
  // only the latest slot due is told: a service that was down does not
  // send a run of old figures at once
  const slot = Math.floor((hours - FIRST_HOURS) / WEEK_HOURS);
  const told = await e.records.get<Told>(FIGURES, key) ?? { slots: [] };
  if (told.slots.includes(slot)) return null;
  const rs = await e.records.get<RunState>("ads-run", key);
  const launched = Object.keys(s.launched);
  // every campaign paused: the pause message already said what was spent
  if (launched.every((x) => rs?.paused[x as keyof RunState["paused"]])) {
    return null;
  }
  if (!rs || Object.keys(rs.days).length === 0) {
    return { job, slot: String(slot), state: "waiting-time" };
  }
  const today = gulfDate(at);
  const week = Object.values(rs.days).reduce((t, d) => t
    + Object.entries(d ?? {}).filter(([day]) => day > addDays(today, -7))
      .reduce((n, [, v]) => n + v, 0), 0);
  const spent = Object.values(rs.days).reduce((t, d) => t + sum(d), 0);
  const total = Math.min(s.plan.totalAed, s.money.totalAed);
  const days = Math.max(1, Math.floor(hours / 24));
  await queueClientMessage(e, { client, key: `ads/${order}/figures/${slot}`,
    kind: "stage", at, ...figuresWords(slot, { spent, total, week, days }) });
  // the team's weekly reading: advice only, never a pause or a delete
  const advice = creativeNotes(setRows(s, rs, days));
  await e.records.put(FIGURES, key, { slots: [...told.slots, slot],
    ...(advice.length > 0 ? { advice } : {}) });
  return { job, slot: String(slot), state: "done" };
}

/** Tells each started order's client its figures, 72 hours after the
 * start and then weekly; each slot once. */
export async function adsFiguresJobs(e: JobEnv, p: AdsPorts, client: string,
  at: string): Promise<JobRan[]> {
  const out: JobRan[] = [];
  for (const order of await p.order.orders(client)) {
    const ran = await one(e, p, client, order, at).catch((): JobRan => ({
      job: `ads-figures:${order}`, slot: gulfDate(at), state: "retrying" }));
    if (ran) out.push(ran);
  }
  return out;
}
