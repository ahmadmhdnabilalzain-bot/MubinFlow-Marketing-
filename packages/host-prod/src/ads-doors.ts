// The ads management order on this host (LEDGER 4un, 5di, 4ry, 4uo):
// every door of `AdsPorts` made from the host's own parts, once for a
// host. The order list and settings come from the order's form record
// (CAM-03) and the client's rules; accounts, preview and replies are
// the merged units' doors; a platform's campaign writer, the figures
// door and the reply doors are seams, and with none nothing reaches an
// ad platform: a platform with no writer is a named hold (4uo, 4lh).
// An ads order without a form record is a named hold too.
import { marketingTalkHeldAlarm, marketingTalkReleased }
  from "@payroll/marketing/marketing";
import { fieldsOf } from "./ads-checkout";
import { adsUnread } from "./ads-missing-doors";
import { holdOrders } from "./outside-tools";
import { createHash } from "node:crypto";
import { createZernio } from "@payroll/marketing-connect-zernio";
import { zernioRunDoor } from "./ads-run-door";
import { adsLine } from "../../worker-service/src/ads-lines";
import { ADS_GOAL_DESTINATION, type MarketingAdsForm }
  from "@payroll/contract";
import type { OrderWatch } from "@payroll/marketing-site-deploy";
import {
  ADS_ORDER_STATE, ADS_ORDERS, adsOrderWatch, adsPreviewOver, adsReplies,
  pauseClosed, recordAdsAct, adActRefusal, adChanging, adShown, moneyShown,
  adsActsOf,
  approvedStill, type MediaRead,
  recordedReplyModel, rulesOf, serviceSettings,
  spendGates,
  type AdsAct, type AdsConfig, type AdsOrderPort, type AdsPlatform,
  type AdsPorts, type AdsRunPort, type AdsState, type CreativeMaker,
  type JobEnv, type JobPorts, type ReplyDoor, type ReplyFacts, type ReplyModel,
  type ListenDeps, type CrisisDeps, guardReplies, guardSpend,
  type AdsSearchWords, type CrisisLift, type AdsInbound, BASELINE_DAYS,
  crisisBaseline, recordedNegative,
} from "@payroll/marketing-worker-service";
import type { Http } from "@payroll/marketing-connect-zernio";
import type { SpikeBaseline }
  from "../../engine/src/marketing/spike-detect";
import type { ProdHost } from "./build";
import { ADS_WIRED_DOORS, adsAccountsOver } from "./ads-accounts";
import { withGoogleAds } from "./google-ads-doors";
import { zernioWriters } from "./ads-zernio-doors";
import { clientAssets } from "./ads-assets";
import { mediaPrintOf } from "./ads-print";
import { editOver, type AdsEdit } from "./ads-edit";
import { adsFormStore } from "./ads-form";
import {
  causesOver, causeViewOver, fileCauseOver, type CauseInput,
} from "./ads-cause";
import { metaCampaignPort, type MetaAdsDeps } from "./ads-ports-meta";
import {
  briefGated, regulated, replyFactsOf, repliesStep, type Step,
} from "./ads-replies-door";
import {
  adSigner, adsMaker, panelReadOver, preflightedMaker,
} from "./ads-maker";
import { pgRecords } from "./kv";
<<<<<<< HEAD
import { askOf, decideOf, readerOf } from "./model-ask";
import { bidderOf, capSeatOf } from "./ads-bidder";
||||||| merged common ancestors
import { askOf, decideOf, readerOf } from "./model-ask";
import { bidderOf } from "./ads-bidder";
=======
import { askOf, decideOf, filmWatchOf, readerOf } from "./model-ask";
import { filmReports, type FilmWatch } from "./ads-film-report";
import { bidderOf } from "./ads-bidder";
>>>>>>> origin/claude/w-fourth-join
import type { Ask } from "./search-doors";
import { serviceHost } from "./service-host";
import { briefOfBook } from "./social-ports";

/** What a host that joins a platform adds; none is set in production
 * before the owner opens the platforms (4uo, 4lh). */
