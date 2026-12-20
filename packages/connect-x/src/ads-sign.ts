// The X Ads signer and the one signed call: OAuth 1.0a (HMAC-SHA1,
// RFC 5849) over the Ads API at ads-api.x.com/12. Split out of
// `ads-write.ts` with no change of behaviour.
import { createHmac, randomUUID } from "node:crypto";
import { marketingOk, marketingRefuse } from "@payroll/marketing/marketing";
import { scrub, type Ans, type Json } from "./call";
import type { XCtx } from "./ctx";
import { DEFAULT_MAX_BYTES } from "./http";

/** The client's Ads credentials: OAuth 1.0a app and user tokens. */
export type XAdsCreds = { consumerKey: string; consumerSecret: string;
  token: string; tokenSecret: string };

const BASE = "https://ads-api.x.com/12";

export type Open = { creds: XAdsCreds; acct: string };

const pct = (s: string) => encodeURIComponent(s).replace(/[!'()*]/g,
  (c) => `%${c.charCodeAt(0).toString(16).toUpperCase()}`);

/** The OAuth 1.0a header for a request (HMAC-SHA1, RFC 5849). */
export function oauth(method: string, url: string, params: Record<string,
  string>, c: XAdsCreds, nonce: string, ts: string): string {
  const o: Record<string, string> = { oauth_consumer_key: c.consumerKey,
    oauth_nonce: nonce, oauth_signature_method: "HMAC-SHA1",
    oauth_timestamp: ts, oauth_token: c.token, oauth_version: "1.0" };
  const all = Object.entries({ ...params, ...o }).map(([k, v]) =>
    [pct(k), pct(v)] as const).sort((a, b) => a[0] < b[0] ? -1
    : a[0] > b[0] ? 1 : a[1] < b[1] ? -1 : 1);
  const base = [method, pct(url), pct(all.map((p) => p.join("=")).join(
    "&"))].join("&");
  const sig = createHmac("sha1", `${pct(c.consumerSecret)}&${pct(
    c.tokenSecret)}`).update(base).digest("base64");
  return "OAuth " + Object.entries({ ...o, oauth_signature: sig }).map(
    ([k, v]) => `${pct(k)}="${pct(v)}"`).join(", ");
}

/** One signed call; parameters go in the query (GET) or the form. */
export async function call(ctx: XCtx, client: string, o: Open, method:
  "GET" | "POST" | "PUT", path: string, p: Record<string, string> = {}):
  Ans<{ json: Json }> {
  const t = await ctx.o.clock.now();
  const ms = t.ok ? Date.parse(t.instant) : Number.NaN;
  if (Number.isNaN(ms)) return marketingRefuse("platform-error",
    "the clock gave no time, so no call was made");
  const until = ctx.blocked.get(client);
  if (until !== undefined && ms < until) return marketingRefuse(
    "rate-limited", "X asked us to wait; come back after "
    + `${new Date(until).toISOString()}.`);
  const secrets = [o.creds.consumerSecret, o.creds.token,
    o.creds.tokenSecret, o.creds.consumerKey];
  secrets.forEach((s) => ctx.known.add(s));
  const url = `${BASE}/${path}`, qs = new URLSearchParams(p).toString();
  const auth = oauth(method, url, p, o.creds, randomUUID().replace(
    /-/g, ""), String(Math.floor(ms / 1000)));
  const get = method === "GET";
  try {
    const res = await ctx.http({ method, url: get && qs ? `${url}?${qs}`
      : url, maxBytes: ctx.o.maxBytes ?? DEFAULT_MAX_BYTES,
    ...(get ? {} : { body: new TextEncoder().encode(qs) }),
    headers: { accept: "application/json", authorization: auth,
      ...(get ? {} : { "content-type":
        "application/x-www-form-urlencoded" }) } });
    return answer(ctx, client, res, ms);
  } catch (e) {
    return marketingRefuse("platform-error", scrub(`X gave no answer: ${
      (e as Error).message}`, [...ctx.known]));
  }
}

function answer(ctx: XCtx, client: string, res: { status: number;
  headers: Record<string, string>; body: Uint8Array }, ms: number) {
  const text = new TextDecoder().decode(res.body);
  if (res.status === 429) {
    const reset = Number(res.headers["x-rate-limit-reset"]) * 1000;
    const at = reset > ms ? reset : ms + 60_000;
    ctx.blocked.set(client, at);
    return marketingRefuse("rate-limited", "X said: HTTP 429. Come back "
      + `after ${new Date(at).toISOString()}.`);
  }
  if (res.status === 401) return marketingRefuse("token-lapsed",
    "X said: HTTP 401");
  // A server error may follow a write that took: a repeat with the key
  // may go, but a write is never sent blindly again.
  if ([500, 502, 503, 504].includes(res.status)) return marketingRefuse(
    "platform-error", scrub(`X answered, try again: HTTP ${res.status} `
    + text.slice(0, 200), [...ctx.known]));
  if (res.status >= 400) return marketingRefuse("platform-error", scrub(
    `X said: HTTP ${res.status} ${text.slice(0, 200)}`, [...ctx.known]));
  try { return marketingOk({ json: (text ? JSON.parse(text) : {}) as
    Json }); } catch {
    return marketingRefuse("platform-error", "X's answer was not JSON");
  }
}
