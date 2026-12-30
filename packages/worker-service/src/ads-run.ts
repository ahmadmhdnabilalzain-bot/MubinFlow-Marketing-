// The ads order's daily run (LEDGER 4un, 5di): once the campaigns are
// started it reads what each one spent, warns the client at 80 per cent
// of the approved total and pauses at it. The run does the pausing
// itself: a platform that cannot hold a total (Google) is paused a
// day early, when the next day's limit could pass the total. The only
// change it ever makes is a pause: it raises no limit, and it never
// touches a campaign the machine did not start.
import {
  addDays, COLL, gulfDate, HOUR, MAX_TRIES, ORDERS, type AdsOrderRecord,
  type AdsState, firstDay,
} from "./ads-core";
import { queueClientMessage } from "./client-messages";
import { PLATFORM_NAMES } from "./platform-names";
import type {
  AdsPlatform, AdsPlatformPlan, AdsPlan, AdsPorts,
} from "./ads-ports";
import type { Words } from "./ads-order-texts";
import { adsLine } from "./ads-lines";
import { pauseKind } from "./ads-forecast";
import type { JobEnv, JobRan } from "./jobs";
import {
  countsLive, settle, settleOrder, syncLaunched, want,
} from "./ads-switch";

export const RUN = "ads-run";
/** Platforms that cannot hold a total themselves; we stop them early.
 * Google's daily budgets can overspend about twice a day, so the run
 * watches its spend against the approved total itself. A campaign its
 * writer made with a daily budget only (`dailyOnly`) is stopped early
 * too: a day may spend above it (Meta up to 25%). */
export const NO_TOTAL: readonly AdsPlatform[] = ["google"];
/** The spend is read at most this often within one Gulf day. */
export const READ_EVERY_HOURS = 6;

export type Why = "total" | "days" | "next-day" | "unreadable" | "cost";
export type RunState = {
  /** Whole dirhams spent, by platform and Gulf day. */
  days: Partial<Record<AdsPlatform, Record<string, number>>>;
  warned?: string; readAt?: string;
  /** Clicks and impressions by platform and Gulf day (the cost rule). */
  seen?: Partial<Record<AdsPlatform, Record<string, { clicks: number;
    impressions: number; plays3?: number; plays15?: number }>>>;
  paused: Partial<Record<AdsPlatform, { at: string; why: Why;
    spentAed: number; detail?: string }>>;
  /** Days a platform spent above its daily limit: noted, never raised. */
  over: string[];
  /** Days read while still running: read again once over. */
  part?: string[];
  failures: Partial<Record<AdsPlatform, number>>;
  /** Passes in a row in which a pause could not be made. */
  stuck?: Partial<Record<AdsPlatform, number>>;
};
type Ctx = { e: JobEnv; p: AdsPorts; client: string; order: string;
  at: string; today: string; s: AdsState; plan: AdsPlan; cap: number;
  rs: RunState;
  /** Which cost was above its range, set by `reason` for `stop`. */
  cost?: Partial<Record<AdsPlatform, { kind: "click" | "thousand";
    high: number }>> };

const sum = (m: Record<string, number> = {}) =>
  Object.values(m).reduce((a, b) => a + b, 0);
export const spentOn = (rs: RunState, x: AdsPlatform) => sum(rs.days[x]);
const spentAll = (rs: RunState) => (Object.keys(rs.days) as AdsPlatform[])
  .reduce((t, x) => t + spentOn(rs, x), 0);

const tell = (c: Ctx, key: string, w: Words) => queueClientMessage(c.e,
  { client: c.client, key: `ads/${c.order}/${key}`, kind: "stage",
    at: c.at, ...w });

/** Reads the days not yet settled (today and yesterday are read again,
 * older days once). A figure that is not a whole, non-negative number
 * of dirhams is a failed read, never a guess. */
