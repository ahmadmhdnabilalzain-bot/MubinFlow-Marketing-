// The campaign writer for Meta, TikTok, X and Pinterest, through the
// connect service that already holds the client's ads sign-in and ad
// account (docs.zernio.com/v2/ads/create-ad-account-ad and
// /ad-campaigns/create-standalone-ad, read 2026-12-23). Everything is
// made PAUSED in the client's own account, within the plan's budget and
// between the plan's days; only the client's signed-in approval of the
// money resumes it. Words, picture and film are the approved creative's.
import { createHash, randomUUID } from "node:crypto";
import {
  auth, jobRequest, pausedOk, readJob, ZERNIO_API, type Http, type Job,
} from "@payroll/marketing-connect-zernio";
import {
  AnswerLost, StartRefused, type AdsBuildAnswer, type AdsBuilt,
  type AdsCampaignPort,
  type AdsCreative, type AdsMend, type AdsMoneyApproval,
  type AdsPlatform, type AdsPlatformPlan, type ServiceRecords,
} from "@payroll/marketing-worker-service";
import type { MarketingAdsForm } from "@payroll/contract";
import { findByName } from "./ads-zernio-find";
import { planFault } from "./ads-ports-meta";
import { ZERNIO_PLATFORM } from "./ads-run-door";
import { apart, bodyOf, CAP } from "./ads-zernio-words";
export { bodyOf } from "./ads-zernio-words";

export const ZERNIO_WRITERS = ["meta", "tiktok", "x",
  "pinterest"] as const;
const BUILT = "ads-zernio-built", SENT = "ads-zernio-send";
/** The service remembers a key for about a day: an unclear create is
 * sent again only well inside that, never after. [judgment] */
export const RESEND_HOURS = 12;

export type ZernioAccount = { currency: string | null;
  timeZone: string | null };
export type ZernioPortDeps = { key: string; http: Http;
  records: ServiceRecords; today(): string; wait?: () => Promise<void>;
  /** Now, in milliseconds. */
  ms?(): number;
  form(order: string): Promise<MarketingAdsForm | undefined>;
  account(client: string, platform: AdsPlatform, ref: string):
  Promise<ZernioAccount | undefined>;
  /** An address the service can fetch the client's file from. */
  address(client: string, file: string): Promise<string | undefined>;
  /** The client's own business name and website. */
  business(client: string): Promise<{ name: string; site?: string }> };
type Record_ = { order: string; platform: AdsPlatform; endDate: string;
  running?: boolean };

const no = (why: string, mend?: AdsMend): AdsBuildAnswer =>
  ({ ok: false, why, ...(mend ? { mend } : {}) });
const plusDays = (day: string, n: number) => new Date(
  Date.parse(`${day}T00:00:00Z`) + n * 864e5).toISOString().slice(0, 10);
const GOAL = { followers: "engagement", awareness: "awareness",
  visits: "traffic" } as Record<string, string>;

/** Meta's button by goal, never "Learn more"; else "Contact us". */
const BUTTON: Record<string, string> = { sales: "SHOP_NOW" };

/** The goal asked of the service and what it needs, or nothing: a goal
 * is never turned into another. Leads need the client's instant form. */
function goalOf(form: MarketingAdsForm, platform: AdsPlatform) {
  const lead = form.goal === "enquiries" || form.goal === "bookings";
  const to = form.destination;
  if (lead) return platform === "meta" && to?.kind === "instant-form"
    ? { goal: "lead_generation", leadGenFormId: to.formId } : undefined;
  const goal = GOAL[form.goal];
  return goal ? { goal } : undefined;
}
/** What this platform needs beyond the words, or why it cannot be had. */
type Parts = { why: string; mend: AdsMend; parts?: never;
  file?: never; video?: never; second?: never }
  | { why?: never; mend?: never; parts: object; file?: string;
    video?: boolean; second?: string };

