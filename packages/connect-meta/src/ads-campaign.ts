// `createCampaign` and `updateCampaign` for Meta. A plan is checked
// before any request (shape, category, caller's limit, audiences),
// then the account is read, then the campaign is built paused. The
// plan's ad sets are its audiences and its ads are its creatives,
// each creative an existing Facebook post named in the settings.
import {
  MarketingCampaignSpec, type MarketingAudienceSpec,
} from "@payroll/contract";
import {
  marketingOk, marketingParse, marketingRefuse,
  type MarketingConnector,
} from "@payroll/marketing/marketing";
import { openAds, readAcct, type Opened } from "./ads-account";
import { build, type Plan } from "./ads-build";
import { FROM_POST, resolve, type Goal } from "./ads-goal";
import { overAccount, overLimit } from "./ads-check";
import { toMinor } from "./ads-money";
import {
  biddingOf, categoriesOk, MetaSettings, objectiveOf,
} from "./ads-plan";
import { now, recordFor } from "./ads-record";
import { restricted, targetingOf } from "./ads-target";
import type { MetaCtx } from "./ctx";
import type { Ans } from "./graph";
import { once, outcomeUnknown, type Steps } from "./ledger";

type Spec = ReturnType<typeof MarketingCampaignSpec.parse>;
type Made = { spec: Spec; m: MetaSettings; auds: MarketingAudienceSpec[];
  bid: { strategy: string; needsCap: boolean }; g: Goal };
const bad = (m: string) => marketingRefuse("invalid-input", m);
const gone = (m: string) => marketingRefuse("operation-not-offered", m);
export const MAX_SETS = 10, MAX_CREATIVES = 10;

/** Everything that can be refused without a request. */
async function ready(ctx: MetaCtx, client: string, raw: unknown):
Ans<{ made: Made }> {
  const p = marketingParse(MarketingCampaignSpec, raw, "invalid-input");
  if (!p.ok) return p;
  const spec = p.value;
  if (spec.client !== client) return marketingRefuse("client-mismatch",
    "that plan belongs to another client");
  if (spec.platform.platform !== "meta-ads") return gone(
    `${spec.platform.platform} is not a Meta ad platform`);
  const s = marketingParse(MetaSettings, spec.platform.settings,
    "invalid-input");
  if (!s.ok) return s;
  return judge(ctx, client, spec, s.value);
}

async function judge(ctx: MetaCtx, client: string, spec: Spec,
  m: MetaSettings): Ans<{ made: Made }> {
  const c = spec.common, why = categoriesOk(m.specialAdCategories);
  if (why) return bad(why);
  const bid = biddingOf(c.bidding);
  if (!objectiveOf(c.objective)) return gone(`the objective `
    + `"${c.objective}" needs a destination or promoted object the plan `
    + "does not carry, or a mapping the pages read do not show");
  if (!bid) return gone("manual bidding has no matching Meta strategy");
  const lim = overLimit(m.limit, c.budget.amount, c.total);
  if (lim) return lim;
  const f = resolve(c.objective, objectiveOf(c.objective), m,
    c.creative);
  if ("why" in f) return bad(f.why);
  if (c.audiences.length > MAX_SETS || c.creative.length > MAX_CREATIVES
    || (FROM_POST.includes(c.objective)
      && c.creative.some((x) => !m.posts[x]))) return bad("up to "
    + `${MAX_SETS} audiences, and each of up to ${MAX_CREATIVES} `
    + "creatives needs its post in `posts`");
  const auds = await audiencesOf(ctx, client, c.audiences,
    m.specialAdCategories);
  return auds.ok ? marketingOk({ made: { spec, m, auds: auds.list,
    bid, g: f.g } }) : auds;
}

