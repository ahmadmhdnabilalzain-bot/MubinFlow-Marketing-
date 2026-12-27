// rv-ads-crisis: the crisis door of the ads order (cap-crisis-management,
// LEDGER 4uo: listening and crisis live in the ads service only). Each
// pass reads the comments and messages on the client's ads and pages
// and asks the engine's spike alarm. A spike (volume, negativity, a
// named voice or a trigger word) pauses what the machine started,
// holds every automatic reply and every new start, and tells the client
// in plain words what the crisis playbook now does. The client lifts
// the hold by a signed-in act; silence and a quiet reading never do
// (the engine's own quiet-reading release is not used here). The
// playbook is the pool's: skills/community/playbooks/
// run-a-comment-crisis.md. The sentiment test is a recorded stand-in
// (4sm); a real one replaces `deps.negative` once judging is lifted.
import {
  detectSpikes, type SpikeBaseline, type SpikeComment, type SpikeVoice,
} from "../../engine/src/marketing/spike-detect";
import {
  spikeGateAutoReply, spikeRaise, spikeReplyHold,
  type SpikeAlarm,
} from "../../engine/src/marketing/spike-alarm";
import {
  COLL, HOUR, ORDERS, type AdsOrderRecord, type AdsState,
} from "./ads-core";
import type {
  AdsInbound, AdsMoney, AdsPlatform, AdsPorts, AdsRepliesPort,
} from "./ads-ports";
import { queueClientMessage } from "./client-messages";
import { platformAds } from "./platform-names";
import { adsLine, AR_COMMA } from "./ads-lines";
import { recordedNegative, recordedPraise } from "./ads-crisis-signals";
import { causesBySubject, type CrisisCause } from "./ads-crisis-cause";
import {
  countsLive, over, settle, syncLaunched, want, wanted,
} from "./ads-switch";
import {
  alertNotStopped, liftedNotAll, liftedNotYet,
} from "./ads-mend-words";
import type { JobEnv, JobRan } from "./jobs";
import type { ServiceRecords } from "./records";

export const CRISIS = "ads-crisis";
export const PLAYBOOK =
  "skills/community/playbooks/run-a-comment-crisis.md";
/** How far back each pass reads: the detector's window is 6 hours. */
export const READ_HOURS = 6;

/** The client's signed-in act that lifts one open alarm. */
export type CrisisLift = { id: string; at: string; by: string;
  signedInAs: string; alarm: string };

export type CrisisDeps = {
  /** The usual hourly counts of the order's comments; undefined while
   * the 8 weeks are not held (then only voices and trigger words can
   * raise an alarm, never volume). */
  baseline(client: string, order: string): Promise<SpikeBaseline | undefined>;
  /** The client's lift acts, from the app's signed-in act source. */
  lifts(client: string, order: string): Promise<CrisisLift[]>;
  /** What the client says happened (their signed-in act); a level 1
   * alert needs one. */
  causes?(client: string, order: string): Promise<CrisisCause[]>;
  /** True or false where the sentiment test passed; else undefined. */
  negative?(text: string): boolean | undefined;
  voice?(m: AdsInbound): SpikeVoice | undefined;
  /** The post or page a comment sits on: the cause key. */
  subject?(m: AdsInbound): string;
  /** Platforms of `on` whose comments cannot be read at all. */
  blind?(on: AdsPlatform[]): AdsPlatform[];
};

export type CrisisState = { alarms: SpikeAlarm[];
  /** What we paused (never what the daily run paused itself). */
  paused: Partial<Record<AdsPlatform, { at: string; alarm: string }>>;
  pending: AdsPlatform[]; lifted: Record<string, string>;
  seenLifts: string[]; log: { at: string; what: string }[];
  held: string[];
  /** When the client was asked, once, what happened. */
  asked?: string };

const fresh = (): CrisisState => ({ alarms: [], paused: {}, pending: [],
  lifted: {}, seenLifts: [], log: [], held: [] });
const NO_BASELINE: SpikeBaseline = { hourlyMean: Infinity,
  hourlyP95: Infinity, negativeShare: null };

export { recordedNegative };

type Words = { en: string; ar: string };
const nameOf = (subject: string): Words => platformAds(subject);
const HELD_NOTE = "Held: a comment alarm is open on this order.";

