// One call to a client's Storefront API. The token goes in a header
// and nowhere else; no address, message or record carries it. What
// Shopify says is data: bounded and scrubbed. A THROTTLED answer is
// remembered and respected. Nothing here repeats a request: a read
// is asked again by the caller, a cart call is idempotent in effect.
import {
  marketingOk, marketingRefuse, type MarketingAnswer,
} from "@payroll/marketing/marketing";
import {
  DEFAULT_PURPOSE, DEFAULT_VERSION, type Ctx, type Store,
} from "./ctx";
import { DEFAULT_MAX_BYTES, type HttpResponse } from "./http";

export type Code =
  | "invalid-input" | "not-connected" | "not-found" | "rate-limited"
  | "token-lapsed" | "platform-error";
export type Ans<T extends object> = Promise<MarketingAnswer<T, Code>>;
export type Json = Record<string, any>;

const DOMAIN = /^[a-z0-9][a-z0-9-]{0,60}\.myshopify\.com$/;
const VERSION = /^\d{4}-(01|04|07|10)$/;
const IP = /^[0-9a-fA-F:.]{3,45}$/;

/** Removes every secret value from a sentence. */
export function scrub(s: string, secrets: string[]): string {
  return secrets.filter(Boolean)
    .reduce((t, v) => t.split(v).join("[key]"), s);
}
/** What a provider says is data: bounded, without control marks. */
export const tidy = (s: unknown, max = 300): string =>
  String(s ?? "").replace(/[\u0000-\u001f\u007f]/g, " ").slice(0, max);

type Auth = { header: string; value: string } | null;

async function auth(ctx: Ctx, client: string, s: Store): Ans<{
  auth: Auth }> {
  if (!s.tokenRef) {
    return ctx.o.allowTokenless ? marketingOk({ auth: null })
      : marketingRefuse("not-connected", "no Storefront token is sealed "
        + "for this client: ask them for the Headless channel token "
        + "through the secure form");
  }
  const r = await ctx.o.secrets.open(client, s.tokenRef, ctx.o.adapter);
  if (!r.ok) return marketingRefuse("not-connected", "the client's "
    + `Shopify token could not be opened (${r.code}); purpose `
    + (ctx.o.purpose ?? DEFAULT_PURPOSE));
  ctx.known.add(r.value);
  const pub = s.tokenKind === "public";
  return marketingOk({ auth: { value: r.value, header: pub
    ? "x-shopify-storefront-access-token"
    : "shopify-storefront-private-token" } });
}

async function nowMs(ctx: Ctx): Promise<number | undefined> {
  const t = await ctx.o.clock.now();
  const ms = t.ok ? Date.parse(t.instant) : NaN;
  return Number.isNaN(ms) ? undefined : ms;
}

async function waiting(ctx: Ctx, client: string): Ans<object> {
  const now = await nowMs(ctx);
  if (now === undefined) return marketingRefuse("platform-error",
    "the clock gave no time, so no call was made");
  const until = ctx.blocked.get(client);
  if (until !== undefined && now < until) {
    return marketingRefuse("rate-limited", "Shopify said THROTTLED; come "
      + `back after ${new Date(until).toISOString()}.`);
  }
  ctx.blocked.delete(client);
  return marketingOk();
}

async function throttled(ctx: Ctx, client: string, said: string):
Promise<MarketingAnswer<never, Code>> {
  const now = (await nowMs(ctx)) ?? Date.now();
  const until = now + (ctx.o.waitMs ?? 10_000);
  ctx.blocked.set(client, until);
  return marketingRefuse("rate-limited", `${said}. Come back after `
    + `${new Date(until).toISOString()} (a wait of ours).`);
}

/** Maps what Shopify answered to our codes, or null when it is data. */
async function failure(ctx: Ctx, client: string, res: HttpResponse,
  j: Json | undefined, secrets: string[]):
  Promise<MarketingAnswer<never, Code> | null> {
  const errs: Json[] = Array.isArray(j?.errors) ? j.errors : [];
  const codes = errs.map((e) => e?.extensions?.code);
  const msg = errs.map((e) => tidy(e?.message, 150)).join("; ");
  const said = scrub(`Shopify said: HTTP ${res.status} ${msg}`.trim(),
    secrets);
  if (res.status === 429 || codes.includes("THROTTLED")) {
    return throttled(ctx, client, said);
  }
  if (res.status === 401 || res.status === 403
    || codes.includes("ACCESS_DENIED")) {
    return marketingRefuse("token-lapsed", `${said} (the token, or a `
      + "scope it lacks, is missing for this request)");
  }
  if (res.status >= 400 || (errs.length && !j?.data)) {
    return marketingRefuse("platform-error", said);
  }
  return null;
}

function headersFor(a: Auth, buyerIp: string | undefined) {
  const h: Record<string, string> = { "content-type": "application/json",
    accept: "application/json" };
  if (a) h[a.header] = a.value;
  if (a?.header.startsWith("shopify-storefront-private") && buyerIp
    && IP.test(buyerIp)) h["shopify-storefront-buyer-ip"] = buyerIp;
  return h;
}

export type Req = { query: string; variables: Json; buyerIp?: string };

/** The `data` of a call. */
export async function gql(ctx: Ctx, client: string, r: Req):
Ans<{ data: Json; store: Store }> {
  const s = ctx.o.store(client);
  if (!s || !DOMAIN.test(s.domain)) return marketingRefuse(
    "not-connected", "no Shopify store (a *.myshopify.com name) is set "
      + "for this client");
  const version = ctx.o.version ?? DEFAULT_VERSION;
  if (!VERSION.test(version)) return marketingRefuse("invalid-input",
    "the API version must be like 2026-10 (a quarter)");
  const k = await auth(ctx, client, s);
  if (!k.ok) return k;
  const wait = await waiting(ctx, client);
  if (!wait.ok) return wait;
  const secrets = [...ctx.known];
  const headers = headersFor(k.auth, r.buyerIp);
  let res: HttpResponse;
  try {
    res = await ctx.http({ method: "POST", headers,
      url: `https://${s.domain}/api/${version}/graphql.json`,
      maxBytes: ctx.o.maxBytes ?? DEFAULT_MAX_BYTES,
      body: new TextEncoder().encode(JSON.stringify(
        { query: r.query, variables: r.variables })) });
  } catch (e) {
    return marketingRefuse("platform-error", scrub(
      `Shopify gave no answer: ${(e as Error).message}`, secrets));
  }
  let j: Json | undefined;
  try { j = JSON.parse(new TextDecoder().decode(res.body)) as Json; }
  catch { /* checked below */ }
  const bad = await failure(ctx, client, res, j, secrets);
  if (bad) return bad;
  return j?.data ? marketingOk({ data: j.data as Json, store: s })
    : marketingRefuse("platform-error", "Shopify's answer was not GraphQL");
}