export type AdsSeams = { http?: Http;
  accounts?: AdsPorts["accounts"]; writers?: AdsPorts["writers"];
  /** Meta's connector, held by the order machine alone. */
  meta?: MetaAdsDeps; run?: AdsRunPort;
  doors?: Partial<Record<AdsPlatform, ReplyDoor>>; model?: ReplyModel;
  creatives?: CreativeMaker; maySpend?: AdsPorts["maySpend"];
  /** The model doors of the creative maker and its blind readers; none
   * is a named hold (WLA-01), never canned text. */
  ask?: Ask | null; read?: Ask | null;
  /** The creative director's door (the ad's signature). */
  sign?: Ask | null;
  /** The film watcher a film ad's report comes from. */
  film?: FilmWatch;
  /** The weekly listening digest, the catalogue ads and the comment
   * crisis watch (WLA-03): each runs only with its door. */
  listen?: ListenDeps; commerce?: JobPorts["adsCommerce"];
  crisis?: CrisisDeps };

export type AdsDoors = { ports: AdsPorts; watch: OrderWatch; step: Step;
  /** The client's own change to an ad's words, through the gates. */
  edit: AdsEdit;
  env: () => JobEnv;
  /** The ads jobs' own doors, for the worker's and the runner's job
   * ports: the order's, and each of the others that is joined. */
  jobs: Pick<JobPorts, "adsOrders" | "adsListen" | "adsCommerce"
    | "adsCrisis"> };

const DAY = 864e5;
const records = (h: ProdHost) => pgRecords(h.db, h.time.iso);

/** The month the order covers: the sign-up order's own period, else
 * the 30 days from the day it was paid. */
async function periodOf(h: ProdHost, client: string, order: string,
  paidAt: string) {
  const o = await h.ports.store.get(client, "signup-order", order);
  const p = o.ok ? (o.record as unknown as { period?: { start?: string;
    days?: number } }).period : undefined;
  const start = typeof p?.start === "string" ? p.start
    : new Date(Date.parse(paidAt) + 4 * 36e5 + DAY).toISOString()
      .slice(0, 10);
  return { periodStart: start, periodDays: typeof p?.days === "number"
    && p.days > 0 ? p.days : 30 };
}

/** A read that fails is thrown: the job's next pass reads again. So is
 * a paid order with no agreed budget, which no payment page allows. */
async function agreedAed(h: ProdHost, client: string, order: string) {
  const r = await h.ports.store.get(client, "signup-order", order);
  if (!r.ok && r.code !== "not-found") throw new Error(r.message);
  if (!r.ok || r.record.state !== "paid") return undefined;
  if (!r.record.adYes) {
    throw new Error(`no agreed ad budget on the paid order ${order}`);
  }
  return r.record.adYes.aed;
}

/** The order list and settings: the orders opened at payment, each one
 * read with its form record, the client's rules and the order's period.
 * A form that is another client's is no form for this one. */
export function adsOrderPort(h: ProdHost): AdsOrderPort {
  const forms = adsFormStore(h.db, h.time.iso), rec = records(h);
  return {
    orders: async (client) => (await rec.list(ADS_ORDERS)).filter((x) =>
      x.key.startsWith(`${client}/`)).map((x) =>
      x.key.slice(client.length + 1)),
    async config(client, order): Promise<AdsConfig> {
      const mine = await rec.get<{ paidAt: string; closed?: boolean }>(
        ADS_ORDERS, `${client}/${order}`);
      const f = await forms.read(order);
      const own = f?.client === client ? f : undefined;
      // the budget is the figure the client said yes to for this order,
      // once it is paid; one lowered on the page counts at once, a
      // higher one only with a new yes
      const agreed = own ? await agreedAed(h, client, order) : undefined;
      const form: MarketingAdsForm | undefined = own && agreed !== undefined
        ? { ...own, adBudget: { ...own.adBudget,
          monthlyAed: Math.min(agreed, own.adBudget.monthlyAed) } }
        : undefined;
      const rules = await rulesOf(rec, client, h.ports);
      return { ...(form ? { form } : {}),
        regulated: await regulated(h, client),
        silenceHours: rules.silenceHours,
        ...(mine?.closed ? { closed: true } : {}),
        ...await periodOf(h, client, order, mine?.paidAt ?? h.time.iso()) };
    },
  };
}