/** What the client reads when an alarm opens: the crisis playbook's
 * steps in plain words. Nothing restarts without the client's word. */
export function alertWords(subject: string, level: number,
  sensitive: boolean, measured = true): Words {
  const n = nameOf(subject);
  // "risen sharply" only where the volume was measured
  const a = adsLine(measured ? "ads-crisis.alert" : "ads-crisis.alertSeen",
    { name: n.en }, { name: n.ar });
  const m = adsLine("ads-crisis.major"), s = adsLine("ads-crisis.sensitive");
  return { en: a.en + (level >= 3 ? m.en : "") + (sensitive ? s.en : ""),
    ar: a.ar + (level >= 3 ? m.ar : "") + (sensitive ? s.ar : "") };
}

const liftedWords = (allClear: boolean): Words => adsLine(
  allClear ? "ads-crisis.liftedAll" : "ads-crisis.liftedOne");

const keyOf = (c: string, o: string) => `${c}/${o}`;
const load = async (rec: ServiceRecords, c: string, o: string) =>
  await rec.get<CrisisState>(CRISIS, keyOf(c, o)) ?? fresh();
const note = (s: CrisisState, at: string, what: string) =>
  s.log.push({ at, what });
const openOf = (s: CrisisState) => s.alarms.filter((a) =>
  a.clearedAt === undefined);

/** May an automatic reply go on this order? Held while an alarm is open. */
export async function crisisReplyGate(rec: ServiceRecords, client: string,
  order: string) {
  return spikeGateAutoReply((await load(rec, client, order)).alarms);
}

/** May a campaign start (or start again)? Not while an alarm is open. */
export async function crisisSpendGate(rec: ServiceRecords, client: string,
  order: string): Promise<AdsMoney> {
  const h = spikeReplyHold((await load(rec, client, order)).alarms);
  return h.held ? { ok: false, reason: "a comment alarm is open: new spend "
    + "waits for the client" } : { ok: true };
}

/** The replies door behind the hold: nothing is drafted or sent while
 * an alarm is open (the held ones go to the client, as any held one). */
export function guardReplies(port: AdsRepliesPort, rec: ServiceRecords):
AdsRepliesPort {
  return { inbox: (c, o, x, since) => port.inbox(c, o, x, since),
    send: async (c, o, to, text) => (await crisisReplyGate(rec, c, o)).ok
      ? port.send(c, o, to, text) : { ok: false, why: "refused" },
    draft: async (c, o, from) => (await crisisReplyGate(rec, c, o)).ok
      ? port.draft(c, o, from) : { text: HELD_NOTE, hold: "crisis" } };
}

/** The spend gate of the machine, with the crisis hold in front. */
export const guardSpend = (maySpend: AdsPorts["maySpend"],
  rec: ServiceRecords): AdsPorts["maySpend"] => async (c, o, step) => {
  const hold = await crisisSpendGate(rec, c, o);
  return hold.ok ? maySpend(c, o, step) : hold;
};

type Ctx = { e: JobEnv; p: AdsPorts; d: CrisisDeps; client: string;
  order: string; at: string; s: CrisisState; order_s?: AdsState };

const tell = (c: Ctx, key: string, w: Words) => queueClientMessage(c.e,
  { client: c.client, key: `ads/${c.order}/crisis/${key}`, kind: "alert",
    at: c.at, ...w });

/** Reads the window's comments as the detector wants them. A comment
 * from before the client's lift of its cause is not read again. */
async function comments(c: Ctx, platforms: AdsPlatform[]):
Promise<SpikeComment[]> {
  const since = new Date(Date.parse(c.at) - READ_HOURS * HOUR).toISOString();
  const out: SpikeComment[] = [];
  for (const x of platforms) {
    for (const m of await c.p.replies.inbox(c.client, c.order, x, since)) {
      const subject = c.d.subject?.(m) ?? m.platform;
      if (m.at <= (c.s.lifted[subject] ?? "")) continue;
      const neg = c.d.negative?.(m.text), voice = c.d.voice?.(m);
      out.push({ id: m.id, platform: m.platform, subject, at: m.at,
        text: m.text, author: m.from, praise: recordedPraise(m.text),
        ...(neg === undefined ? {} : { negative: neg }),
        ...(voice ? { voice } : {}) });
    }
  }
  return out;
}