async function partsOf(d: ZernioPortDeps, client: string,
  form: MarketingAdsForm, c: AdsCreative): Promise<Parts> {
  const b = await d.business(client);
  const made = goalOf(form, c.platform);
  if (!made) return { mend: "goal" as const, why: `an ad for the goal `
    + `"${form.goal}" cannot be made on ${c.platform}` };
  const goal = made.goal;
  const needsFile = { meta: "image or film", tiktok: "film",
    pinterest: "image", x: "" }[c.platform as "x"];
  const fits = c.media && (c.platform !== "tiktok"
    || c.media.kind === "video") && (c.platform !== "pinterest"
    || c.media.kind === "image");
  if (needsFile && !fits) return { mend: "media" as const,
    why: `${c.platform} needs your own ${needsFile} and none is stored` };
  if ((goal === "traffic" || c.platform === "meta") && !b.site) {
    return { mend: "site" as const,
      why: "there is no website address to send people to" };
  }
  if (needsFile && !await d.address(client, c.media!.file)) {
    return { mend: "other" as const, why: "the picture could not be "
      + "shared" };
  }
  const each = apart(c, form);
  const body = each ? c.text.en : bodyOf(c, form);
  const second = each ? c.text.ar : undefined;
  const cap = c.platform === "pinterest" ? 100 : 255;
  if (c.platform !== "x" && b.name.length > cap) return {
    mend: "long" as const,
    why: "your business name is too long to be the ad's headline" };
  const two = !!(c.text.en && c.text.ar);
  if ((c.platform === "x" || two) && [body, second ?? ""].some((t) =>
    [...t].length > CAP[c.platform]!)) {
    return { mend: "long" as const,
      why: `the words are too long for ${c.platform}` };
  }
  return { ...(second ? { second } : {}),
    parts: { ...made, body, ...(c.platform === "x" ? {}
    : { headline: b.name }),
  ...(b.site ? { linkUrl: b.site } : {}),
  ...(c.platform === "meta"
    ? { callToAction: BUTTON[form.goal] ?? "CONTACT_US" } : {}),
  },
  // the file's own name stands in what is remembered: its address is
  // new at every call
  ...(needsFile ? { file: c.media!.file,
    video: c.platform === "meta" && c.media!.kind === "video" } : {}) };
}

async function follow(d: ZernioPortDeps, r: { status: number;
  body: unknown }): Promise<Job | null> {
  let j = readJob(r.body);
  const sleep = d.wait ?? (() => new Promise<void>((ok) =>
    setTimeout(ok, 2000)));
  for (let n = 0; j && (j.status === "queued" || j.status === "running")
    && n < 30; n += 1) {
    await sleep();
    const next = await d.http(jobRequest(d.key, j.id));
    j = next.status === 200 ? readJob(next.body) : null;
  }
  return j;
}

const post = (d: ZernioPortDeps, path: string, key: string,
  body: object) => d.http({ method: "POST", url: `${ZERNIO_API}/${path}`,
  headers: { ...auth(d.key), "content-type": "application/json",
    "idempotency-key": key }, body: JSON.stringify(body) })
  .catch(() => ({ status: 0, body: null }));

const UNKNOWN = "outcome unknown: the create got no clear answer";
type Sent = { hash: string; sent?: object; first?: number };

/** A 4xx that says it was not done; 408, 409 and a key still being
 * processed (409 or 422, docs.zernio.com/v2/errors) say nothing of it. */
const refusal = (status: number, body: unknown) => status >= 400
  && status < 500 && status !== 408 && status !== 409
  && (body as { error?: { code?: unknown } } | null)?.error?.code
    !== "idempotency_conflict";

/** No clear answer to a change: it may or may not have been made. */
const lost = (status: number, body: unknown, j: Job | null) => j
  ? j.status === "queued" || j.status === "running"
  : !refusal(status, body);

/** Sends once per body. A clean refusal frees the next, corrected, body;
 * an unclear answer keeps the order locked to the same one: the account
 * is searched first, and only when it holds no such campaign is it sent
 * again as it was, answered with the same job. */
async function create(d: ZernioPortDeps, x: AdsPlatform, at: string,
  ref: string, body: { name: string } & Record<string, unknown>,
  file: string,
  share: () => Promise<object | undefined>):
