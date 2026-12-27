// The Google door of the ads order: `AdsCampaignPort` over the Google
// Ads writer of `connect-google`, in the client's own account. `build`
// makes a search campaign PAUSED, within the plan's daily budget, with
// its last day set; `start` is the only way on and needs the client's
// signed-in approval of the money. The words and searches are the ones
// the client wrote on the connect screen. A plan that cannot be built
// says why and nothing is made. Money is whole dirhams.
import { createHash } from "node:crypto";
import {
  adsRead, createAdsStatus, createAdsWriter, findCampaign,
  type AdsOptions, type Plan,
} from "@payroll/marketing-connect-google";
import { StartRefused, type AdsMend }
  from "@payroll/marketing-worker-service";
import type { MarketingAdsForm } from "@payroll/contract";
import type {
  AdsBuilt, AdsBuildAnswer, AdsCampaignPort, AdsCreative, AdsSeen,
  AdsMoneyApproval, AdsSearchWords,
  AdsPlatformPlan, ServiceRecords,
} from "@payroll/marketing-worker-service";
import { planFault } from "./ads-ports-meta";
import {
  GULF, openGads, TIME_ZONE, type GadsSession,
} from "./google-ads-session";
import { readerOptions, type GadsDeps } from "./google-ads-reader";

export const BUILT = "google-ads-built";
export type GadsBuiltRecord = { order: string; customer: string;
  campaign: string; ads: string[]; startDate: string; endDate: string;
  running?: boolean;
  /** When a pause of it was last confirmed. */
  stopped?: string };

/** The UAE and its two languages, as Google's constants. */
const UAE = "2784";
const LANGUAGE = { english: "1000", "modern-standard-arabic": "1019",
  "emirati-arabic": "1019" } as const;

export type GadsPortDeps = { gads: GadsDeps; records: ServiceRecords;
  form(order: string): Promise<MarketingAdsForm | undefined>;
  startDay(client: string, order: string): Promise<string | undefined>;
  /** Today in the Gulf. */
  today(): string;
  /** The client's own website. */
  site(client: string): Promise<string | undefined> };

const no = (why: string, mend?: AdsMend): AdsBuildAnswer =>
  ({ ok: false, why, ...(mend ? { mend } : {}) });
const plusDays = (day: string, n: number) => new Date(
  Date.parse(`${day}T00:00:00Z`) + n * 864e5).toISOString().slice(0, 10);

/** Why this link and form cannot take the plan, or the plan itself. */
export function googlePlan(s: GadsSession, form: MarketingAdsForm,
  order: string, p: AdsPlatformPlan, startDay: string,
  words: AdsSearchWords | undefined, site: string | undefined):
{ ok: true; plan: Plan } | { ok: false; why: string; mend?: AdsMend } {
  const account = s.accounts.find((a) => a.id === s.customer);
  if (!account || account.id !== p.adAccountId) return { ok: false,
    why: "the plan names another Google Ads account than the one chosen" };
  if (account.currency !== "AED") return { ok: false,
    why: "the Google Ads account is not in dirhams", mend: "currency" };
  if (account.timeZone !== GULF) return { ok: false, why: TIME_ZONE,
    mend: "timezone" };
  // a search ad sends people to the website: it makes no followers
  if (form.goal === "followers") return {
    ok: false, mend: "goal", why: `a search ad cannot be made for the `
      + `goal "${form.goal}"` };
  const w = words;
  if (!w) return { ok: false, why: "no approved search words are on the "
    + "order" };
  if (!site) return { ok: false, why: "there is no website address to "
    + "send people to", mend: "site" };
  // Google refuses two campaigns or budgets of one name: each build
  // of another account, budget or day has a name of its own
  const tag = createHash("sha256").update([order, account.id, p.dailyAed,
    p.days, startDay].join("/")).digest("hex").slice(0, 10);
  return { ok: true, plan: { customer: account.id, currency: "AED",
    negatives: [], campaign: { name: `MubinFlow - Marketing ${tag}`,
      dailyBudget: p.dailyAed, bidding: "MAXIMIZE_CLICKS",
      locations: [UAE], languages: [...new Set(form.languages
        .map((l) => LANGUAGE[l]))], startDate: startDay,
      endDate: plusDays(startDay, p.days - 1) },
    adGroups: [{ name: "Searches", keywords: w.keywords.map((text) =>
      ({ text, match: "PHRASE" as const })), ads: [{
      headlines: w.headlines, descriptions: w.descriptions,
      finalUrl: site }] }] } };
}

async function build(d: GadsPortDeps, client: string, order: string,
  p: AdsPlatformPlan, creatives: AdsCreative[]): Promise<AdsBuildAnswer> {
  if (p.platform !== "google") return no("this door builds Google Ads");
  const fault = planFault(p);
  if (fault) return no(fault);
  const o = await openGads(d.gads, client);
  if (!o.ok) return no(o.message);
  const form = await d.form(order);
  if (!form || form.client !== client) return no("no ads form on the order");
  const day = p.startDate ?? await d.startDay(client, order);
  if (!day) return no("the order has no stored start");
  const made = googlePlan(o.session, form, order, p, day,
    creatives[0]?.search, await d.site(client));
  // Google takes no first day in the past: then it is today
  if (made.ok && day < d.today()) made.plan.campaign.startDate = d.today();
  if (!made.ok) return no(made.why, made.mend);
  if (made.plan.campaign.endDate! < d.today()) return no("the days of the "
    + "plan are over", "ended");
  const r = await createOnce(d, client, readerOptions(d.gads, o.ref,
    client, true), made.plan, p.dailyAed, `${client}/${order}/`
    + `${made.plan.customer}/${p.dailyAed}/${p.days}/${day}`);
  if (!r.ok) return no(r.message, /outcome unknown/.test(r.message)
    ? "unknown" : r.code === "invalid-input" ? "refused" : undefined);
  const { campaign, resources } = r.written!;
  if (!campaign) return no("Google named no campaign");
  const id = campaign.split("/").pop()!;
  await d.records.put(BUILT, `${client}/${id}`, { order,
    endDate: made.plan.campaign.endDate!, startDate: day,
    customer: made.plan.customer, campaign,
    ads: resources.filter((x) => x.includes("/adGroupAds/")) } satisfies
    GadsBuiltRecord);
  const built: AdsBuilt = { platform: "google", campaignId: id,
    status: "paused", dailyAed: p.dailyAed, totalAed: p.totalAed };
  return { ok: true, built };
}