async function read(c: Ctx, x: AdsPlatform): Promise<void> {
  const built = c.s.built[x]!, mine = c.rs.days[x] ??= {};
  const from = gulfDate(c.s.launched[x]!.at);
  for (let d = from; d <= c.today; d = addDays(d, 1)) {
    const note = `${x} ${d}`, part = c.rs.part ??= [];
    if (d in mine && d < addDays(c.today, -1) && !part.includes(note)) {
      continue;
    }
    const v = await c.p.run.spend(c.client, c.order, x, built.campaignId, d);
    if (!Number.isFinite(v.spentAed) || v.spentAed < 0) {
      throw new Error(`${x}: the spend of ${d} could not be read`);
    }
    mine[d] = Math.ceil(v.spentAed);
    await readInsights(c, x, built.campaignId, d);
    if (d === c.today && !part.includes(note)) part.push(note);
    if (d < c.today && part.includes(note)) part.splice(part.indexOf(note), 1);
    if (mine[d]! > built.dailyAed && !c.rs.over.includes(note)) {
      c.rs.over.push(note);
    }
  }
}

/** One day's clicks and impressions, for the cost rule. A day that
 * cannot be read is left out of the rule: the spend limits never wait
 * on it. */
async function readInsights(c: Ctx, x: AdsPlatform, campaign: string,
  d: string): Promise<void> {
  if (!c.p.run.insights) return;
  try {
    const v = await c.p.run.insights(c.client, c.order, x, campaign, d);
    if (!Number.isInteger(v.clicks) || v.clicks < 0
      || !Number.isInteger(v.impressions) || v.impressions < 0) return;
    const plays = (n?: number) => Number.isInteger(n) && n! >= 0 ? n
      : undefined;
    ((c.rs.seen ??= {})[x] ??= {})[d] = { clicks: v.clicks,
      impressions: v.impressions,
      ...(plays(v.plays3) !== undefined ? { plays3: v.plays3! } : {}),
      ...(plays(v.plays15) !== undefined ? { plays15: v.plays15! } : {}) };
  } catch { /* not read: the cost rule skips this day */ }
}

/** The cost rule (the forecast's pause rule): after the first days,
 * a cost above the high end of the range pauses the platform. */
function costWhy(c: Ctx, x: AdsPlatform): boolean {
  const f = c.plan.forecast, days = c.rs.seen?.[x];
  if (!f || !days) return false;
  const ds = Object.keys(days);
  const k = pauseKind(f, x, { days: ds.length,
    spendAed: ds.reduce((t, d) => t + (c.rs.days[x]?.[d] ?? 0), 0),
    clicks: ds.reduce((t, d) => t + days[d]!.clicks, 0),
    impressions: ds.reduce((t, d) => t + days[d]!.impressions, 0) });
  if (!k) return false;
  (c.cost ??= {})[x] = k;
  return true;
}

/** Why a campaign must pause now, or null. The total of the plan is the
 * client's approval: a platform's own share, and the whole of it. */
function reason(c: Ctx, x: AdsPlatform, pp: AdsPlatformPlan): Why | null {
  const spent = spentOn(c.rs, x);
  if (spent >= pp.totalAed || spentAll(c.rs) >= c.cap) return "total";
  if (c.today > addDays(firstDay(c.s, x), pp.days - 1)) return "days";
  // One more day may spend as much as the biggest day so far.
  const day = Math.max(pp.dailyAed, ...Object.values(c.rs.days[x] ?? {}));
  const early = NO_TOTAL.includes(x) || c.s.built[x]!.dailyOnly === true;
  if (early && pp.totalAed - spent < day) return "next-day";
  return costWhy(c, x) ? "cost" : null;
}

async function stop(c: Ctx, x: AdsPlatform, pp: AdsPlatformPlan,
  why: Why): Promise<void> {
  const id = c.s.built[x]!.campaignId;
  await want(c.e, c.client, c.order, id, (s) => {
    s.holds[why] ??= c.at; });
  const s = await settle(c.e, c.p, c.client, c.order, id, c.at);
  // said to the client and the team by the switch; tried again
  if (!s || countsLive(s)) throw new Error(`${x}: not paused`);
  const spentAed = spentOn(c.rs, x);
  // Recorded once the client is told: a failed message leaves the
  // pause to be made again (it is idempotent) and the message retried.
  await tell(c, `paused/${x}`, pausedWords(x, why, spentAed, pp,
    c.cost?.[x], c.rs.seen?.[x] ? Object.keys(c.rs.seen[x]!).length : 0));
  const k = c.cost?.[x];
  c.rs.paused[x] = { at: c.at, why, spentAed, ...(why === "cost" && k
    ? { detail: `${k.kind} above AED ${k.high}` } : {}) };
}