Promise<{ id: string; adSet?: string }
  | { why: string; mend?: AdsMend; retry?: true }> {
  // the file counts by its own name, never by an address of it
  const hash = createHash("sha256").update(JSON.stringify([body, file]))
    .digest("hex");
  const held = await d.records.get<Sent>(SENT, at);
  const now = d.ms?.() ?? Date.now();
  if (held?.hash && held.hash !== hash) return { why: UNKNOWN,
    mend: "unknown" };
  // one that joins an ad group is sent again under its own key, which
  // the service answers with the same job
  if (held?.hash && !body["adSetId"]) {
    const found = await findByName(d, x, ref, body.name);
    if (found.kind === "found") return { id: found.id };
    if (found.kind === "unclear") return { why: `${UNKNOWN}. It is not `
      + `sent again: look in the ad account for “${body.name}” before `
      + "anything is made", mend: "unknown" };
  }
  // past the key's life a second send could make a second campaign
  if (held?.hash && !(now - (held.first ?? 0) < RESEND_HOURS * 36e5)) {
    return { why: `${UNKNOWN}. It is not sent again: look in the ad `
      + `account for “${body.name}” before anything `
      + "is made", mend: "unknown" };
  }
  const address = held?.sent ?? await share();
  if (!address) return { why: "the picture could not be shared",
    retry: true };
  await d.records.put(SENT, at, { hash, sent: address,
    first: held?.hash ? held.first ?? 0 : now } satisfies Sent);
  const r = await post(d, `ad-accounts/${encodeURIComponent(ref)}/ads`,
    hash, { ...body, ...address });
  if (r.status === 429) {
    // an earlier send that got no answer still counts
    if (!held?.hash) await d.records.put(SENT, at, { hash: "" });
    return { why: "the platform asked us to wait", retry: true };
  }
  if (refusal(r.status, r.body)) {
    // refused now says nothing of an earlier send that got no answer
    if (held?.hash) return { why: UNKNOWN, mend: "unknown" };
    await d.records.put(SENT, at, { hash: "" });
    return { why: `the platform refused the ad (${r.status})`,
      mend: "refused" };
  }
  const j = r.status >= 200 && r.status < 300 ? await follow(d, r) : null;
  if (j?.status === "failed") {
    await d.records.put(SENT, at, { hash: "" });
    return { why: "the platform refused the ad", mend: "refused" };
  }
  const result = (j?.result ?? {}) as { platformCampaignId?: unknown;
    platformAdSetId?: unknown;
    ads?: { platformCampaignId?: unknown }[] };
  const id = result.platformCampaignId
    ?? result.ads?.[0]?.platformCampaignId;
  const set = result.platformAdSetId;
  return typeof id === "string" && id
    ? { id, ...(typeof set === "string" && set ? { adSet: set } : {}) }
    : { why: UNKNOWN, mend: "unknown" };
}

async function build(d: ZernioPortDeps, x: AdsPlatform, client: string,
  order: string, p: AdsPlatformPlan, creatives: AdsCreative[]):
