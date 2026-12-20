// rv-ads-crisis: the crisis door of the ads order (cap-crisis-management,
// LEDGER 4uo: listening and crisis live in the ads service only). Each
// pass reads the comments and messages on the client's ads and pages
// and asks the engine's spike alarm. A spike (volume, negativity, a
// named voice or a trigger word) pauses what the machine started,
// holds every automatic reply and every new start, and tells the client
// in plain words what the crisis playbook now does. The client lifts
// the hold by a signed-in act; silence and a quiet reading never do
// (the engine's own quiet-reading release is not used here). The
// playbook is the pool's: skills/community-manager/playbooks/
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
import type { JobEnv, JobRan } from "./jobs";
import type { ServiceRecords } from "./records";

export const CRISIS = "ads-crisis";
export const PLAYBOOK =
  "skills/community-manager/playbooks/run-a-comment-crisis.md";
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
  /** True or false where the sentiment test passed; else undefined. */
  negative?(text: string): boolean | undefined;
  voice?(m: AdsInbound): SpikeVoice | undefined;
  /** The post or page a comment sits on: the cause key. */
  subject?(m: AdsInbound): string;
};

export type CrisisState = { alarms: SpikeAlarm[];
  /** What we paused (never what the daily run paused itself). */
  paused: Partial<Record<AdsPlatform, { at: string; alarm: string }>>;
  pending: AdsPlatform[]; lifted: Record<string, string>;
  seenLifts: string[]; log: { at: string; what: string }[];
  held: string[] };

const fresh = (): CrisisState => ({ alarms: [], paused: {}, pending: [],
  lifted: {}, seenLifts: [], log: [], held: [] });
const NO_BASELINE: SpikeBaseline = { hourlyMean: Infinity,
  hourlyP95: Infinity, negativeShare: null };

/** The recorded stand-in for the sentiment test (4sm): a short list of
 * plain complaint words, English and Arabic. It never judges a reply. */
const COMPLAINT = ["terrible", "worst", "rubbish", "disgusting", "awful",
  "never again", "سيئ", "سيء", "أسوأ", "اسوأ", "مقرف", "فاشل", "لن أعود"];
export const recordedNegative = (text: string): boolean =>
  COMPLAINT.some((w) => text.toLowerCase().includes(w));

type Words = { en: string; ar: string };
const NAMES: Record<string, Words> = {
  meta: { en: "your Facebook and Instagram ads", ar: "إعلانات فيسبوك "
    + "وإنستغرام" }, tiktok: { en: "your TikTok ads", ar: "إعلانات "
    + "تيك توك" }, google: { en: "your Google ads", ar: "إعلانات جوجل" },
  snapchat: { en: "your Snapchat ads", ar: "إعلانات سناب شات" },
  linkedin: { en: "your LinkedIn ads", ar: "إعلانات لينكدإن" },
  x: { en: "your X ads", ar: "إعلانات إكس" }, pinterest: {
    en: "your Pinterest ads", ar: "إعلانات بنترست" } };
const nameOf = (subject: string): Words => NAMES[subject]
  ?? { en: "your ads and pages", ar: "إعلاناتكم وصفحاتكم" };
const HELD_NOTE = "Held: a comment alarm is open on this order.";

/** What the client reads when an alarm opens: the crisis playbook's
 * steps in plain words. Nothing restarts without the client's word. */
export function alertWords(subject: string, level: number,
  sensitive: boolean): Words {
  const n = nameOf(subject);
  return {
    en: `Comments on ${n.en} have risen sharply, and many are unhappy or `
      + "make serious claims. Nothing new is spent and no automatic reply "
      + "goes out. Our plan now: one calm voice and one clear line; honest "
      + "criticism is never hidden (only abuse, spam and personal "
      + "details); the evidence is saved with its times. Please read the "
      + "comments and tell us the line you want. Nothing restarts by "
      + "itself: when it is calm, tell us in the app and your ads and "
      + "replies start again. Silence never restarts them."
      + (level >= 3 ? " This is a major rise, so please answer today." : "")
      + (sensitive ? " The subject is sensitive: please speak to us "
        + "before anything is said in public." : ""),
    ar: `ارتفعت التعليقات على ${n.ar} ارتفاعاً حاداً، وكثير منها غاضب أو `
      + "يتضمن ادعاءات جدية. لا يُصرف شيء جديد ولا يخرج أي رد تلقائي. "
      + "خطتنا الآن: صوت هادئ واحد وعبارة واضحة واحدة؛ لا نخفي النقد "
      + "الصادق (نخفي فقط الإساءة والرسائل المزعجة والبيانات الشخصية)؛ "
      + "ونحفظ الأدلة مع أوقاتها. نرجو أن تقرؤوا التعليقات وتخبرونا "
      + "بالعبارة التي تريدونها. لا يعود شيء من تلقاء نفسه: حين يهدأ "
      + "الوضع أخبرونا من التطبيق فتعود إعلاناتكم وردودكم. الصمت لا "
      + "يعيدها أبداً."
      + (level >= 3 ? " الارتفاع كبير، فنرجو أن تردوا علينا اليوم." : "")
      + (sensitive ? " الموضوع حساس: نرجو أن تحدثونا قبل أي كلام علني."
        : "") };
}

