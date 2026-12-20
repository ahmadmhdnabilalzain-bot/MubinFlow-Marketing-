// The ads order's daily run (LEDGER 4un, 4rw): once the campaigns are
// started it reads what each one spent, warns the client at 80 per cent
// of the approved total and pauses at it. The run does the pausing
// itself: a platform that cannot hold a total (Pinterest) is paused a
// day early, when the next day's limit could pass the total. The only
// change it ever makes is a pause: it raises no limit, and it never
// touches a campaign the machine did not start.
import {
  addDays, COLL, gulfDate, HOUR, MAX_TRIES, ORDERS, type AdsOrderRecord,
  type AdsState,
} from "./ads-core";
import { queueClientMessage } from "./client-messages";
import type {
  AdsPlatform, AdsPlatformPlan, AdsPlan, AdsPorts,
} from "./ads-ports";
import type { Words } from "./ads-order-texts";
import type { JobEnv, JobRan } from "./jobs";

export const RUN = "ads-run";
/** Platforms that cannot hold a total themselves; we stop them early.
 * Google's daily budgets can overspend about twice a day, so the run
 * watches its spend against the approved total itself. */
export const NO_TOTAL: readonly AdsPlatform[] = ["pinterest", "google"];
/** The spend is read at most this often within one Gulf day. */
export const READ_EVERY_HOURS = 6;

export type Why = "total" | "days" | "next-day" | "unreadable";
export type RunState = {
  /** Whole dirhams spent, by platform and Gulf day. */
  days: Partial<Record<AdsPlatform, Record<string, number>>>;
  warned?: string; readAt?: string;
  paused: Partial<Record<AdsPlatform, { at: string; why: Why;
    spentAed: number }>>;
  /** Days a platform spent above its daily limit: noted, never raised. */
  over: string[];
  failures: Partial<Record<AdsPlatform, number>>;
  /** Passes in a row in which a pause could not be made. */
  stuck?: Partial<Record<AdsPlatform, number>>;
};
type Ctx = { e: JobEnv; p: AdsPorts; client: string; order: string;
  at: string; today: string; s: AdsState; plan: AdsPlan; cap: number;
  rs: RunState };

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
    if (d in mine && d < addDays(c.today, -1)) continue;
    const v = await c.p.run.spend(c.client, c.order, x, built.campaignId, d);
    if (!Number.isFinite(v.spentAed) || v.spentAed < 0) {
      throw new Error(`${x}: the spend of ${d} could not be read`);
    }
    mine[d] = Math.ceil(v.spentAed);
    const note = `${x} ${d}`;
    if (mine[d]! > built.dailyAed && !c.rs.over.includes(note)) {
      c.rs.over.push(note);
    }
  }
}

/** Why a campaign must pause now, or null. The total of the plan is the
 * client's approval: a platform's own share, and the whole of it. */
function reason(c: Ctx, x: AdsPlatform, pp: AdsPlatformPlan): Why | null {
  const spent = spentOn(c.rs, x);
  if (spent >= pp.totalAed || spentAll(c.rs) >= c.cap) return "total";
  const began = gulfDate(c.s.launched[x]!.at);
  const first = began < c.plan.startDate ? began : c.plan.startDate;
  if (c.today > addDays(first, pp.days - 1)) return "days";
  // One more day may spend as much as the biggest day so far.
  const day = Math.max(pp.dailyAed, ...Object.values(c.rs.days[x] ?? {}));
  if (NO_TOTAL.includes(x) && pp.totalAed - spent < day) return "next-day";
  return null;
}

