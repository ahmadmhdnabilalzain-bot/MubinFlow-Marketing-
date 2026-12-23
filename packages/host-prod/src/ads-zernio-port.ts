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
  StartRefused, type AdsBuildAnswer, type AdsBuilt, type AdsCampaignPort,
  type AdsCreative, type AdsMend, type AdsMoneyApproval,
  type AdsPlatform, type AdsPlatformPlan, type ServiceRecords,
} from "@payroll/marketing-worker-service";
import type { MarketingAdsForm } from "@payroll/contract";
import { planFault } from "./ads-ports-meta";
import { ZERNIO_PLATFORM } from "./ads-run-door";

export const ZERNIO_WRITERS = ["meta", "tiktok", "x",
  "pinterest"] as const;
const BUILT = "ads-zernio-built", SENT = "ads-zernio-send";

export type ZernioAccount = { currency: string | null;
  timeZone: string | null };
export type ZernioPortDeps = { key: string; http: Http;
  records: ServiceRecords; today(): string; wait?: () => Promise<void>;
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
const GOAL = { followers: "engagement", awareness: "awareness" } as
  Record<string, string>;
const CAP = { meta: 2000, tiktok: 100, x: 255, pinterest: 500 } as
  Record<string, number>;

/** The words sent: the form's languages, both when both fit. */
export function bodyOf(c: AdsCreative, form: MarketingAdsForm): string {
  const en = form.languages.includes("english");
  const ar = form.languages.some((l) => l !== "english");
  const both = `${c.text.en}\n${c.text.ar}`;
  if (en && ar && [...both].length <= CAP[c.platform]!) return both;
  return en ? c.text.en : c.text.ar;
}

/** What this platform needs beyond the words, or why it cannot be had. */
async function partsOf(d: ZernioPortDeps, client: string,
  form: MarketingAdsForm, c: AdsCreative) {
  const b = await d.business(client);
  const goal = GOAL[form.goal] ?? "traffic";
  const needsFile = { meta: "image or film", tiktok: "film",
    pinterest: "image", x: "" }[c.platform as "x"];
  const fits = c.media && (c.platform !== "tiktok"
    || c.media.kind === "video") && (c.platform !== "pinterest"
    || c.media.kind === "image");
  if (needsFile && !fits) return { why: `${c.platform} needs your own `
    + `${needsFile} and none is stored` };
  if ((goal === "traffic" || c.platform === "meta") && !b.site) {
    return { why: "there is no website address to send people to" };
  }
  const url = needsFile && c.media
    ? await d.address(client, c.media.file) : undefined;
  if (needsFile && !url) return { why: "the picture could not be shared" };
  const body = bodyOf(c, form);
  const cap = c.platform === "pinterest" ? 100 : 255;
  if (c.platform !== "x" && b.name.length > cap) return { why: "your "
    + "business name is too long to be the ad's headline" };
  if (c.platform === "x" && [...body].length > 255) return { why:
    "the words are too long for X" };
  return { parts: { goal, body, ...(c.platform === "x" ? {}
    : { headline: b.name }),
  ...(b.site ? { linkUrl: b.site } : {}),
  ...(c.platform === "meta" ? { callToAction: "LEARN_MORE" } : {}),
  ...(url ? c.platform === "meta" && c.media!.kind === "video"
    ? { video: { url } } : { imageUrl: url } : {}) } };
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

/** Sends once per body. A clean refusal frees the next, corrected, body;
 * an unclear answer keeps the order locked to the same one, which the
 * service answers with the same job. */
async function create(d: ZernioPortDeps, at: string, ref: string,
  body: object): Promise<{ id: string } | { why: string; mend?: AdsMend }> {
  const hash = createHash("sha256").update(JSON.stringify(body))
    .digest("hex");
  const held = await d.records.get<{ hash: string }>(SENT, at);
  if (held?.hash && held.hash !== hash) return { why: UNKNOWN,
    mend: "unknown" };
  await d.records.put(SENT, at, { hash });
  const r = await post(d, `ad-accounts/${encodeURIComponent(ref)}/ads`,
    hash, body);
  if (r.status >= 400 && r.status < 500 && r.status !== 429) {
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
    ads?: { platformCampaignId?: unknown }[] };
  const id = result.platformCampaignId
    ?? result.ads?.[0]?.platformCampaignId;
  return typeof id === "string" && id ? { id }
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
    + "the form", "refused");
  const account = await d.account(client, x, p.accountRef);
  if (!account) return no("the ad account could not be read");
  if (account.currency !== "AED") return no("the ad account is not in "
    + "dirhams", "currency");
  if (account.timeZone && account.timeZone !== "Asia/Dubai") return no(
    "the ad account's time zone is not Dubai", "timezone");
  const made = await partsOf(d, client, form, c);
  if (!made.parts) return no(made.why!, "words");
  const endDate = plusDays(p.startDate, p.days - 1);
  if (endDate < d.today()) return no("the days of the plan are over",
    "ended");
  const sent = await create(d, `${client}/${order}/${x}/${p.adAccountId}/`
    + `${p.startDate}/${p.dailyAed}`, p.accountRef, {
    accountId: p.adAccountId, adAccountId: p.accountRef, ...made.parts,
    name: `MubinFlow - Marketing ${order} ${x} ${createHash("sha256")
      .update(`${p.accountRef}/${p.startDate}/${p.dailyAed}/${p.days}`)
      .digest("hex").substring(0, 8)}`,
    budgetAmount: p.dailyAed, budgetType: "daily", status: "PAUSED",
    countries: ["AE"], startDate: `${p.startDate}T00:00:00+04:00`,
    endDate: `${endDate}T23:59:59+04:00` });
  if (!("id" in sent)) return no(sent.why, sent.mend);
  await d.records.put(BUILT, `${client}/${sent.id}`,
    { order, platform: x, endDate } satisfies Record_);
  return { ok: true, built: { platform: x, campaignId: sent.id,
    status: "paused", dailyAed: p.dailyAed, totalAed: p.totalAed } };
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
  const j = await follow(d, r);
  if (!j || !pausedOk(j)) throw new Error(`${x}: the campaign was not `
    + "started");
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
