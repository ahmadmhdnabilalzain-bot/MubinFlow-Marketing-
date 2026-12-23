// One call to the Graph API for WhatsApp. The token is opened from
// Secrets, goes in `Authorization: Bearer` and nowhere else, and is
// scrubbed from every message. Meta's refusals come back in its own
// words under this package's codes. A write is sent once here.
// Pages read 2026-12-07 (see README).
import { MARKETING_META_GRAPH_VERSION } from
  "@payroll/contract/meta-graph-version";
import {
  marketingOk, marketingRefuse, type MarketingAnswer,
} from "@payroll/marketing/marketing";
import { DEFAULT_MAX_BYTES, type Http } from "./http";
import type { WaLedger } from "./ledger";
import type { WaAccount, WhatsAppOptions } from "./types";

export type Code =
  | "invalid-input" | "not-permitted" | "not-connected" | "not-found"
  | "rate-limited" | "token-lapsed" | "platform-error"
  | "idempotency-conflict" | "outside-hours" | "list-refused"
  | "template-not-approved" | "window-closed" | "outcome-unknown"
  | "bad-signature" | "operation-not-offered" | "stale-estimate";
export type Ans<T extends object> = Promise<MarketingAnswer<T, Code>>;
export type Json = Record<string, any>;

export const GRAPH = "https://graph.facebook.com";
/** The version the pages read on 2026-12-07 show in their examples. */
export const VERSION = MARKETING_META_GRAPH_VERSION;
export const TOKEN_PURPOSE = "platform-token";
/** Error codes the error-codes page ties to rate and throughput. */
const THROTTLE = new Set([4, 80007, 130429, 131056]);
/** Codes the page ties to the token: 0 and 190. */
const TOKEN = new Set([0, 190]);
/** How long calls are held after a throttle: no page gives a time. */
export const HOLD_MS = 60_000;

export type Ctx = {
  o: WhatsAppOptions; http: Http; version: string;
  /** client to the instant (ms) calls may resume. */
  blocked: Map<string, number>; known: Set<string>;
  ledger: WaLedger;
  /** The messaging limit last read, by client (a number of people). */
  limits: Map<string, number>;
};

const dec = (b: Uint8Array) => new TextDecoder().decode(b);

/** Removes every secret value from a sentence. */
export function scrub(s: string, secrets: Iterable<string>): string {
  return [...secrets].filter(Boolean)
    .reduce((t, v) => t.split(v).join("[secret]"), s);
}

export type Req = {
  method: "GET" | "POST" | "DELETE"; path: string;
  query?: Record<string, string | number>; body?: unknown;
};

export async function nowMs(ctx: Ctx): Promise<number | undefined> {
  const t = await ctx.o.clock.now();
  const ms = t.ok ? Date.parse(t.instant) : NaN;
  return Number.isNaN(ms) ? undefined : ms;
}

async function token(ctx: Ctx, client: string, a: WaAccount):
  Ans<{ token: string }> {
  const r = await ctx.o.secrets.open(client, a.tokenRef, ctx.o.adapter);
  if (!r.ok) {
    return marketingRefuse("not-connected", "no access token: the "
      + `secret ${a.tokenRef} is missing or cannot be opened`);
  }
  ctx.known.add(r.value);
  return marketingOk({ token: r.value });
}

function refusal(ctx: Ctx, status: number, body: Uint8Array,
  until: number | undefined): MarketingAnswer<never, Code> {
  let e: Json = {};
  try { e = (JSON.parse(dec(body)) as Json).error ?? {}; } catch { /**/ }
  const said = scrub(`Meta said: HTTP ${status}${e.code === undefined
    ? "" : ` (#${e.code})`}${e.message ? ` ${e.message}` : ""}`,
  ctx.known);
  if (THROTTLE.has(e.code) || status === 429) {
    return marketingRefuse("rate-limited", `${said}. Calls are held `
      + `until ${new Date(until ?? 0).toISOString()}.`);
  }
  return marketingRefuse(TOKEN.has(e.code) ? "token-lapsed"
    : "platform-error", said);
}

/** Sends one request. Never repeated here. */
export async function call(ctx: Ctx, client: string, a: WaAccount,
  r: Req): Ans<{ json: Json }> {
  const now = await nowMs(ctx);
  if (now === undefined) return marketingRefuse("platform-error",
    "the clock gave no time, so no call was made");
  const until = ctx.blocked.get(client);
  if (until !== undefined && now < until) {
    return marketingRefuse("rate-limited", "Meta asked us to wait; come "
      + `back after ${new Date(until).toISOString()}.`);
  }
  const t = await token(ctx, client, a);
  if (!t.ok) return t;
  const qs = new URLSearchParams(Object.entries(r.query ?? {})
    .map(([k, v]) => [k, String(v)]));
  const url = `${GRAPH}/${ctx.version}/${r.path}${qs.size ? `?${qs}` : ""}`;
  try {
    const res = await ctx.http({ method: r.method, url,
      maxBytes: ctx.o.maxBytes ?? DEFAULT_MAX_BYTES,
      headers: { authorization: `Bearer ${t.token}`,
        accept: "application/json", ...(r.body === undefined ? {}
          : { "content-type": "application/json" }) },
      ...(r.body === undefined ? {} : { body:
        new TextEncoder().encode(JSON.stringify(r.body)) }) });
    if (res.status >= 400) {
      const hold = now + HOLD_MS;
      if (res.status === 429 || /"code":\s*(4|80007|130429|131056)\b/
        .test(dec(res.body))) ctx.blocked.set(client, hold);
      const no = refusal(ctx, res.status, res.body, hold);
      // A server error on a write may follow one that took.
      return res.status >= 500 && r.method !== "GET" && !no.ok
        ? marketingRefuse("outcome-unknown", no.message) : no;
    }
    return marketingOk({ json: JSON.parse(dec(res.body)) as Json });
  } catch (e) {
    return marketingRefuse("outcome-unknown", scrub(
      `Meta gave no answer, so the outcome is not known: `
      + (e as Error).message, ctx.known));
  }
}

/** Ids from Meta are digits; anything else never enters an address. */
export const isId = (v: unknown): v is string =>
  typeof v === "string" && /^\d{1,40}$/.test(v);
