// The Meta door of the ads order (gu-ads-meta, LEDGER 4un): the
// `AdsCampaignPort` over the Meta connector. `build` makes the whole
// campaign (campaign, ad sets, creatives, ads) PAUSED, within the plan's
// budget and the account's own limit; a plan above either is refused with
// a reason and nothing is created. `start` is the only way on: it needs
// the client's signed-in approval of the money. The door never raises a
// limit, asks for no password, and shows or stores no price of ours.
// Money is whole dirhams. What the order's form holds (objective, the
// audience, the posts the ads show) comes in through `inputs`.
import { createHash } from "node:crypto";
import type {
  MarketingAudienceSpec, MarketingCampaignSpec,
} from "@payroll/contract";
import type {
  MarketingConnector, MarketingStore, MarketingWorkerCapability,
} from "@payroll/marketing/marketing";
import type {
  AdsBuilt, AdsBuildAnswer, AdsCampaignPort, AdsCreative, AdsMoneyApproval,
  AdsPlatformPlan,
} from "@payroll/marketing-worker-service";

type Objective = MarketingCampaignSpec["common"]["objective"];
/** What the order's form gives for one Meta build. */
export type MetaInputs = { ok: true; objective: Objective;
  /** The first day of the run, an ISO instant. */
  start: string; audience: MarketingAudienceSpec;
  /** Each creative's existing Facebook post (`page_post`). */
  posts: Record<string, string>; placements: string[];
  optimizationGoal?: string; billingEvent?: string;
  /** Where Meta sends people, for leads, sales and installs. */
  destination?: Record<string, unknown> }
  | { ok: false; why: string };
/** The account as the connector's `ads.account` answers. */
export type MetaAccount = { ok: true; account: { id: string; currency: string;
  active: boolean; limit: string; left: string } } | { ok: false;
  message?: string };

export type MetaAdsDeps = {
  meta: Pick<MarketingConnector, "createCampaign" | "activate" | "pause">;
  /** The `worker` capability, held by the order machine alone. */
  cap: MarketingWorkerCapability; store: MarketingStore;
  account: (client: string) => Promise<MetaAccount>;
  inputs: (client: string, order: string, p: AdsPlatformPlan,
    creatives: AdsCreative[]) => Promise<MetaInputs>;
};

const DAY = 86_400_000;
const no = (why: string): AdsBuildAnswer => ({ ok: false, why });
/** A stable id from words: a repeat of a build or a start is the same. */
function uuidOf(...w: string[]): string {
  const h = createHash("sha256").update(w.join("\u0001")).digest("hex");
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-4${h.slice(13, 16)}-8`
    + `${h.slice(17, 20)}-${h.slice(20, 32)}`;
}
const aed = (n: number) => `${n}.00`;
const whole = (n: number) => Number.isInteger(n) && n > 0;

/** Why a plan cannot be built, or undefined. No request is made. */
export function planFault(p: AdsPlatformPlan): string | undefined {
  if (![p.dailyAed, p.days, p.totalAed].every(whole)) return "the plan "
    + "holds whole dirhams and whole days above zero";
  if (p.dailyAed * p.days > p.totalAed) return "the daily budget over "
    + "the days is above the plan's total";
  if (p.dailyAed > p.totalAed) return "the daily budget is above the total";
  return undefined;
}

/** Why the account cannot take the plan, or undefined. */
export function accountFault(a: MetaAccount, p: AdsPlatformPlan):
string | undefined {
  if (!a.ok) return `the ad account could not be read${a.message
    ? `: ${a.message}` : ""}`;
  const x = a.account;
  if (x.id !== p.adAccountId) return "the plan names another ad account "
    + "than the one chosen";
  if (x.currency !== "AED") return "the ad account is not in dirhams";
  if (!x.active) return "the ad account is not active";
  const left = Number(x.left);
  if (x.limit !== "none" && !(left >= p.totalAed)) return "the plan "
    + `(AED ${p.totalAed}) is above what the account's own limit leaves`;
  return undefined;
}

function specOf(client: string, order: string, p: AdsPlatformPlan,
  i: Extract<MetaInputs, { ok: true }>, ids: string[], key: string):
MarketingCampaignSpec {
  const start = new Date(i.start);
  // the last Gulf day's last second, whatever hour the first day began
  const day = new Date(start.getTime() + 4 * 36e5).toISOString()
    .slice(0, 10);
  const end = new Date(Date.parse(`${day}T00:00:00+04:00`)
    + p.days * DAY - 1000).toISOString();
  return { id: uuidOf("spec", key), client,
    period: `${i.start.slice(0, 10)}-${p.days}d`,
    statusAtCreation: "paused", common: { objective: i.objective,
      budget: { amount: aed(p.dailyAed), per: "day" },
      total: aed(p.totalAed), schedule: { start: start.toISOString(),
        end }, audiences: [i.audience.id], placements: i.placements,
      bidding: { strategy: "lowest-cost" }, creative: ids,
      tracking: { utm: { utm_source: "mubinflow", utm_campaign:
        order.toLowerCase().slice(0, 40) } } },
    platform: { platform: "meta-ads", settings: { limit: aed(p.totalAed),
      specialAdCategories: ["NONE"], posts: i.posts,
      ...(i.optimizationGoal ? { optimizationGoal: i.optimizationGoal }
        : {}), ...(i.billingEvent ? { billingEvent: i.billingEvent }
        : {}), ...(i.destination ? { destination: i.destination }
        : {}) } } } as MarketingCampaignSpec;
}