Promise<AdsBuildAnswer> {
  if (p.platform !== x) return no(`this door builds ${x}`);
  const fault = planFault(p);
  if (fault) return no(fault);
  const form = await d.form(order), c = creatives[0];
  if (!form || form.client !== client) return no("no ads form on the order");
  if (!c || !p.startDate) return no("there is no approved ad to build");
  if (!p.accountRef) return no("the ad account is not known: name it on "
    + "the form", "account");
  const account = await d.account(client, x, p.accountRef);
  if (!account) return no("the ad account could not be read", "account");
  if (account.currency !== "AED") return no("the ad account is not in "
    + "dirhams", "currency");
  if (account.timeZone && account.timeZone !== "Asia/Dubai") return no(
    "the ad account's time zone is not Dubai", "timezone");
  const made = await partsOf(d, client, form, c);
  if (!made.parts) return no(made.why!, made.mend);
  const endDate = plusDays(p.startDate, p.days - 1);
  if (endDate < d.today()) return no("the days of the plan are over",
    "ended");
  const at = `${client}/${order}/${x}/${p.adAccountId}/`
    + `${p.startDate}/${p.dailyAed}`;
  const name = `MubinFlow - Marketing ${order} ${x} ${createHash("sha256")
    .update(`${p.accountRef}/${p.startDate}/${p.dailyAed}/${p.days}`)
    .digest("hex").substring(0, 8)}`;
  const share = async () => {
    if (!made.file) return {};
    const url = await d.address(client, made.file);
    if (!url) return undefined;
    return made.video ? { video: { url } } : { imageUrl: url };
  };
  const sent = await create(d, x, at, p.accountRef, {
    accountId: p.adAccountId, adAccountId: p.accountRef, ...made.parts,
    name,
    budgetAmount: p.dailyAed, budgetType: "daily",
    // off at the campaign alone: a resume writes only that switch
    campaignStatus: "PAUSED", adSetStatus: "ACTIVE", adStatus: "ACTIVE",
    countries: ["AE"], startDate: `${p.startDate}T00:00:00+04:00`,
    endDate: `${endDate}T23:59:59+04:00` }, made.file ?? "", share);
  if (!("id" in sent)) return { ...no(sent.why, sent.mend),
    ...(sent.retry ? { retry: true } : {}) };
  if (made.second) {
    // the ad group keeps its goal
    const { goal: _goal, ...parts } = made.parts as { goal?: string };
    const set = sent.adSet ?? await d.records.get<string>(SENT, `${at}/set`);
    if (!set) return no(`the campaign “${name}” is made but its ad group `
      + "is not known: look in the ad account before the Arabic ad is "
      + "added", "unknown");
    await d.records.put(SENT, `${at}/set`, set);
    const also = await create(d, x, `${at}/ar`, p.accountRef, {
      ...parts, accountId: p.adAccountId, adAccountId: p.accountRef,
      body: made.second, name: `${name} ar`, adSetId: set,
      adStatus: "ACTIVE" }, made.file ?? "", share);
    if (!("id" in also)) return { ...no(also.why, also.mend),
      ...(also.retry ? { retry: true } : {}) };
  }
  await d.records.put(BUILT, `${client}/${sent.id}`,
    { order, platform: x, endDate } satisfies Record_);
  return { ok: true, built: { platform: x, campaignId: sent.id,
    status: "paused", dailyAed: p.dailyAed, totalAed: p.totalAed,
    dailyOnly: true } };
}

async function start(d: ZernioPortDeps, x: AdsPlatform, client: string,
  built: AdsBuilt, approval: AdsMoneyApproval,
  intent: string = randomUUID()) {
  if (approval.how !== "client-signed-in"
    || !(approval.totalAed >= built.totalAed)) {
    throw new Error("no approval of the client for this campaign");
  }
  const at = `${client}/${built.campaignId}`;
  const made = await d.records.get<Record_>(BUILT, at);
  if (!made) throw new Error(`${x}: not a campaign we made`);
  if (d.today() > made.endDate) throw new StartRefused("ended",
    `the campaign's last day, ${made.endDate}, has passed`);
  const r = await post(d, "campaigns/status-changes",
    `active:${built.campaignId}:${intent}`, { status: "active", campaigns: [{
      platformCampaignId: built.campaignId,
      platform: ZERNIO_PLATFORM[x] }] });
  const j = await follow(d, r).catch(() => null);
  if (!j || !pausedOk(j)) {
    const why = `${x}: the campaign was not started`;
    throw lost(r.status, r.body, j) ? new AnswerLost(why) : new Error(why);
  }
  await d.records.put(BUILT, at, { ...made, running: true });
}

export function zernioCampaignPort(d: ZernioPortDeps, x: AdsPlatform):
AdsCampaignPort {
  return {
    build: (client, order, p, creatives) =>
      build(d, x, client, order, p, creatives),
    start: (client, _order, built, approval, intent) =>
      start(d, x, client, built, approval, intent),
  };
}