const hex = (...w: string[]) => createHash("sha256").update(w.join("\u0001"))
  .digest("hex");
const uuid = (...w: string[]) => { const x = hex(...w);
  return `${x.slice(0, 8)}-${x.slice(8, 12)}-4${x.slice(13, 16)}-8`
    + `${x.slice(17, 20)}-${x.slice(20, 32)}`; };

/** The goals Meta is asked for; the form refuses the others on it. */
const OBJECTIVE = { enquiries: "leads", visits: "traffic",
  followers: "engagement", bookings: "leads",
  awareness: "awareness" } as const;
/** The goal of the ad set that Meta takes for each objective above: an
 * ad made from a Page post is set for reach, for engagement or for
 * link clicks. */
const GOAL = { enquiries: "LEAD_GENERATION", bookings: "LEAD_GENERATION",
  visits: "LINK_CLICKS", followers: "POST_ENGAGEMENT",
  awareness: "REACH" } as const;
const LANG = { english: "en", "modern-standard-arabic": "ar",
  "emirati-arabic": "ar" } as const;

/** The form's destination as Meta's own plan names it (instant
 * form). An instant form's ads are made from words and a
 * stored picture, not from a post: each creative needs the picture's
 * hash kept in `ads-images`; one without is a named hold. */
export function destinationOf(f: MarketingAdsForm, creatives: {
  id: string; text: { en: string; ar: string } }[],
  images: Record<string, string>):
{ ok: true; destination?: Record<string, unknown> }
  | { ok: false; why: string } {
  const d = f.destination;
  // only the goals that need a destination pass one on: another
  // goal's ads are made from the client's own posts
  if (!d || ADS_GOAL_DESTINATION[f.goal as keyof typeof
    ADS_GOAL_DESTINATION] !== d.kind) return { ok: true };
  const none = creatives.find((c) => !images[c.id]);
  if (none) return { ok: false, why: `the ad ${none.id} has no stored `
    + "picture for the instant form to be made from" };
  return { ok: true, destination: { kind: "instant-form",
    pageId: d.pageId, link: d.link, form: { id: d.formId },
    copy: Object.fromEntries(creatives.map((c) => [c.id, {
      message: [c.text.en, c.text.ar].filter(Boolean).join("\n")
, imageHash: images[c.id]! }])) } };
}

/** The start day kept with the order (its period), or undefined for
 * an order that was never opened. */
async function storedStart(h: ProdHost, client: string, order: string):
Promise<string | undefined> {
  if (!await records(h).get(ADS_ORDERS, `${client}/${order}`)) return;
  return (await adsOrderPort(h).config(client, order)).periodStart;
}

/** The Meta build's inputs from the order's form: the objective, the
 * start instant (08:00 in the Gulf of the plan's first day), the
 * audience, placements, optimisation goal and billing event, and the
 * client's own Facebook post for each creative (Meta ads are made from
 * existing posts, kept in `ads-posts`). A creative with no post is a
 * named hold, never a guess. */
export function metaInputsOf(h: ProdHost): MetaAdsDeps["inputs"] {
  const forms = adsFormStore(h.db, h.time.iso), rec = records(h);
  return async (client, order, _p, creatives) => {
    const f = await forms.read(order);
    if (!f || f.client !== client) return { ok: false,
      why: "no ads form on the order" };
    const posts = await rec.get<Record<string, string>>("ads-posts",
      `${client}/${order}`) ?? {};
    const none = creatives.find((c) => !posts[c.id]);
    if (none) return { ok: false, why: `the ad ${none.id} has no `
      + "Facebook post of the client's to be made from" };
    const where = destinationOf(f, creatives, await rec.get<Record<string,
      string>>("ads-images", `${client}/${order}`) ?? {});
    if (!where.ok) return where;
    const s = await rec.get<AdsState>(ADS_ORDER_STATE, `${client}/${order}`);
    // The order's stored start, never the clock: a retry of the build
    // must carry the same key.
    const day = s?.plan?.startDate ?? (await storedStart(h, client, order));
    if (!day) return { ok: false, why: "the order has no stored start" };
    const goal = f.goal as keyof typeof OBJECTIVE;
    if (!OBJECTIVE[goal]) return { ok: false,
      why: `no Meta ad is made for the goal "${f.goal}"` };
    return { ok: true, objective: OBJECTIVE[goal],
      start: `${day}T04:00:00.000Z`, posts, placements: ["feed"],
      optimizationGoal: GOAL[goal], billingEvent: "IMPRESSIONS",
      ...(where.destination ? { destination: where.destination } : {}),
      audience: { id: uuid("audience", client, order), client,
        platform: "meta-ads", name: "UAE audience", source: "targeting",
        targeting: { locations: f.emirates, interests: [], languages: [
          ...new Set(f.languages.map((l) => LANG[l]))] },
        settings: {} } as never };
  };
}