async function keepAudience(d: MetaAdsDeps, client: string,
  a: MarketingAudienceSpec): Promise<string | undefined> {
  if (a.client !== client) return "the audience belongs to another client";
  const have = await d.store.get(client, "audience-spec", a.id);
  if (have.ok) return undefined;
  const made = await d.store.create(client, "audience-spec", a);
  return made.ok ? undefined : "the audience could not be kept";
}

/** The Meta door. */
export function metaCampaignPort(d: MetaAdsDeps): AdsCampaignPort {
  return {
    build: (client, order, p, creatives) => buildMeta(d, client, order, p,
      creatives),
    start: (client, order, built, approval, intent) => startMeta(d, client,
      order, built, approval, intent),
  };
}

async function buildMeta(d: MetaAdsDeps, client: string, order: string,
  p: AdsPlatformPlan, creatives: AdsCreative[]): Promise<AdsBuildAnswer> {
  if (p.platform !== "meta") return no("this door builds Meta campaigns");
  const f = planFault(p) ?? accountFault(await d.account(client), p);
  if (f) return no(f);
  const i = await d.inputs(client, order, p, creatives);
  if (!i.ok) return no(i.why);
  if (Number.isNaN(Date.parse(i.start))) return no("the first day of the "
    + "run is not a date");
  const bad = await keepAudience(d, client, i.audience);
  if (bad) return no(bad);
  const key = `${client}/${order}/${p.adAccountId}/${p.dailyAed}`
    + `/${p.days}/${p.totalAed}/${i.start}`;
  const ids = creatives.map((c) => uuidOf("creative", client, order, c.id));
  const posts = Object.fromEntries(creatives.map((c, n) =>
    [ids[n]!, i.posts[c.id] ?? ""]));
  if (!ids.length || Object.values(posts).some((x) => !x)) return no(
    "every creative needs its Facebook post");
  const copy = i.destination?.["copy"] as Record<string, unknown>
    | undefined;
  // the connector names a creative by its made id, not the order's own
  const destination = copy ? { ...i.destination, copy: Object.fromEntries(
    creatives.map((c, n) => [ids[n]!, copy[c.id]])) } : i.destination;
  const spec = specOf(client, order, p, { ...i,
    ...(destination ? { destination } : {}), posts }, ids, key);
  return create(d, client, spec, key, p);
}

async function create(d: MetaAdsDeps, client: string,
  spec: MarketingCampaignSpec, key: string, p: AdsPlatformPlan):
Promise<AdsBuildAnswer> {
  const r = await d.meta.createCampaign(d.cap, client,
    { idempotencyKey: uuidOf("build", key), spec });
  if (!r.ok) return no(r.message);
  const rec = r.campaign;
  // Kept first: the pause door finds the campaign by this record.
  const kept = await d.store.create(client, "platform-campaign", rec);
  if (!kept.ok && kept.code !== "exists") return no(rec.state === "paused"
    ? "the campaign record could not be kept" : "Meta did not leave the "
      + "campaign paused and its record could not be kept: pause it by hand");
  if (rec.state !== "paused") return notPaused(d, client, key, rec.id);
  const built: AdsBuilt = { platform: "meta", campaignId: rec.id,
    status: "paused", dailyAed: p.dailyAed, totalAed: p.totalAed };
  return { ok: true, built };
}

/** Meta made a campaign that is not paused: it could spend. It is
 * paused at once through the door, then refused with the reason. */
async function notPaused(d: MetaAdsDeps, client: string, key: string,
  campaignId: string): Promise<AdsBuildAnswer> {
  const r = await d.meta.pause(d.cap, client, { idempotencyKey:
    uuidOf("pause-built", key), campaignId }).catch(
    (): { ok: false } => ({ ok: false }));
  return no(r.ok ? "Meta did not leave the campaign paused; we paused it"
    : "Meta did not leave the campaign paused, and it could not be "
      + "paused: pause it by hand");
}

async function startMeta(d: MetaAdsDeps, client: string, order: string,
  built: AdsBuilt, approval: AdsMoneyApproval, intent = ""):
Promise<void> {
  if (approval.how !== "client-signed-in"
    || !(approval.totalAed >= built.totalAed)) {
    throw new Error("no approval of the client for this campaign");
  }
  const r = await d.meta.activate(d.cap, client, { idempotencyKey:
    uuidOf("start", client, order, built.campaignId, intent),
  campaignId: built.campaignId });
  if (!r.ok) throw new Error(`the Meta campaign did not start: ${r.message}`);
}