async function stop(c: Ctx, x: AdsPlatform, pp: AdsPlatformPlan,
  why: Why): Promise<void> {
  await c.p.run.pause(c.client, c.order, x, c.s.built[x]!.campaignId);
  const spentAed = spentOn(c.rs, x);
  // Recorded once the client is told: a failed message leaves the
  // pause to be made again (it is idempotent) and the message retried.
  await tell(c, `paused/${x}`, pausedWords(x, why, spentAed, pp));
  c.rs.paused[x] = { at: c.at, why, spentAed };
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
  for (const pp of live(c)) {
    const x = pp.platform;
    if (!(x in c.rs.days)) continue;
    const why = reason(c, x, pp);
    if (!why) continue;
    try { await stop(c, x, pp, why); delete stuck[x]; } catch {
      failed = true;
      stuck[x] = (stuck[x] ?? 0) + 1;
    }
  }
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
  if (!rec || rec.closed || (await p.order.config(client, order)).closed) {
    return null;
  }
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
  const c: Ctx = { e, p, client, order, at, today, s, plan: s.plan, rs,
    cap: Math.min(s.plan.totalAed, s.money.totalAed) };
  if (live(c).length === 0) return { job, slot: today, state: "done" };
  const bad = await readAll(c);
  const unpaused = await act(c);
  // A pause not made leaves no read stamp: the next pass tries at once.
  if (unpaused) delete rs.readAt; else rs.readAt = at;
  await e.records.put(RUN, key, rs);
  const worst = Math.max(0, ...Object.values(rs.failures) as number[],
    ...Object.values(rs.stuck ?? {}) as number[]);
  return { job, slot: today, state: !bad && !unpaused ? "done"
    : worst >= MAX_TRIES ? "gave-up" : "retrying" };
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

const NAMES: Record<AdsPlatform, Words> = {
  meta: { en: "Facebook and Instagram", ar: "فيسبوك وإنستغرام" },
  tiktok: { en: "TikTok", ar: "تيك توك" },
  google: { en: "Google", ar: "جوجل" },
  snapchat: { en: "Snapchat", ar: "سناب شات" },
  linkedin: { en: "LinkedIn", ar: "لينكدإن" },
  x: { en: "X", ar: "إكس" },
  pinterest: { en: "Pinterest", ar: "بنترست" } };

/** The 80 per cent warning: plain, the client's own money. */
export const warningWords = (spent: number, cap: number): Words => ({
  en: `Your ads have spent AED ${spent} of the AED ${cap} you approved. `
    + "They pause by themselves at that amount; nothing goes beyond it.",
  ar: `صُرف ${spent} درهماً من ${cap} درهماً التي وافقتم عليها. `
    + "تتوقف الحملات تلقائياً عند هذا المبلغ ولا يُصرف شيء فوقه." });

/** Why a platform's ads paused, in plain words. */
export function pausedWords(x: AdsPlatform, why: Why, spent: number,
  pp: AdsPlatformPlan): Words {
  const n = NAMES[x];
  if (why === "days") return {
    en: `Your ${n.en} ads have finished their ${pp.days} days and are `
      + `paused. They spent AED ${spent} of the AED ${pp.totalAed} set.`,
    ar: `انتهت أيام إعلانات ${n.ar} (${pp.days} يوماً) وتوقفت. صُرف `
      + `${spent} درهماً من ${pp.totalAed} درهماً المحددة.` };
  if (why === "unreadable") return {
    en: `We could not read what your ${n.en} ads spent, so we paused `
      + "them to keep your budget safe. We are fixing it and will tell "
      + "you before they start again.",
    ar: `لم نتمكن من قراءة ما صرفته إعلانات ${n.ar}، فأوقفناها لحماية `
      + "ميزانيتكم. نعمل على إصلاح ذلك وسنخبركم قبل أن تعود." };
  const early = why === "next-day" ? {
    en: " This platform cannot hold a total by itself, so we stop it "
      + "when one more day could pass the amount.",
    ar: " هذه المنصة لا تستطيع الالتزام بمبلغ إجمالي بنفسها، فنوقفها "
      + "حين قد يتجاوز يوم آخر المبلغ." } : { en: "", ar: "" };
  return {
    en: `Your ${n.en} ads have paused: they spent AED ${spent} of the `
      + `AED ${pp.totalAed} you approved. Nothing more is spent.`
      + early.en,
    ar: `توقفت إعلانات ${n.ar}: صُرف ${spent} درهماً من ${pp.totalAed} `
      + "درهماً التي وافقتم عليها. لن يُصرف شيء آخر." + early.ar };
}