/** The run door: Zernio's, with the host's own key, when the connector
 * is on; else the throwing one (nothing is read or paused by guess). */
async function runOver(h: ProdHost, s: AdsSeams,
  rec: ReturnType<typeof records>): Promise<AdsRunPort> {
  const z = h.config.vendors.zernio;
  if (!z.on || !z.keySecret) return noRun;
  const key = await h.vault.open(z.keySecret);
  if (!key) return noRun;
  const client = createZernio({ apiKey: key,
    ...(s.http ? { http: s.http } : {}) });
  return zernioRunDoor(client, { state: (c, o) =>
    rec.get<AdsState>(ADS_ORDER_STATE, `${c}/${o}`).then((x) => x
      ?? undefined) });
}

const noRun: AdsRunPort = {
  spend: async () => { throw new Error("no figures door is joined"); },
  pause: async () => { throw new Error("no figures door is joined"); },
  totals: async () => { throw new Error("no figures door is joined"); },
  insights: async () => { throw new Error("no figures door is joined"); } };

const offAccounts = (why: string): AdsPorts["accounts"] => ({
  linked: async () => [],
  connectUrl: async () => { throw new Error(`accounts: ${why}`); } });

/** The creative maker of this host (WLA-01): a seam for a test, else
 * the real one over the host's model door, with the ranked preflight in
 * front of the client. With no door the maker throws and the order is
 * held under that reason: canned text is never sent for a paid order. */
async function makerOf(h: ProdHost, s: AdsSeams, e: JobEnv):
Promise<CreativeMaker> {
  if (s.creatives) return s.creatives;
  const ask = s.ask !== undefined ? s.ask : await askOf(process.env, {
    job: "INT-ads-creatives", capEnv: "MARKETING_ADS_CAP_USD",
    service: "paid-social" }).catch(() => null);
  const read = s.read !== undefined ? s.read : await readerOf(process.env,
    { job: "INT-ads-readers", capEnv: "MARKETING_ADS_READ_CAP_USD",
      channel: "reader-panel", service: "paid-social" })
    .catch(() => null);
  const sign = s.sign !== undefined ? s.sign : await readerOf(process.env,
    { job: "INT-ads-readers", capEnv: "MARKETING_ADS_READ_CAP_USD",
      channel: "return", service: "paid-social" }).catch(() => null);
  const forms = adsFormStore(h.db, h.time.iso);
  const assets = clientAssets(h);
  const brief = briefOfBook(h);
  return preflightedMaker(e, adsMaker({ ask, brief, media: assets.media,
    film: assets.film,
    form: (o) => forms.read(o) }), read ? panelReadOver(read) : null,
<<<<<<< HEAD
  async (o) => { const f = await forms.read(o); return f && fieldsOf(f); },
  h.time.iso, read ? (role, system, task) => read({ role, system, task })
    : undefined);
||||||| merged common ancestors
  h.time.iso);
=======
  adSigner(sign, brief, assets.bytes, filmReports({ records: e.records,
    bytes: assets.bytes, watch: s.film ?? filmWatchOf(process.env, {
      job: "INT-ads-films", capEnv: "MARKETING_ADS_FILM_CAP_USD",
      service: "paid-social" }) })), h.time.iso);
>>>>>>> origin/claude/w-fourth-join
}

/** The client's signed-in lift of a comment alarm: written under the
 * signed-in client's key, so no lift reaches another client's order. */