/** One create for one key. After no clear answer the account is
 * searched for the campaign's name first: what is there is taken, a
 * clear "none" lets it be sent again, and anything else holds. */
async function createOnce(d: GadsPortDeps, client: string,
  o: AdsOptions, plan: Plan, dailyBudget: number, key: string) {
  const writer = createAdsWriter({ ...o, store: d.gads.store, client });
  const limit = { dailyBudget, currency: "AED" };
  const r = await writer.create(plan, limit, key);
  if (r.ok || !/outcome unknown/.test(r.message)) return r;
  const f = await findCampaign(o, plan.customer, plan.campaign.name);
  if (f.kind === "found") return { ok: true as const,
    written: f.written };
  if (f.kind === "unclear") return r;
  await writer.reopen(key);
  const second = await writer.create(plan, limit, key);
  // the first send is still unanswered: the next call looks again
  return second.ok ? second : r;
}

/** Sets the status of a campaign this order made. */
export async function switchGads(d: GadsPortDeps, client: string,
  order: string, campaignId: string, status: "ENABLED" | "PAUSED") {
  const made = await d.records.get<GadsBuiltRecord>(BUILT,
    `${client}/${campaignId}`);
  if (!made || made.order !== order) throw new Error("google: not a "
    + "campaign of this order");
  const o = await openGads(d.gads, client);
  if (!o.ok) throw new Error(`google: ${o.message}`);
  // never in another account than the one it was built in
  const r = await createAdsStatus(readerOptions(d.gads, o.ref, client,
    true))({ customer: made.customer, campaign: made.campaign,
    ...(status === "ENABLED" ? { ads: made.ads } : {}) }, status);
  if (!r.ok && !(status === "PAUSED" && await removed(d, o.ref, client,
    made.customer, campaignId))) throw new Error(
    `google: the campaign was not ${status
    === "PAUSED" ? "paused" : "started"}: ${r.message}`);
  const { stopped: _, ...rest } = made;
  await d.records.put(BUILT, `${client}/${campaignId}`,
    { ...rest, running: status === "ENABLED",
      ...(status === "PAUSED" ? { stopped: d.today() } : {}) });
}

/** The campaign's status as Google says it now. With the sign-in gone
 * only a pause we had confirmed is known. */
export async function gadsStatus(d: GadsPortDeps, client: string,
  order: string, campaignId: string): Promise<AdsSeen> {
  const made = await d.records.get<GadsBuiltRecord>(BUILT,
    `${client}/${campaignId}`);
  if (made?.order !== order) return "unknown";
  const o = await openGads(d.gads, client);
  if (!o.ok) return made.stopped ? "paused" : "unknown";
  const r = await adsRead(readerOptions(d.gads, o.ref, client, true))
    .campaignStatus(client, { customer: made.customer,
      campaign: campaignId });
  const s = r.ok ? (r.items as { status: string }[])[0]?.status : undefined;
  if (s === "REMOVED") return "ended";
  if (s === "PAUSED") return "paused";
  // switched on but past its last day: it serves no more
  return s !== "ENABLED" ? "unknown" : d.today() > made.endDate ? "ended"
    : "live";
}

async function removed(d: GadsPortDeps, ref: string, client: string,
  customer: string, id: string): Promise<boolean> {
  const r = await adsRead(readerOptions(d.gads, ref, client, true))
    .campaignStatus(client, { customer, campaign: id });
  return r.ok && (r.items as { status: string }[])[0]?.status === "REMOVED";
}

async function start(d: GadsPortDeps, client: string, order: string,
  built: AdsBuilt, approval: AdsMoneyApproval) {
  if (approval.how !== "client-signed-in"
    || !(approval.totalAed >= built.totalAed)) {
    throw new Error("no approval of the client for this campaign");
  }
  const made = await d.records.get<GadsBuiltRecord>(BUILT,
    `${client}/${built.campaignId}`);
  if (made && d.today() > made.endDate) throw new StartRefused("ended",
    `the campaign's last day, ${made.endDate}, has passed`);
  await switchGads(d, client, order, built.campaignId, "ENABLED");
}

export function googleCampaignPort(d: GadsPortDeps): AdsCampaignPort {
  return {
    looksFirst: true,
    // days a person set in the account: the start reads our last one
    keepDates: async (client, _order, built, to) => {
      const at = `${client}/${built.campaignId}`;
      const made = await d.records.get<GadsBuiltRecord>(BUILT, at);
      if (made) await d.records.put(BUILT, at, { ...made, ...to });
    },
    build: (client, order, p, creatives) =>
      build(d, client, order, p, creatives),
    start: (client, order, built, approval) =>
      start(d, client, order, built, approval),
  };
}
