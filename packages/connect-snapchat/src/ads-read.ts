// Ad spend by day and campaign from Snapchat's Ads API (read
// 2026-12-10): `GET adsapi.snapchat.com/v1/adaccounts/{id}/stats?
// breakdown=campaign&granularity=DAY&fields=...&start_time&end_time`
// (day boundaries, at most 31 days; an answer too large is refused
// `E9001`, which the words pass on), the account's currency from
// `GET /v1/adaccounts/{id}` and campaign names from `.../campaigns`
// (paged by `paging.next_link`). Read only: nothing is created,
// changed or paused.
import { adSpendSpans, type AdSpendRead } from "@payroll/contract";
import { marketingOk, marketingRefuse, type MarketingAnswer,
  type MarketingConnectorCode } from "@payroll/marketing/marketing";
import { isUuid, send, type Json } from "./api";
import type { SnapCtx, SnapchatOptions } from "./ctx";
import { daysBetween, isDay } from "./days";
import { fetchHttp, withTimeout } from "./http";
import { memoryLedger } from "./ledger";
import { liveSession } from "./session";
import { AD_FIELDS, campaignNames, snapchatAdRows, type NotRead }
  from "./ads-read-rows";

const ADS = "https://adsapi.snapchat.com/v1";
const MAX_SPAN = 93, CHUNK = 31, MAX_PAGES = 5;
type Ans<T extends object> = Promise<MarketingAnswer<T,
  MarketingConnectorCode>>;
export type AdSpendInput = { account: string; from: string; to: string };
const bad = (m: string) => marketingRefuse("invalid-input", m);
const nextDay = (d: string) => new Date(Date.parse(d) + 86_400_000)
  .toISOString().slice(0, 10);

const get = (ctx: SnapCtx, client: string, tok: string, url: string) =>
  send(ctx, { client, platform: "snapchat-ads" }, tok,
    { method: "GET", url });

async function currencyOf(ctx: SnapCtx, client: string, tok: string,
  acct: string): Ans<{ currency: string }> {
  const r = await get(ctx, client, tok, `${ADS}/adaccounts/${acct}`);
  if (!r.ok) return r;
  const c = r.json.adaccounts?.[0]?.adaccount?.currency;
  return typeof c === "string" && /^[A-Z]{3}$/.test(c)
    ? marketingOk({ currency: c }) : marketingRefuse("platform-error",
      "Snapchat gave no currency for the ad account");
}

async function names(ctx: SnapCtx, client: string, tok: string,
  acct: string, into: Map<string, string>, notRead: NotRead[]):
  Promise<void> {
  let url: string | undefined = `${ADS}/adaccounts/${acct}/campaigns`
    + "?limit=200";
  for (let n = 0; url && n < MAX_PAGES; n += 1) {
    const r = await get(ctx, client, tok, url);
    if (!r.ok) {
      notRead.push({ what: "campaign names", why: r.message });
      return;
    }
    campaignNames(r.json, into);
    const next: unknown = r.json.paging?.next_link;
    url = typeof next === "string" && next.startsWith(`${ADS}/`)
      ? next : undefined;
  }
}

function statsUrl(acct: string, s: { from: string; to: string }) {
  const q = new URLSearchParams({ breakdown: "campaign",
    granularity: "DAY", fields: AD_FIELDS.join(","),
    start_time: `${s.from}T00:00:00.000`,
    end_time: `${nextDay(s.to)}T00:00:00.000` });
  return `${ADS}/adaccounts/${acct}/stats?${q}`;
}

async function read(ctx: SnapCtx, client: string, i: AdSpendInput):
  Ans<{ read: AdSpendRead }> {
  if (!isUuid(i?.account) || !isDay(i.from) || !isDay(i.to)
    || i.from > i.to) return bad("account or days");
  if (daysBetween(i.from, i.to).length > MAX_SPAN) return bad(
    `at most ${MAX_SPAN} days in one read`);
  const o = await liveSession(ctx, client);
  if (!o.ok) return o;
  const tok = o.session.access, notRead: NotRead[] = [];
  const cur = await currencyOf(ctx, client, tok, i.account);
  if (!cur.ok) return cur;
  const byId = new Map<string, string>(), rows = [];
  await names(ctx, client, tok, i.account, byId, notRead);
  for (const s of adSpendSpans(i.from, i.to, CHUNK)) {
    const r = await get(ctx, client, tok, statsUrl(i.account, s));
    if (!r.ok) return r;
    rows.push(...snapchatAdRows(r.json as Json, cur.currency, byId,
      notRead));
  }
  notRead.push({ what: "conversions other than purchases",
    why: "only conversion_purchases is counted as conversions" });
  return marketingOk({ read: { platform: "snapchat", from: i.from,
    to: i.to, rows, notRead } });
}

/** The reader over a connector's own context, so that the two renew
 * the token as one. */
export const adSpendOf = (ctx: SnapCtx) => ({
  readAdSpend: (client: string, i: AdSpendInput) => read(ctx, client, i) });

/** The ad-spend reader; it shares the link of the connector. */
export function createSnapchatAdSpend(o: SnapchatOptions) {
  const ctx: SnapCtx = { o, http: withTimeout(o.http ?? fetchHttp,
    o.timeoutMs ?? 30_000), blocked: new Map(), known: new Set(),
  ledger: o.ledger ?? memoryLedger(), flying: new Map() };
  return adSpendOf(ctx);
}
