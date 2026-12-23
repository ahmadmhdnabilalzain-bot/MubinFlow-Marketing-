// Ad spend by day and campaign from LinkedIn's reporting (read
// 2026-12-10): `GET adAnalytics?q=statistics&pivots=List(CAMPAIGN)&
// timeGranularity=DAILY&accounts=List(urn:li:sponsoredAccount:N)`,
// permission `r_ads_reporting`, no paging, at most 15,000 elements an
// answer (so spans of 31 days), 45 million metric values per 5
// minutes (429). The account's currency comes from `GET adAccounts/N`
// and a campaign's name from `GET adAccounts/N/adCampaigns/ID`. Read
// only: nothing is created or changed.
import {
  adSpendSpans, type AdSpendRead, type AdSpendRow,
} from "@payroll/contract";
import { marketingOk, marketingRefuse, type MarketingAnswer,
  type MarketingConnectorCode } from "@payroll/marketing/marketing";
import { rl, send } from "./api";
import { LI_VERSION, type LiCtx, type LiOptions } from "./ctx";
import { daysBetween, isDay } from "./days";
import { fetchHttp, withTimeout } from "./http";
import { memoryLedger } from "./ledger";
import { openSession } from "./session";
import { AD_FIELDS, campaignIds, dateRange, linkedinAdRows,
  type NotRead } from "./ads-read-rows";

type Ans<T extends object> = Promise<MarketingAnswer<T,
  MarketingConnectorCode>>;
export type AdSpendInput = { account: string; from: string; to: string };
const MAX_SPAN = 93, CHUNK = 31, SCOPE = "r_ads_reporting";
const bad = (m: string) => marketingRefuse("invalid-input", m);

async function currencyOf(ctx: LiCtx, client: string, tok: string,
  id: string): Ans<{ currency: string }> {
  const r = await send(ctx, client, tok, { method: "GET",
    path: `adAccounts/${id}` });
  if (!r.ok) return r;
  const c = r.json.currency;
  return typeof c === "string" && /^[A-Z]{3}$/.test(c)
    ? marketingOk({ currency: c }) : marketingRefuse("platform-error",
      "LinkedIn gave no currency for the ad account");
}

async function nameOf(ctx: LiCtx, client: string, tok: string,
  acct: string, id: string, names: Map<string, string>,
  notRead: NotRead[], groups: Map<string, string>): Promise<void> {
  const r = await send(ctx, client, tok, { method: "GET",
    path: `adAccounts/${acct}/adCampaigns/${id}` });
  const group = /^urn:li:sponsoredCampaignGroup:(\d{1,20})$/
    .exec(String(r.ok ? r.json.campaignGroup : ""))?.[1];
  if (group) groups.set(id, group);
  if (r.ok && typeof r.json.name === "string") names.set(id,
    r.json.name.slice(0, 300));
  else notRead.push({ what: `name of campaign ${id}`, why: r.ok
    ? "LinkedIn gave none" : r.message });
}

async function stats(ctx: LiCtx, client: string, tok: string, acct: string,
  s: { from: string; to: string }): Ans<{ elements: unknown[] }> {
  const urn = `urn:li:sponsoredAccount:${acct}`;
  const r = await send(ctx, client, tok, { method: "GET",
    path: "adAnalytics", query: `q=statistics&pivots=List(CAMPAIGN)`
    + `&timeGranularity=DAILY&dateRange=${rl(dateRange(s.from, s.to))}`
    + `&accounts=List(${rl(urn)})&fields=${AD_FIELDS.join(",")}` });
  return r.ok ? marketingOk({ elements: Array.isArray(r.json.elements)
    ? r.json.elements : [] }) : r;
}

async function read(ctx: LiCtx, client: string, i: AdSpendInput):
  Ans<{ read: AdSpendRead; groups: Map<string, string> }> {
  if (!/^\d{1,20}$/.test(String(i?.account)) || !isDay(i.from)
    || !isDay(i.to) || i.from > i.to) return bad("account or days");
  if (daysBetween(i.from, i.to).length > MAX_SPAN) return bad(
    `at most ${MAX_SPAN} days in one read`);
  const o = await openSession(ctx, client), notRead: NotRead[] = [];
  if (!o.ok) return o;
  const tok = o.session.token;
  if (o.session.scopes && !o.session.scopes.includes(SCOPE)) {
    return marketingRefuse("not-permitted", `the scope ${SCOPE} was not `
      + "granted");
  }
  const cur = await currencyOf(ctx, client, tok, i.account);
  if (!cur.ok) return cur;
  const els: unknown[] = [];
  for (const s of adSpendSpans(i.from, i.to, CHUNK)) {
    const r = await stats(ctx, client, tok, i.account, s);
    if (!r.ok) return r;
    els.push(...r.elements);
  }
  const names = new Map<string, string>();
  const groups = new Map<string, string>();
  for (const id of campaignIds(els)) {
    await nameOf(ctx, client, tok, i.account, id, names, notRead, groups);
  }
  const rows: AdSpendRow[] = linkedinAdRows(els, cur.currency, names,
    notRead);
  return marketingOk({ read: { platform: "linkedin", from: i.from,
    to: i.to, rows, notRead }, groups });
}

/** The ad-spend reader; it shares the link of the connector. */
export function createLinkedInAdSpend(o: LiOptions) {
  const ctx: LiCtx = { o, version: o.version ?? LI_VERSION,
    http: withTimeout(o.http ?? fetchHttp, o.timeoutMs ?? 30_000),
    blocked: new Map(), known: new Set(),
    ledger: o.ledger ?? memoryLedger(), flying: new Map() };
  return { readAdSpend: (client: string, i: AdSpendInput) =>
    read(ctx, client, i) };
}
