// Ad spend by day and campaign from TikTok's Reporting API (read
// 2026-12-10): GET business-api.tiktok.com/open_api/v2.0/report/
// integrated/get/ with the token in the `Access-Token` header,
// `dimensions` [campaign_id, stat_time_day], at most 30 days a call,
// `page_size` up to 1000. Codes: 0 ok, 40100 too frequent, 40102 /
// 40104 / 40105 token expired, empty or wrong (return codes page).
// Read only: nothing is created, changed or paused. The token is the
// advertiser token the link holds; TikTok's ad API is a separate
// grant from the content API, so a link made only for content gets
// TikTok's own refusal, passed on in words.
import {
  adSpendSpans, type AdSpendRead, type AdSpendRow,
} from "@payroll/contract";
import {
  marketingOk, marketingRefuse, type MarketingAnswer,
  type MarketingConnectorCode,
} from "@payroll/marketing/marketing";
import { scrub, type Json } from "./api";
import type { TikTokOptions, TtCtx } from "./ctx";
import {
  DEFAULT_MAX_BYTES, fetchHttp, parseTikTok, withTimeout,
} from "./http";
import { memoryLedger } from "./ledger";
import { AD_METRICS, tiktokAdRows, type NotRead } from "./ads-read-rows";
import { isDay, daysBetween } from "./days";
import { notTheirs, openAds } from "./ads-link";
import { nowMs } from "./session";

export const ADS_API = "https://business-api.tiktok.com/open_api/v2.0";
const MAX_SPAN = 90, CHUNK = 30, PAGE_SIZE = 1000;
type Ans<T extends object> = Promise<MarketingAnswer<T,
  MarketingConnectorCode>>;
export type AdSpendInput = { advertiserId: string; from: string;
  to: string };
const bad = (m: string) => marketingRefuse("invalid-input", m);
const isAdvertiser = (v: unknown): v is string =>
  typeof v === "string" && /^\d{1,30}$/.test(v);

async function wait(ctx: TtCtx, key: string): Ans<object> {
  const now = await nowMs(ctx), until = ctx.blocked.get(key);
  if (until === undefined || now === undefined || now >= until) {
    ctx.blocked.delete(key);
    return marketingOk();
  }
  return marketingRefuse("rate-limited", "TikTok asked us to wait; come "
    + `back after ${new Date(until).toISOString()}.`);
}

async function limited(ctx: TtCtx, key: string, said: string): Ans<never> {
  const until = (await nowMs(ctx) ?? 0) + 60_000;
  ctx.blocked.set(key, until);
  return marketingRefuse("rate-limited", `${said}. Come back after `
    + `${new Date(until).toISOString()}.`);
}

/** One page of the report; the token goes in one header only. */
async function page(ctx: TtCtx, token: string, key: string,
  q: Record<string, string>): Ans<{ data: Json }> {
  const w = await wait(ctx, key);
  if (!w.ok) return w;
  ctx.known.add(token);
  const url = `${ADS_API}/report/integrated/get/?${new URLSearchParams(q)}`;
  let res;
  try {
    res = await ctx.http({ method: "GET", url, maxBytes: ctx.o.maxBytes
      ?? DEFAULT_MAX_BYTES, headers: { "access-token": token,
      accept: "application/json" } });
  } catch (e) {
    return marketingRefuse("platform-error", scrub(`TikTok gave no `
      + `answer: ${(e as Error).message}`, ctx.known));
  }
  let j: Json;
  try { j = parseTikTok(new TextDecoder().decode(res.body)); } catch {
    return marketingRefuse("platform-error", "TikTok's answer was not "
      + "JSON");
  }
  const said = scrub(`TikTok said: HTTP ${res.status} ${j.code ?? ""} `
    + `${j.message ?? ""}`.trim().slice(0, 300), ctx.known);
  if (res.status === 429 || j.code === 40100) return limited(ctx, key,
    said);
  if ([40102, 40104, 40105].includes(j.code)) return marketingRefuse(
    "token-lapsed", said);
  if (res.status >= 400 || j.code !== 0) return marketingRefuse(
    "platform-error", said);
  return marketingOk({ data: j.data ?? {} });
}

async function span(ctx: TtCtx, token: string, key: string, id: string,
  s: { from: string; to: string }, notRead: NotRead[]):
  Ans<{ rows: AdSpendRow[] }> {
  const rows: AdSpendRow[] = [];
  for (let p = 1; p <= (ctx.o.maxPages ?? 5); p += 1) {
    const r = await page(ctx, token, key, { advertiser_ids:
      JSON.stringify([id]), dimensions: JSON.stringify(["campaign_id",
        "stat_time_day"]), metrics: JSON.stringify(AD_METRICS),
    start_date: s.from, end_date: s.to, page: String(p),
    page_size: String(PAGE_SIZE) });
    if (!r.ok) return r;
    rows.push(...tiktokAdRows(r.data.list, notRead));
    const total = Number(r.data.page_info?.total_page ?? 1);
    if (p >= total) break;
    if (p === (ctx.o.maxPages ?? 5)) notRead.push({ what: `later rows, `
      + `${s.from} to ${s.to}`, why: `TikTok holds ${total} pages; ${p} `
      + "were read" });
  }
  return marketingOk({ rows });
}

async function read(ctx: TtCtx, client: string, i: AdSpendInput):
  Ans<{ read: AdSpendRead }> {
  if (!isAdvertiser(i?.advertiserId) || !isDay(i.from) || !isDay(i.to)
    || i.from > i.to) return bad("advertiser or days");
  if (daysBetween(i.from, i.to).length > MAX_SPAN) return bad(
    `at most ${MAX_SPAN} days in one read`);
  const o = await openAds(ctx, client);
  if (!o.ok) return o;
  const other = notTheirs(o.session.advertisers, i.advertiserId);
  if (other) return other;
  const rows: AdSpendRow[] = [], notRead: NotRead[] = [];
  for (const s of adSpendSpans(i.from, i.to, CHUNK)) {
    const r = await span(ctx, o.session.access,
      `${client}|ads|${i.advertiserId}`, i.advertiserId, s, notRead);
    if (!r.ok) return r;
    rows.push(...r.rows);
  }
  return marketingOk({ read: { platform: "tiktok", from: i.from,
    to: i.to, rows, notRead } });
}

/** The ad-spend reader; it shares the link of the connector. */
export function createTikTokAdSpend(o: TikTokOptions) {
  const ctx: TtCtx = { o, http: withTimeout(o.http ?? fetchHttp,
    o.timeoutMs ?? 30_000), blocked: new Map(), known: new Set(),
  ledger: o.ledger ?? memoryLedger(), flying: new Map() };
  return { readAdSpend: (client: string, i: AdSpendInput) =>
    read(ctx, client, i) };
}