const notPaused = (xs: AdsPlatform[]): Words => ({
  en: `We could not pause ${xs.map((x) => nameOf(x).en).join(", ")} yet `
    + "and are trying again. We will tell you when it is done.",
  ar: `لم نتمكن بعد من إيقاف ${xs.map((x) => nameOf(x).ar).join("، ")} `
    + "ونعيد المحاولة. سنخبركم عند الانتهاء." });

const liftedWords = (allClear: boolean): Words => allClear ? {
  en: "Thank you: you lifted the hold. Your ads start again within the "
    + "amount you approved, and automatic replies resume.",
  ar: "شكراً لكم: رفعتم الإيقاف. تعود إعلاناتكم ضمن المبلغ الذي وافقتم "
    + "عليه وتُستأنف الردود التلقائية." } : {
  en: "Thank you: that hold is lifted. Another one is still open, so "
    + "nothing restarts yet.",
  ar: "شكراً لكم: رُفع ذلك الإيقاف. ما زال آخر مفتوحاً، فلا يعود شيء "
    + "بعد." };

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
        text: m.text, ...(neg === undefined ? {} : { negative: neg }),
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
      await c.p.run.pause(c.client, c.order, x, built.campaignId);
      c.s.paused[x] = { at: c.at, alarm };
      note(c.s, c.at, `paused ${x}: spend stopped, replies held`);
    } catch { failed.push(x); }
  }
  return failed;
}

/** After the last alarm is lifted, what we paused starts again within
 * the money the client approved, and only if the spend gate agrees. */
async function restart(c: Ctx): Promise<void> {
  const money = c.order_s?.money;
  if (openOf(c.s).length > 0 || !money) return;
  for (const x of Object.keys(c.s.paused) as AdsPlatform[]) {
    const built = c.order_s?.built[x], w = c.p.writers[x];
    if (!built || !w) continue;
    if (!(await c.p.maySpend(c.client, c.order, "restart")).ok) continue;
    await w.start(c.client, c.order, built, money);
    delete c.s.paused[x];
    note(c.s, c.at, `started ${x} again after the client lifted the hold`);
  }
}

async function raised(c: Ctx, found: SpikeAlarm[]): Promise<void> {
  for (const a of found) {
    const failed = await pauseSpend(c, a.key);
    c.s.pending = [...new Set([...c.s.pending, ...failed])];
    note(c.s, c.at, `alarm ${a.key} level ${a.level}; playbook ${PLAYBOOK}`);
    await tell(c, `${a.key}/${a.level}`, alertWords(a.subject, a.level,
      a.routeToAccountManager));
    if (failed.length > 0) await tell(c, `${a.key}/pause-failed`,
      notPaused(failed));
  }
}

async function pass(c: Ctx, platforms: AdsPlatform[]): Promise<JobRan> {
  const job = `ads-crisis:${c.order}`;
  c.s.held = [];
  const done = await lifts(c);
  const base = await c.d.baseline(c.client, c.order) ?? NO_BASELINE;
  let all: SpikeComment[];
  try { all = await comments(c, platforms); } catch (x) {
    c.s.held = [String((x as Error).message).slice(0, 200)];
    await c.e.records.put(CRISIS, keyOf(c.client, c.order), c.s);
    return { job, slot: c.at, state: "retrying" };
  }
  const r = spikeRaise(c.s.alarms, detectSpikes(all, { now: c.at,
    baseline: base }), c.at);
  c.s.alarms = [...r.alarms];
  await raised(c, [...r.raised, ...r.raisedLevel]);
  const retry = await pauseSpend(c, "retry", c.s.pending);
  c.s.pending = retry;
  await restart(c);
  for (const a of done) await tell(c, `lifted/${a.key}/${c.at}`,
    liftedWords(openOf(c.s).length === 0));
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
  const c: Ctx = { e, p, d, client, order, at, s,
    ...(order_s ? { order_s } : {}) };
  return pass(c, cfg.form.platforms.map((x) => x.platform));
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