/** Platforms the machine started and the run has not paused. */
const live = (c: Ctx) => c.plan.platforms.filter((pp) =>
  c.s.launched[pp.platform] && c.s.built[pp.platform]
  && !c.rs.paused[pp.platform]);

/** Reads each live platform; a read that fails is counted, and at the
 * third failure in a row the campaign is paused (spend unknown). */
async function readAll(c: Ctx): Promise<boolean> {
  let bad = false;
  for (const pp of live(c)) {
    const x = pp.platform;
    try { await read(c, x); c.rs.failures[x] = 0; } catch {
      bad = true;
      const n = c.rs.failures[x] = (c.rs.failures[x] ?? 0) + 1;
      if (n >= MAX_TRIES) await stop(c, x, pp, "unreadable")
        .catch(() => { /* still counted; tried again next pass */ });
    }
  }
  return bad;
}

/** Pauses what must pause. One platform that cannot be paused never
 * keeps another from being paused; it is counted and tried again at
 * the next pass. True when a pause failed. */
async function act(c: Ctx): Promise<boolean> {
  let failed = false;
  const stuck = c.rs.stuck ??= {};
  // The pauses are made together: a pause waits on the platform's job
  // (up to 30 seconds), and one slow platform must not hold another
  // platform's spend open. Each platform keeps its own outcome.
  const due = live(c).flatMap((pp) => {
    const x = pp.platform;
    const why = x in c.rs.days ? reason(c, x, pp) : null;
    return why ? [{ pp, x, why }] : [];
  });
  const done = await Promise.allSettled(due.map(({ pp, x, why }) =>
    stop(c, x, pp, why)));
  done.forEach((d, i) => {
    const x = due[i]!.x;
    if (d.status === "fulfilled") delete stuck[x];
    else { failed = true; stuck[x] = (stuck[x] ?? 0) + 1; }
  });
  const all = spentAll(c.rs);
  if (!c.rs.warned && all < c.cap && all * 100 >= c.cap * 80) {
    try {
      await tell(c, `warn80/${c.plan.id}`, warningWords(all, c.cap));
      c.rs.warned = c.at;
    } catch { failed = true; }
  }
  return failed;
}

async function one(e: JobEnv, p: AdsPorts, client: string, order: string,
  at: string, force: boolean): Promise<JobRan | null> {
  const key = `${client}/${order}`, job = `ads-run:${order}`;
  const rec = await e.records.get<AdsOrderRecord>(ORDERS, key);
  if (!rec) return null;
  const cfg = await p.order.config(client, order);
  const shut = rec.closed === true || cfg.closed === true;
  // a closed order is the close job's to set right
  if (shut) return null;
  // every run sets each campaign beside what the platform says of it
  await settleOrder(e, p, client, order, at);
  const s = await e.records.get<AdsState>(COLL, key);
  // A half-started order is watched too: what did start spends.
  if (!s || !s.plan || !s.money) return null;
  if (s.step !== "running" && Object.keys(s.launched).length === 0) {
    return null;
  }
  const rs = await e.records.get<RunState>(RUN, key) ?? { days: {},
    paused: {}, over: [], failures: {} };
  const today = gulfDate(at);
  if (!force && rs.readAt && gulfDate(rs.readAt) === today
    && Date.parse(at) - Date.parse(rs.readAt) < READ_EVERY_HOURS * HOUR) {
    return null;
  }
  await syncLaunched(e, client, order, s);
  const c: Ctx = { e, p, client, order, at, today, s, plan: s.plan, rs,
    // a lower budget agreed since the approval counts from now
    cap: Math.min(s.plan.totalAed, s.money.totalAed,
      cfg.form?.adBudget.monthlyAed ?? s.money.totalAed) };
  if (live(c).length === 0) return { job, slot: today, state: "done" };
  const bad = await readAll(c);
  const unpaused = await act(c);
  // A pause not made leaves no read stamp: the next pass tries at once.
  if (unpaused) delete rs.readAt; else rs.readAt = at;
  await e.records.put(RUN, key, rs);
  const worst = Math.max(0, ...Object.values(rs.failures) as number[],
    ...Object.values(rs.stuck ?? {}) as number[]);
  return { job, slot: today, state: !bad && !unpaused ? "done"
    : worst >= MAX_TRIES ? "gave-up" : "retrying",
    ...(worst >= MAX_TRIES ? { why: "figures not read or a campaign not "
      + "paused" } : {}) };
}

