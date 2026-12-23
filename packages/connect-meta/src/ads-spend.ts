// Spend and results by day from the account's insights, and the
// account's own spending limit. Page: Ad Account Insights (read
// 2026-12-07; dated 2026-08-06 on the page, v25.0): fields `spend`,
// `impressions`, `reach`, `clicks`, `results`, `cost_per_result`,
// `attribution_setting`, `account_currency`, `date_start`; params
// `level` (ad, adset, campaign, account), `time_increment` (1 is a
// day) and `time_range` (`since`, `until`). A figure Meta leaves out
// is "not given", never 0. The page does not describe the shape of
// `results`, so it is passed on as data.
import type { MarketingReadAnswer } from "@payroll/marketing/marketing";
import { marketingOk, marketingRefuse } from "@payroll/marketing/marketing";
import { openAds, type Opened } from "./ads-account";
import { now } from "./ads-record";
import { daysBetween, isDay } from "./days";
import type { MetaCtx } from "./ctx";
import { graph, isCursor, isId, type Ans, type Json } from "./graph";

const MAX_DAYS = 90;
const NOT_GIVEN = "not given";
export const SPEND_PAGE = "https://developers.facebook.com/docs/"
  + "marketing-api/reference/ad-account/insights";
export const LEVELS = ["campaign", "adset", "ad"] as const;
type Level = (typeof LEVELS)[number];
const bad = (m: string) => marketingRefuse("invalid-input", m);

export const spanBad = (from: unknown, to: unknown) =>
  !isDay(from) || !isDay(to) || from > to ? "days"
    : daysBetween(from, to).length > MAX_DAYS
      ? `at most ${MAX_DAYS} days` : undefined;

/** Every row of one insights read, page by page (at most 20). */
async function rows(ctx: MetaCtx, client: string, o: Opened,
  level: Level, fields: string, from: string, to: string):
  Ans<{ rows: Json[] }> {
  const out: Json[] = [];
  let after: string | undefined;
  for (let n = 0; n < 20; n++) {
    const r = await graph(ctx, { client, platform: "meta-ads" }, o.token,
      `act_${o.acct}/insights`, { level, fields, time_increment: 1,
        time_range: JSON.stringify({ since: from, until: to }),
        limit: 500, ...(after ? { after } : {}) });
    if (!r.ok) return r;
    out.push(...(Array.isArray(r.json.data) ? r.json.data : []));
    const next = r.json.paging?.cursors?.after;
    if (!r.json.paging?.next || !isCursor(next)) {
      return marketingOk({ rows: out });
    }
    after = next;
  }
  return marketingRefuse("platform-error", "more than 10000 rows");
}

/** The platform's spend for each campaign and day. A day without a
 * row is listed in `notGiven`; a campaign the store does not know
 * is listed in `unmapped`. */
export async function readSpend(ctx: MetaCtx, client: string,
  i: { from: unknown; to: unknown }): Ans<object> {
  const e = spanBad(i?.from, i?.to);
  if (e) return bad(e);
  const o = await openAds(ctx, client);
  if (!o.ok) return o;
  const from = String(i.from), to = String(i.to);
  const r = await rows(ctx, client, o, "campaign",
    "spend,account_currency,campaign_id,date_start", from, to);
  if (!r.ok) return r;
  const known = await ctx.o.store.list(client, "platform-campaign");
  if (!known.ok) return marketingRefuse("platform-error",
    "our campaigns could not be listed, so no spend was mapped");
  const ours = new Map(known.records.map((x) =>
    [x.record.platformCampaignIdData, x.record.id]));
  const spend: object[] = [], unmapped: object[] = [];
  const seen = new Set<string>();
  for (const x of r.rows) {
    const day = String(x.date_start), id = ours.get(String(x.campaign_id));
    if (!isDay(day) || !/^\d{1,12}(\.\d{1,6})?$/.test(String(x.spend))
      || !/^[A-Z]{3}$/.test(String(x.account_currency))) continue;
    seen.add(day);
    const row = { platform: "meta-ads" as const, day,
      reported: { value: String(x.spend),
        currency: String(x.account_currency) } };
    if (id) spend.push({ ...row, campaign: id });
    else unmapped.push({ ...row, platformCampaign: String(x.campaign_id) });
  }
  return marketingOk({ spend, unmapped, notGiven: daysBetween(from, to)
    .filter((d) => !seen.has(d)) });
}

const FIELDS = "spend,impressions,reach,clicks,results,cost_per_result,"
  + "attribution_setting,account_currency,date_start,campaign_id,"
  + "adset_id,ad_id";
const FIGURES = ["spend", "impressions", "reach", "clicks", "results",
  "cost_per_result", "attribution_setting"];

/** One row as data: each figure as Meta gave it, or "not given". */
export function figures(x: Json, level: Level) {
  const id = x[`${level}_id`];
  return { day: x.date_start, [level]: isId(id) ? id : NOT_GIVEN,
    ...Object.fromEntries(FIGURES.map((f) => [f, x[f] === undefined
      || x[f] === null ? NOT_GIVEN : x[f]])) };
}

/** Results by day for campaigns, ad sets and ads, with the attribution
 * setting each row carries (its own `attribution_setting`; with no
 * `action_attribution_windows` the page says Meta's default is used). */
export async function readResults(ctx: MetaCtx, client: string,
  i: { from: unknown; to: unknown }):
  Ans<{ answer: MarketingReadAnswer }> {
  const e = spanBad(i?.from, i?.to);
  if (e) return bad(e);
  const o = await openAds(ctx, client);
  if (!o.ok) return o;
  const from = String(i.from), to = String(i.to);
  const data: Record<string, unknown> = { platform: "meta-ads",
    readAt: await now(ctx), span: { from, to },
    source: { page: SPEND_PAGE, readOn: "2026-12-07" },
    attribution: "as each row's attribution_setting says; no "
      + "action_attribution_windows was asked, so Meta's default holds" };
  for (const level of LEVELS) {
    const r = await rows(ctx, client, o, level, FIELDS, from, to);
    if (!r.ok) return r;
    data[`${level}s`] = r.rows.map((x) => figures(x, level));
  }
  return marketingOk({ answer: { asData: true, platform:
    "meta-ads" as never, data } });
}
