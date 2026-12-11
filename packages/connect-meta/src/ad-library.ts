// Rivals' running ads, from Meta's own Ad Library API (`ads_archive`,
// read 2026-12-11 at
// https://developers.facebook.com/docs/graph-api/reference/ads_archive/).
// The page says ads that did not reach any place in the EU are
// returned only when they are about social issues, elections or
// politics. So for the UAE the API cannot show a rival's ordinary ads:
// an empty answer is "not given", never "no ads", and the answer
// carries the public Library page for a person to look at by hand.
// Nothing is scraped from that page.
import {
  marketingOk, marketingRefuse, type MarketingReadAnswer,
} from "@payroll/marketing/marketing";
import type { MetaCtx } from "./ctx";
import { graph, isId, type Ans, type Json } from "./graph";
import { openSession } from "./session";

export const AD_LIBRARY_PAGE = "https://developers.facebook.com/docs/"
  + "graph-api/reference/ads_archive/";
export const AD_LIBRARY_BY_HAND = "https://www.facebook.com/ads/library/";
const FIELDS = "id,page_id,page_name,ad_delivery_start_time,"
  + "ad_delivery_stop_time,ad_snapshot_url,publisher_platforms,languages,"
  + "ad_creative_link_titles";
const MAX_PAGES = 10;
const MAX_ADS = 50;
const COUNTRY = /^[A-Z]{2}$/;
const bad = (m: string) => marketingRefuse("invalid-input", m);

const NOT_COVERED = { what: "commercial ads that reached only the UAE",
  why: "Meta's Ad Library API returns ads that did not reach the EU only "
    + "when they are about social issues, elections or politics; an "
    + "empty list is therefore not proof that a rival runs no ads" };

/** What the call asks, checked; the ids are digits and at most ten. */
function ask(params: Record<string, string> | undefined) {
  const ids = (params?.pageIds ?? "").split(",").map((x) => x.trim())
    .filter(Boolean);
  const country = (params?.country ?? "AE").toUpperCase();
  if (ids.length < 1 || ids.length > MAX_PAGES || !ids.every(isId)) {
    return bad(`pageIds: one to ${MAX_PAGES} Facebook Page ids, digits `
      + "only, separated by commas");
  }
  if (!COUNTRY.test(country)) return bad("country: a two-letter code");
  const status = params?.status === "ALL" ? "ALL" : "ACTIVE";
  return marketingOk({ ids, country, status });
}

/** Active ads of up to ten named Pages, with what the API leaves out. */
export async function rivalAds(ctx: MetaCtx, client: string,
  platform: MarketingReadAnswer["platform"],
  params: Record<string, string> | undefined):
  Ans<{ answer: MarketingReadAnswer }> {
  const q = ask(params);
  if (!q.ok) return q;
  const o = await openSession(ctx, client, platform);
  if (!o.ok) return o;
  const t = await ctx.o.clock.now();
  const r = await graph(ctx, { client, platform }, o.session.user,
    "ads_archive", { search_page_ids: q.ids.join(","),
      ad_reached_countries: `['${q.country}']`,
      ad_active_status: q.status, fields: FIELDS, limit: MAX_ADS });
  if (!r.ok) return r;
  const rows: Json[] = Array.isArray(r.json.data) ? r.json.data : [];
  const ads = rows.slice(0, MAX_ADS).map((a) => ({ id: String(a.id),
    pageId: String(a.page_id), pageName: String(a.page_name ?? ""),
    startedOn: a.ad_delivery_start_time, stoppedOn:
    a.ad_delivery_stop_time, snapshot: a.ad_snapshot_url,
    platforms: a.publisher_platforms, languages: a.languages }));
  const notRead = [{ what: "spend, impressions and reach", why: "the "
    + "API gives them only for political and issue ads" }];
  if (q.country !== "AE" || ads.length === 0) notRead.unshift(NOT_COVERED);
  return marketingOk({ answer: { asData: true, platform, data: {
    source: { kind: "meta-ad-library", page: AD_LIBRARY_PAGE,
      readOn: "2026-12-11" },
    readAt: t.ok ? t.instant : "1970-01-01T00:00:00.000Z",
    country: q.country, status: q.status, ads, notRead,
    complete: !r.json.paging?.next,
    byHand: `${AD_LIBRARY_BY_HAND}?active_status=active&ad_type=all&`
      + `country=${q.country}: a person may look at the public page; it `
      + "is not read by a program" } } });
}