/** The client's lift acts, each taken once. Only the client's own
 * signed-in act after the alarm was raised counts. */
async function lifts(c: Ctx): Promise<SpikeAlarm[]> {
  const done: SpikeAlarm[] = [];
  for (const l of await c.d.lifts(c.client, c.order)) {
    if (c.s.seenLifts.includes(l.id)) continue;
    const a = openOf(c.s).find((x) => x.key === l.alarm);
    if (!a || l.signedInAs !== c.client || l.at < a.raisedAt) {
      if (a) c.s.held.push(`a lift of ${l.alarm} did not count`);
      continue;
    }
    c.s.seenLifts.push(l.id);
    c.s.alarms = c.s.alarms.map((x) => x === a
      ? { ...x, clearedBy: `client: ${l.by}`, clearedAt: l.at } : x);
    c.s.lifted[a.subject] = l.at;
    note(c.s, c.at, `lifted by the client: ${a.key}`);
    done.push(a);
  }
  return done;
}

/** Pauses what the machine started and the daily run has not paused. */
async function pauseSpend(c: Ctx, alarm: string,
  only?: AdsPlatform[]): Promise<AdsPlatform[]> {
  const run = await c.e.records.get<{ paused?: Record<string, unknown> }>(
    "ads-run", keyOf(c.client, c.order));
  const failed: AdsPlatform[] = [];
  for (const x of Object.keys(c.order_s?.launched ?? {}) as AdsPlatform[]) {
    const built = c.order_s?.built[x];
    if (!built || c.s.paused[x] || run?.paused?.[x]) continue;
    if (only && !only.includes(x)) continue;
    try {
      await want(c.e, c.client, c.order, built.campaignId,
        (w) => { w.holds.crisis ??= c.at; });
      const w = await settle(c.e, c.p, c.client, c.order, built.campaignId,
        c.at);
      if (!w || countsLive(w)) { failed.push(x); continue; }
      c.s.paused[x] = { at: c.at, alarm };
      note(c.s, c.at, `paused ${x}: spend stopped, replies held`);
    } catch { failed.push(x); }
  }
  return failed;
}

/** After the last alarm is lifted, what we paused starts again within
 * the money the client approved, and only if the spend gate agrees. */
async function restart(c: Ctx): Promise<boolean> {
  let stays = false;
  if (openOf(c.s).length > 0) return stays;
  // the lift is stored before anything starts
  await c.e.records.put(CRISIS, keyOf(c.client, c.order), c.s);
  for (const x of Object.keys(c.s.paused) as AdsPlatform[]) {
    const built = c.order_s?.built[x];
    if (!built) continue;
    try {
      await want(c.e, c.client, c.order, built.campaignId,
        (w) => { delete w.holds.crisis; });
      const w = await settle(c.e, c.p, c.client, c.order, built.campaignId,
        c.at);
      // ended by the spend or the days: it stays ended; one the client
      // paused in their account stays paused
      if (w && (w.outside || over(w))) stays = true;
      if (!w || wanted(w) === "ended" || w.outside || over(w)) {
        delete c.s.paused[x];
      }
      else if (w.observed === "live") {
        delete c.s.paused[x];
        note(c.s, c.at, `started ${x} again after the client lifted it`);
      }
    } catch { /* this platform is tried again; the others go on */ }
  }
  return stays;
}

async function raised(c: Ctx, found: SpikeAlarm[],
  why: Map<string, CrisisCause>): Promise<void> {
  for (const a of found) {
    const failed = await pauseSpend(c, a.key);
    c.s.pending = [...new Set([...c.s.pending, ...failed])];
    const cause = why.get(a.subject);
    note(c.s, c.at, `alarm ${a.key} level ${a.level}; playbook ${PLAYBOOK}`
      + (cause ? `; cause from ${cause.by}: ${cause.words}` : ""));
    // "paused" is said only when the platforms say so
    await tell(c, `${a.key}/${a.level}`, failed.length > 0
      ? alertNotStopped(nameOf(a.subject).en)
      : alertWords(a.subject, a.level, a.routeToAccountManager,
        /signals [^;]*volume/.test(a.figures)));
  }
}

