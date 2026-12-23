// Builds a paused campaign on Meta: the campaign, its ad sets, the
// ad creatives (each an existing Page post) and the ads. Every call
// is a POST of form fields to the ad account's edge, as the Creating
// sections of the Campaign, Ad Set, Ad Creative and Ad pages show
// (read 2026-12-07). Each object's id is kept as a step, so a call
// that stopped part-way goes on from there and never makes one twice.
import { marketingOk, marketingRefuse } from "@payroll/marketing/marketing";
import type { MetaCtx } from "./ctx";
import { isId, send, type Ans } from "./graph";
import { outcomeUnknown, sendOnce, type Steps } from "./ledger";
import type { Opened } from "./ads-account";
import { creativeForm } from "./ads-creative";
import { leadFormFields } from "./ads-leadform";
import type { Story } from "./ads-goal";

export type Plan = {
  name: string; objective: string; budgetMinor: number;
  per: "day" | "lifetime"; totalMinor: number;
  start: string; end: string; bidStrategy: string; bidMinor?: number;
  categories: string[]; countries?: string[];
  goal: string; billing: string;
  /** From `ads-goal.ts`: the ad set's destination and promoted
   * object, extra targeting, and the words of a story ad. */
  destType?: string; promoted?: Record<string, string>;
  targeting?: Record<string, unknown>; story?: Story;
  sets: { id: string; name: string; targeting: string }[];
  ads: { id: string; name: string; post: string }[];
};

const NAME = (s: string) => s.slice(0, 200);

/** POSTs once per step name: a step already taken is not repeated. */
async function make(ctx: MetaCtx, client: string, o: Opened, st: Steps,
  step: string, edge: string, form: Record<string, string | number>):
  Ans<{ id: string }> {
  const have = st.get(step);
  if (have) return marketingOk({ id: have });
  const r = await sendOnce(st, `make:${step}`, () => send(ctx,
    { client, platform: "meta-ads" }, o.token,
    { method: "POST", path: edge.includes("/") ? edge
      : `act_${o.acct}/${edge}`, form }));
  if (!r.ok) return r;
  // It may have been made: it is never made again blind.
  if (!isId(r.json.id)) return outcomeUnknown();
  await st.set(step, r.json.id);
  return marketingOk({ id: r.json.id });
}

function campaignForm(p: Plan): Record<string, string | number> {
  return { name: NAME(p.name), objective: p.objective, status: "PAUSED",
    special_ad_categories: JSON.stringify(p.categories),
    ...(p.countries?.length ? { special_ad_category_country:
      JSON.stringify(p.countries) } : {}),
    [p.per === "day" ? "daily_budget" : "lifetime_budget"]: p.budgetMinor,
    spend_cap: p.totalMinor, bid_strategy: p.bidStrategy };
}

function setForm(p: Plan, campaign: string, s: Plan["sets"][number]) {
  return { name: NAME(s.name), campaign_id: campaign,
    billing_event: p.billing, optimization_goal: p.goal,
    targeting: p.targeting ? JSON.stringify({ ...JSON.parse(
      s.targeting), ...p.targeting }) : s.targeting, status: "PAUSED",
    start_time: p.start, end_time: p.end,
    ...(p.destType ? { destination_type: p.destType } : {}),
    ...(p.promoted ? { promoted_object: JSON.stringify(p.promoted) }
      : {}), ...(p.bidMinor === undefined ? {}
      : { bid_amount: p.bidMinor }) };
}

type Made = { campaign: string; sets: string[]; creatives: string[];
  ads: string[] };

/** Makes everything of a plan, paused; ids come back in order. */
export async function build(ctx: MetaCtx, client: string, o: Opened,
  st: Steps, p: Plan): Ans<Made> {
  const c = await make(ctx, client, o, st, "campaign", "campaigns",
    campaignForm(p));
  if (!c.ok) return c;
  const out: Made = { campaign: c.id, sets: [], creatives: [], ads: [] };
  for (const s of p.sets) {
    const r = await make(ctx, client, o, st, `set:${s.id}`, "adsets",
      setForm(p, c.id, s));
    if (!r.ok) return r;
    out.sets.push(r.id);
  }
  const f = await formOf(ctx, client, o, st, p);
  if (!f.ok) return f;
  for (const a of p.ads) {
    const r = await make(ctx, client, o, st, `creative:${a.id}`,
      "adcreatives", creativeForm(a.name, a, p.story, f.id));
    if (!r.ok) return r;
    out.creatives.push(r.id);
  }
  return adsOf(ctx, client, o, st, p, out);
}

/** The instant form of lead ads: a new one is made on the Page
 * (`POST /{page-id}/leadgen_forms`), one already made is kept. */
async function formOf(ctx: MetaCtx, client: string, o: Opened,
  st: Steps, p: Plan): Ans<{ id?: string }> {
  const s = p.story;
  if (!s?.form) return marketingOk({ ...(s?.formId
    ? { id: s.formId } : {}) });
  return make(ctx, client, o, st, "leadform",
    `${s.pageId}/leadgen_forms`, leadFormFields(s.form));
}

async function adsOf(ctx: MetaCtx, client: string, o: Opened, st: Steps,
  p: Plan, out: Made): Ans<Made> {
  for (const [si, s] of p.sets.entries()) {
    for (const [ai, a] of p.ads.entries()) {
      const r = await make(ctx, client, o, st, `ad:${s.id}:${a.id}`,
        "ads", { name: NAME(`${a.name} / ${s.name}`),
          adset_id: out.sets[si]!, status: "PAUSED",
          creative: JSON.stringify({ creative_id: out.creatives[ai] }) });
      if (!r.ok) return r;
      out.ads.push(r.id);
    }
  }
  return marketingOk(out);
}