/** The last read of an order that closed: the days not yet settled of
 * each platform asked, kept in the run's record. The platforms whose
 * read worked are returned; one that failed is left for another try. */
export async function readLast(e: JobEnv, p: AdsPorts, client: string,
  order: string, at: string, s: AdsState, xs: AdsPlatform[]):
Promise<AdsPlatform[]> {
  const key = `${client}/${order}`;
  if (!s.plan || !s.money) return xs;
  const rs = await e.records.get<RunState>(RUN, key) ?? { days: {},
    paused: {}, over: [], failures: {} };
  const c: Ctx = { e, p, client, order, at, today: gulfDate(at), s,
    plan: s.plan, rs, cap: Math.min(s.plan.totalAed, s.money.totalAed) };
  const ok: AdsPlatform[] = [];
  for (const x of xs) {
    try { await read(c, x); ok.push(x); } catch { /* tried again */ }
  }
  await e.records.put(RUN, key, rs);
  return ok;
}

/** The daily read of every started ads order of a client. `null` rows
 * are left out: an order not running yet, a closed one, or one read
 * within the last hours. `force` reads at once (tests, the console). */
export async function adsRunJobs(e: JobEnv, p: AdsPorts, client: string,
  at: string, force = false): Promise<JobRan[]> {
  const out: JobRan[] = [];
  for (const order of await p.order.orders(client)) {
    try {
      const ran = await one(e, p, client, order, at, force);
      if (ran) out.push(ran);
    } catch {
      // One order's failure never stops the client's other orders.
      out.push({ job: `ads-run:${order}`, slot: gulfDate(at),
        state: "retrying" });
    }
  }
  return out;
}

const NAMES = PLATFORM_NAMES;

/** The 80 per cent warning: plain, the client's own money. */
export const warningWords = (spent: number, cap: number): Words =>
  adsLine("ads-run.warning", { spent, cap });

/** Why a platform's ads paused, in plain words. */
export function pausedWords(x: AdsPlatform, why: Why, spent: number,
  pp: AdsPlatformPlan, cost?: { kind: "click" | "thousand"; high: number },
  days = 0): Words {
  const n = NAMES[x], name = { name: n.en }, arName = { name: n.ar };
  if (why === "cost" && cost) {
    const v = { days, high: cost.high, spent };
    const id = cost.kind === "click" ? "costClick" : "costThousand";
    return adsLine(`ads-run.${id}`, { ...name, ...v },
      { ...arName, ...v });
  }
  if (why === "days") return adsLine("ads-run.days",
    { ...name, days: pp.days, spent, total: pp.totalAed },
    { ...arName, days: pp.days, spent, total: pp.totalAed });
  if (why === "unreadable") return adsLine("ads-run.unreadable", name,
    arName);
  // The stored line holds no leading space: it is put here.
  const e = adsLine("ads-run.early");
  const early = why === "next-day" ? { en: ` ${e.en}`, ar: ` ${e.ar}` }
    : { en: "", ar: "" };
  return adsLine("ads-run.paused",
    { ...name, spent, total: pp.totalAed, early: early.en },
    { ...arName, spent, total: pp.totalAed, early: early.ar });
}