/** The usual rate; an inbox that cannot give the older days never stops
 * the watch, and is logged once a day. */
async function usual(c: Ctx): Promise<SpikeBaseline> {
  try {
    return await c.d.baseline(c.client, c.order) ?? NO_BASELINE;
  } catch (x) {
    const what = `usual rate unread: ${String((x as Error).message)}`;
    if (!c.s.log.some((l) => l.what === what
      && l.at.slice(0, 10) === c.at.slice(0, 10))) note(c.s, c.at, what);
    return NO_BASELINE;
  }
}

async function pass(c: Ctx, platforms: AdsPlatform[]): Promise<JobRan> {
  const job = `ads-crisis:${c.order}`;
  c.s.held = [];
  const done = await lifts(c);
  const base = await usual(c);
  let all: SpikeComment[], filed: CrisisCause[];
  try {
    all = await comments(c, platforms);
    filed = await c.d.causes?.(c.client, c.order) ?? [];
  } catch (x) {
    c.s.held = [String((x as Error).message)];
    await c.e.records.put(CRISIS, keyOf(c.client, c.order), c.s);
    return { job, slot: c.at, state: "retrying" };
  }
  const why = causesBySubject(filed, c.client, c.at, all,
    c.s.lifted);
  const found = detectSpikes(all, { now: c.at, baseline: base,
    causeKnown: new Set(why.keys()) });
  const r = spikeRaise(c.s.alarms, found, c.at);
  c.s.alarms = [...r.alarms];
  await raised(c, [...r.raised, ...r.raisedLevel], why);
  const retry = await pauseSpend(c, "retry", c.s.pending);
  c.s.pending = retry;
  const rose = found.find((f) => f.rise && f.level === 0
    && !why.has(f.subject));
  // asked once, never again
  if (rose && !c.s.asked && openOf(c.s).length === 0) {
    c.s.asked = c.at;
    const n = nameOf(rose.subject);
    await tell(c, "ask-cause", adsLine("ads-crisis.askCause",
      { name: n.en }, { name: n.ar }));
  }
  const stays = await restart(c);
  // "your ads start again" is said only when they have
  const clear = openOf(c.s).length === 0;
  for (const a of done) await tell(c, `lifted/${a.key}/${c.at}`,
    clear && Object.keys(c.s.paused).length > 0 ? liftedNotYet()
      : clear && stays ? liftedNotAll() : liftedWords(clear));
  await c.e.records.put(CRISIS, keyOf(c.client, c.order), c.s);
  return { job, slot: c.at, state: openOf(c.s).length > 0
    ? "waiting-client" : "done" };
}

async function one(e: JobEnv, p: AdsPorts, d: CrisisDeps, client: string,
  order: string, at: string): Promise<JobRan | null> {
  const rec = await e.records.get<AdsOrderRecord>(ORDERS, keyOf(client,
    order));
  if (!rec || rec.closed) return null;
  const cfg = await p.order.config(client, order);
  if (cfg.closed || !cfg.form) return null;
  const s = await load(e.records, client, order);
  const order_s = await e.records.get<AdsState>(COLL, keyOf(client, order));
  if (order_s) await syncLaunched(e, client, order, order_s);
  const c: Ctx = { e, p, d, client, order, at, s,
    ...(order_s ? { order_s } : {}) };
  const on = cfg.form.platforms.map((x) => x.platform);
  const ran = await pass(c, on);
  const dark = d.blind?.(on) ?? [];
  // an empty inbox nobody can read is never "nothing found"
  return dark.length > 0 && ran.state === "done" ? { ...ran, state: "held",
    why: `cannot see the comments on ${dark.join(", ")}` } : ran;
}

/** Watches every open ads order of a client for a comment crisis. */
export async function adsCrisisJobs(e: JobEnv, p: AdsPorts, d: CrisisDeps,
  client: string, at: string): Promise<JobRan[]> {
  const out: JobRan[] = [];
  for (const order of await p.order.orders(client)) {
    const ran = await one(e, p, d, client, order, at);
    if (ran) out.push(ran);
  }
  return out;
}