export async function liftAds(h: ProdHost, seat: { client: string;
  name: string }, order: string, alarm: string):
Promise<{ ok: true } | { ok: false; why: string }> {
  const rec = records(h);
  if (!await rec.get(ADS_ORDERS, `${seat.client}/${order}`)) {
    return { ok: false, why: "no such order" };
  }
  const at = h.time.iso();
  await rec.put(LIFTS, `${seat.client}/${order}/${hex(alarm, at)
    .slice(0, 24)}`, { id: hex(seat.client, order, alarm).slice(0, 24),
    at, by: seat.name, signedInAs: seat.client, alarm } satisfies
    CrisisLift);
  return { ok: true };
}
const LIFTS = "ads-lift";

/** The client files what happened, under their own order. */
export const fileAdsCause = (h: ProdHost, seat: { client: string;
  name: string }, order: string, a: CauseInput) =>
  fileCauseOver(records(h), h.time.iso(), seat, order, a);
/** The form's words and what the client told us, for the ads page. */
export const adsCauseView = (h: ProdHost, client: string, order: string) =>
  causeViewOver(records(h), h.time.iso(), client, order);

/** The usual hourly rate of an order's comments, read once a day from
 * the inboxes' own earlier days; none under the stated minimum. No paid
 * call: the same read the reply pass makes. */
async function usualOf(h: ProdHost, ports: AdsPorts, client: string,
  order: string) {
  const rec = records(h), now = h.time.iso();
  const key = `${client}/${order}/${now.slice(0, 10)}`;
  // "none yet" is an answer too, kept for the day like a rate
  const had = await rec.get<SpikeBaseline | { none: true }>(
    "ads-crisis-usual", key);
  if (had) return "none" in had ? undefined : had;
  const form = (await ports.order.config(client, order)).form;
  const since = new Date(Date.parse(now) - BASELINE_DAYS * DAY)
    .toISOString();
  const past: AdsInbound[] = [];
  for (const x of form?.platforms ?? []) {
    past.push(...await ports.replies.inbox(client, order, x.platform,
      since));
  }
  const made = crisisBaseline(past, now, recordedNegative);
  await rec.put("ads-crisis-usual", key, made ?? { none: true });
  return made;
}

/** The comment crisis watch on this host: the usual rate and the
 * complaint words measure, a cause and a lift are the client's acts. */
function crisisDoors(h: ProdHost, ports: AdsPorts): CrisisDeps {
  const rec = records(h);
  return { baseline: (c, o) => usualOf(h, ports, c, o),
    negative: recordedNegative,
    causes: (c, o) => causesOver(rec, c, o, h.time.iso()),
    lifts: async (c, o) => (await rec.list<CrisisLift>(LIFTS,
      `${c}/${o}/`)).map((x) => x.value) };
}

