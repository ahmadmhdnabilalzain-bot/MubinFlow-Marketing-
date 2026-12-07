// A boost: an existing Facebook Page post promoted with money. Meta's
// Ad Creative page shows a creative made from `object_story_id`
// (`pageId_postId`); there is no boost call of its own, so a boost is
// a paused campaign, ad set, creative and ad, the same as a plan's.
// The port gives a boost only a post and two amounts, so the caller
// adds, as `meta`, where, for how long and under which category; each
// is refused when missing. An Instagram post is refused: the pages
// read show `source_instagram_media_id` but not a whole example.
import {
  marketingOk, marketingParse, marketingRefuse,
} from "@payroll/marketing/marketing";
import { openAds, readAcct, type Opened } from "./ads-account";
import { build, type Plan } from "./ads-build";
import { overAccount, overLimit } from "./ads-check";
import { toMinor } from "./ads-money";
import { BoostMeta, categoriesOk, objectiveOf } from "./ads-plan";
import { now, recordFor } from "./ads-record";
import type { MetaCtx } from "./ctx";
import type { Ans } from "./graph";
import { once, outcomeUnknown, type Steps } from "./ledger";
import { randomUUID } from "node:crypto";

const bad = (m: string) => marketingRefuse("invalid-input", m);
const MONEY = /^\d{1,9}\.\d{2}$/;
type In = { idempotencyKey: string; platform: unknown;
  platformPostId: unknown; amount: unknown; total: unknown;
  meta?: unknown };

async function run(ctx: MetaCtx, client: string, o: Opened, st: Steps,
  i: In, m: BoostMeta) {
  if (st.pending()) return outcomeUnknown();
  const a = await readAcct(ctx, client, o);
  if (!a.ok) return a;
  const cur = a.acct.currency;
  const amount = toMinor(String(i.amount), cur);
  const total = toMinor(String(i.total), cur);
  if (amount === undefined || total === undefined) return bad(
    `an amount does not fit the smallest unit of ${cur}`);
  const no = overAccount(a.acct, amount, total, false);
  if (no) return no;
  const start = await now(ctx);
  const end = new Date(Date.parse(start) + m.days * 86_400_000)
    .toISOString();
  const spec = st.get("spec") ?? randomUUID();
  await st.set("spec", spec);
  const plan: Plan = { name: `Boost ${String(i.platformPostId)}`,
    objective: objectiveOf(m.objective)!, budgetMinor: amount,
    totalMinor: total, per: "lifetime", start, end,
    bidStrategy: "LOWEST_COST_WITHOUT_CAP",
    categories: m.specialAdCategories,
    ...(m.specialAdCategoryCountries ? { countries:
      m.specialAdCategoryCountries } : {}),
    goal: m.optimizationGoal, billing: m.billingEvent,
    sets: [{ id: "boost", name: "Boost", targeting: JSON.stringify({
      geo_locations: { countries: m.countries } }) }],
    ads: [{ id: "post", name: "Boosted post",
      post: String(i.platformPostId) }] };
  const b = await build(ctx, client, o, st, plan);
  if (!b.ok) return b;
  const campaign = await recordFor(ctx, client, st, { spec,
    total: String(i.total), platformId: b.campaign, state: "paused" });
  return marketingOk({ campaign, meta: { campaign: b.campaign,
    adSets: b.sets, creatives: b.creatives, ads: b.ads } });
}

/** Makes a paused boost of a Facebook post. */
export async function boost(ctx: MetaCtx, client: string, i: In):
Ans<object> {
  if (i.platform === "instagram" || i.platform === "facebook"
    || i.platform !== "meta-ads") return marketingRefuse(
    "operation-not-offered", "a boost is made on the ad platform "
    + "`meta-ads`, of a Facebook post");
  if (typeof i.platformPostId !== "string"
    || !/^\d{1,30}_\d{1,30}$/.test(i.platformPostId)) {
    return marketingRefuse("operation-not-offered", "only a Facebook "
      + "post (`pageId_postId`) is boosted; Instagram posts are not");
  }
  const m = marketingParse(BoostMeta, i.meta, "invalid-input");
  if (!m.ok) return m;
  const why = categoriesOk(m.value.specialAdCategories);
  if (why) return bad(why);
  if (typeof i.amount !== "string" || typeof i.total !== "string"
    || !MONEY.test(i.amount) || !MONEY.test(i.total)) return bad(
    "amount and total are money");
  const lim = overLimit(m.value.limit, i.amount, i.total);
  if (lim) return lim;
  const o = await openAds(ctx, client);
  if (!o.ok) return o;
  return once(ctx, client, i.idempotencyKey, "boost", i,
    (st) => run(ctx, client, o, st, i, m.value));
}