async function audiencesOf(ctx: MetaCtx, client: string, ids: string[],
  cats: string[]): Ans<{ list: MarketingAudienceSpec[] }> {
  const list: MarketingAudienceSpec[] = [];
  for (const id of ids) {
    const g = await ctx.o.store.get(client, "audience-spec", id);
    if (!g.ok) return marketingRefuse("not-found", "an audience of the "
      + "plan is not in the store");
    const a = g.record;
    if (a.client !== client) return marketingRefuse("client-mismatch",
      "an audience belongs to another client");
    const why = restricted(a, cats);
    if (why) return bad(why);
    // Only a targeting audience is built: any other kind would reach
    // everyone in the country instead of the people it names.
    if (a.source !== "targeting") return gone(`${a.source} audiences `
      + "are not offered for Meta plans");
    list.push(a);
  }
  return marketingOk({ list });
}

async function planOf(ctx: MetaCtx, client: string, o: Opened,
  x: Made): Ans<{ plan: Plan; currency: string }> {
  const a = await readAcct(ctx, client, o);
  if (!a.ok) return a;
  const c = x.spec.common, cur = a.acct.currency;
  const budget = toMinor(c.budget.amount, cur);
  const total = toMinor(c.total, cur);
  const cap = c.bidding.cap ? toMinor(c.bidding.cap, cur) : undefined;
  if (budget === undefined || total === undefined
    || (c.bidding.cap && cap === undefined)) return bad("an amount "
    + `does not fit the smallest unit of ${cur}`);
  if (x.bid.needsCap && cap === undefined) return bad(
    "this bidding needs a cap");
  const no = overAccount(a.acct, budget, total, c.budget.per === "day");
  if (no) return no;
  const sets = [];
  for (const au of x.auds) {
    const t = await targetingOf(ctx, client, o.token, au);
    if (!t.ok) return t;
    sets.push({ id: au.id, name: au.name, targeting: t.spec });
  }
  return marketingOk({ currency: cur, plan: shape(x, sets, budget,
    total, cap) });
}

function shape(x: Made, sets: Plan["sets"], budgetMinor: number,
  totalMinor: number, cap?: number): Plan {
  const c = x.spec.common;
  return { name: `Campaign ${x.spec.id.slice(0, 8)}`,
    objective: x.g.objective, budgetMinor, totalMinor,
    per: c.budget.per, start: c.schedule.start, end: c.schedule.end,
    bidStrategy: x.bid.strategy, ...(x.bid.needsCap ? { bidMinor: cap! }
      : {}), categories: x.m.specialAdCategories,
    ...(x.m.specialAdCategoryCountries ? { countries:
      x.m.specialAdCategoryCountries } : {}),
    goal: x.g.goal, billing: x.g.billing, sets,
    ...(x.g.destType ? { destType: x.g.destType } : {}),
    ...(x.g.promoted ? { promoted: x.g.promoted } : {}),
    ...(x.g.targeting ? { targeting: x.g.targeting } : {}),
    ...(x.g.story ? { story: x.g.story } : {}),
    ads: x.spec.common.creative.map((id) => ({ id, name:
      `Ad ${id.slice(0, 8)}`, post: x.m.posts[id] ?? "" })) };
}

async function create(ctx: MetaCtx, client: string, o: Opened, st: Steps,
  x: Made) {
  if (st.pending()) return outcomeUnknown();
  const p = await planOf(ctx, client, o, x);
  if (!p.ok) return p;
  const b = await build(ctx, client, o, st, p.plan);
  if (!b.ok) return b;
  const campaign = await recordFor(ctx, client, st, { spec: x.spec.id,
    total: x.spec.common.total, platformId: b.campaign,
    state: "paused" });
  return marketingOk({ campaign, meta: { campaign: b.campaign,
    adSets: b.sets, creatives: b.creatives, ads: b.ads,
    madeAt: await now(ctx) } });
}

/** Makes a paused campaign; a repeat with the key touches nothing. */
export async function createCampaign(ctx: MetaCtx, client: string,
  i: { idempotencyKey: string; spec: unknown }): Ans<object> {
  const r = await ready(ctx, client, i.spec);
  if (!r.ok) return r;
  const o = await openAds(ctx, client);
  if (!o.ok) return o;
  return once(ctx, client, i.idempotencyKey, "createCampaign", i,
    (st) => create(ctx, client, o, st, r.made));
}

export type Creates = Pick<MarketingConnector, "createCampaign">;