async function build(h: ProdHost, s: AdsSeams): Promise<AdsDoors> {
  const rec = records(h);
  const env = (): JobEnv => ({ host: serviceHost(h), records: rec,
    ports: {} as JobPorts, settings: serviceSettings(), owner: "ads" });
  const over = s.accounts ? undefined : await adsAccountsOver(h,
    s.http ? { http: s.http } : {});
  const acc: AdsPorts["accounts"] = s.accounts ?? (over && "off" in over
    ? offAccounts(over.off) : over!);
  const gate = spendGates(h.ports.store, h.time.ms).unit;
  const facts = replyFactsOf(h);
  const replyDoors = s.doors ?? ADS_WIRED_DOORS;
  const replies = guardReplies(briefGated(adsReplies({
    doors: replyDoors,
    now: h.time.iso, model: s.model ?? recordedReplyModel,
    facts: async (c, o): Promise<ReplyFacts> => (await facts(c, o))
      ?? { approved: [], never: [], regulated: true } }), facts), rec);
  const order = adsOrderPort(h);
  const decide = s.ask !== undefined ? s.ask : await decideOf(
    process.env, { job: "INT-ads-bids", capEnv: "MARKETING_ADS_CAP_USD",
      service: "paid-social", decision: "click-cap" }).catch(() => null);
  const seat = s.ask !== undefined ? s.ask : await readerOf(process.env, {
    job: "INT-ads-bids", capEnv: "MARKETING_ADS_CAP_USD",
    service: "paid-social", channel: "click-cap" }).catch(() => null);
  const forms = adsFormStore(h.db, h.time.iso);
  const google = withGoogleAds(h, { accounts: acc,
    writers: { ...await zernioWriters(h, s.http ? { http: s.http } : {}),
      ...(s.meta ? { meta: metaCampaignPort(s.meta) } : {}),
      ...s.writers }, run: s.run ?? await runOver(h, s, rec) });
  const ports: AdsPorts = { mediaPrint: mediaPrintOf(h),
    order: holdOrders(h, "ads", order),
    accounts: google.accounts,
    bid: bidderOf(decide, (o) => forms.read(o)),
    ...(seat ? { capSeat: capSeatOf(seat) } : {}),
    capDoor: {
      held: (c, t, f, at, order) => marketingTalkHeldAlarm(h.ports.store,
        c, t, f, at, "ads", undefined, order),
      released: (c, t) => marketingTalkReleased(h.ports.store, c, t),
    },
    preview: adsPreviewOver(env(), await makerOf(h, s, env()),
      h.time.iso),
    writers: google.writers, run: google.run, replies,
    // no new spend while a comment alarm is open (the crisis hold)
    maySpend: guardSpend(s.maySpend ?? (async (client) => {
      const r = await gate({ client });
      return r.ok ? { ok: true } : { ok: false, reason: r.reason };
    }), rec) };
  const base = adsOrderWatch(rec, order.orders);
  // a closed order's running ads are paused before it is marked closed
  const watch: OrderWatch = { facts: base.facts, close: async (c, o, at) => {
    await base.close(c, o, at);
    await pauseClosed(env(), ports, c, o, at);
  } };
  const jobs: AdsDoors["jobs"] = { adsOrders: ports,
    ...(s.listen ? { adsListen: s.listen } : {}),
    ...(s.commerce ? { adsCommerce: s.commerce } : {}),
<<<<<<< HEAD
    adsCrisis: s.crisis ?? { ...crisisDoors(h, ports),
      blind: (on) => adsUnread(replyDoors, on) } };
  const edit = editOver(h, rec, s.read);
  return { ports, watch, env, step: repliesStep(h, ports,
    (on) => adsUnread(replyDoors, on)), jobs, edit };
||||||| merged common ancestors
    adsCrisis: s.crisis ?? crisisDoors(h, ports) };
  const edit = editOver(h, rec, s.read);
  return { ports, watch, env, step: repliesStep(h, ports), jobs, edit };
=======
    adsCrisis: s.crisis ?? crisisDoors(h, ports) };
  const edit = editOver(h, rec, s.read, s.sign, undefined,
    s.film);
  return { ports, watch, env, step: repliesStep(h, ports), jobs, edit };
>>>>>>> origin/claude/w-fourth-join
}

const KEPT = new WeakMap<ProdHost, Promise<AdsDoors>>();

/** The host's ads doors, made once: every caller of one host (the
 * runner's wiring, the worker, the app) gets the same machine, the
 * same watch and the same step. Seams are for a host that joins a
 * platform, and for tests; they are read on the first call only. */
export function adsDoorsOf(h: ProdHost, seams?: AdsSeams):
Promise<AdsDoors> {
  const had = KEPT.get(h);
  if (had) return had;
  const made = build(h, seams ?? {});
  KEPT.set(h, made);
  // a failure is not kept: the next caller makes the doors again
  made.catch(() => { if (KEPT.get(h) === made) KEPT.delete(h); });
  return made;
}

/** The records the door reads and writes. */
export type AdsRecords = Parameters<typeof recordAdsAct>[0];

export type AdsActInput = Pick<AdsAct, "kind"> & (
  | { kind: "approve-creative"; creative: string; shown?: string }
  | { kind: "revise"; creative: string; note: string }
  | { kind: "edit"; creative: string; en: string; ar: string;
    search?: AdsSearchWords }
  | { kind: "approve-money"; plan: string; totalAed: number;
    shown?: string });

/** The client's act from the signed-in door: `signedInAs` is the
 * sign-in's own client, never typed. Written under the signed-in
 * client's key, so no act reaches another client's order; the same act
 * twice in one minute is one act. */
export async function actAds(h: ProdHost, seat: { client: string;
  name: string }, order: string, a: AdsActInput):
Promise<{ ok: true } | { ok: false; why: string }> {
  return actOver(records(h), h.time.iso(), seat, order, a);
}

/** The same door over any records and instant: the production host's
 * own, or a run folder's recorded ones (the screens' walk). */
export async function actOver(rec: AdsRecords, at: string, seat: {
  client: string; name: string }, order: string, a: AdsActInput):
Promise<{ ok: true } | { ok: false; why: string }> {
  if (!await rec.get(ADS_ORDERS, `${seat.client}/${order}`)) {
    return { ok: false, why: "no such order" };
  }
  const why = await adActRefusal(rec, seat.client, order, a);
  if (why) return { ok: false, why };
  await recordAdsAct(rec, seat.client, order, { ...a, at, by: seat.name,
    signedInAs: seat.client, id: hex(seat.client, order, JSON.stringify(a),
      at.slice(0, 16)).slice(0, 24) } as AdsAct);
  return { ok: true };
}

/** What the preview page shows: the plan, each ad in both languages
 * with its state and the changes left, and the money. No fee of ours. */
export async function adsViewOf(h: ProdHost, client: string, order: string,
  plan: string) {
  return viewOver(records(h), client, order, plan,
    (file) => mediaPrintOf(h)(client, file));
}

/** The same view over any records. */
export async function viewOver(rec: AdsRecords, client: string,
  order: string, plan: string, media?: MediaRead) {
  const s = await rec.get<AdsState>(ADS_ORDER_STATE, `${client}/${order}`);
  if (!s?.plan || s.plan.id !== plan) return null;
  const acts = await adsActsOf(rec, client, order);
<<<<<<< HEAD
  // an ad whose words or bytes are no longer what was shown says so
  const gone = new Set<string>();
  // the bytes on the page now: its yes covers these
  const now = new Map<string, string>();
  for (const c of Object.values(s.creatives)) {
    const file = c.creative.media?.file;
    const on = media && file !== undefined ? await media(file) : c.print;
    if (file !== undefined) now.set(c.creative.id, on ?? "");
    if (!approvedStill(c) || c.moved || media && file !== undefined
      && c.print !== undefined && on !== c.print) gone.add(c.creative.id);
  }
  const all = Object.values(s.creatives);
  return { plan: s.plan, creatives: Object.values(s.creatives).map((c) => ({
    mark: adShown(c, now.get(c.creative.id) ?? c.print),
||||||| merged common ancestors
  return { plan: s.plan, creatives: Object.values(s.creatives).map((c) => ({
    mark: adMark(c.creative, c.rounds),
=======
  // an ad that waits for its film's report is not put to the client
  const ready = Object.values(s.creatives).filter((c) => !c.creative.waiting);
  return { plan: s.plan, creatives: ready.map((c) => ({
    mark: adMark(c.creative, c.rounds),
>>>>>>> origin/claude/w-fourth-join
    changing: adChanging(s, acts, c.creative.id),
    id: c.creative.id, platform: c.creative.platform,
    text: c.creative.text,
    status: gone.has(c.creative.id) ? "shown" : c.status,
    ...(gone.has(c.creative.id) ? { moved: true as const } : {}),
    ...(c.creative.search ? { search: c.creative.search } : {}),
    ...(c.creative.media ? { media: c.creative.media } : {}),
    ...(c.creative.film ? { film: c.creative.film } : {}),
    left: Math.max(0, 2 - c.rounds) })),
  // the paused campaigns an earlier plan left: kept, never deleted
  retired: (s.retired ?? []).map((x) => ({ platform: x.platform,
    status: "stopped" as const, replacedBy: x.replacedBy,
    words: adsLine("ads-order.retired") })),
  moneyMark: moneyShown(all, now),
  moneyAsked: s.moneyAsked !== undefined, moneyApproved: !!s.money };
}
