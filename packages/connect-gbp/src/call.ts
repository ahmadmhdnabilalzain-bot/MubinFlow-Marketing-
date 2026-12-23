// One call to a Google interface. The access token goes in the
// Authorization header and nowhere else; no address, message or record
// carries it. Google's refusals come back in its own words under the
// port's codes, and "come back later" is remembered and respected.
import {
  marketingOk, marketingRefuse, type MarketingAnswer,
  type MarketingConnectorCode,
} from "@payroll/marketing/marketing";
import { PLATFORM, WAIT_SECONDS, type GbpCtx } from "./ctx";
import { DEFAULT_MAX_BYTES, type HttpResponse } from "./http";

export type Who = { client: string; platform: string };
export type Code = MarketingConnectorCode;
export type Ans<T extends object> = Promise<MarketingAnswer<T, Code>>;
export type Json = Record<string, any>;

const dec = (b: Uint8Array) => new TextDecoder().decode(b);
const enc = (s: string) => new TextEncoder().encode(s);
const key = (w: Who) => `${w.client}|${w.platform}`;

/** Removes every secret value from a sentence. */
export function scrub(s: string, secrets: string[]): string {
  return secrets.filter(Boolean)
    .reduce((t, v) => t.split(v).join("[secret]"), s);
}

export async function nowMs(ctx: GbpCtx): Promise<number | undefined> {
  const t = await ctx.o.clock.now();
  const ms = t.ok ? Date.parse(t.instant) : NaN;
  return Number.isNaN(ms) ? undefined : ms;
}

const noClock = () => marketingRefuse("platform-error",
  "the clock gave no time, so no call was made");

/** Google's own words: `HTTP 403 (PERMISSION_DENIED) message`. */
function words(res: HttpResponse, secrets: string[]): string {
  let text = "";
  try {
    const b = JSON.parse(dec(res.body)) as Json;
    const e = b.error;
    const head = typeof e === "string" ? e : e?.status;
    const msg = typeof e === "string" ? b.error_description : e?.message;
    text = [head ? `(${head})` : "", msg].filter(Boolean).join(" ");
  } catch { /* not JSON */ }
  return scrub(`HTTP ${res.status}${text ? ` ${text}` : ""}`, secrets);
}

/** Seconds to wait: `Retry-After` if Google sent one (the pages do not
 * say it does), else the minute the quotas are counted over. */
function waitSeconds(res: HttpResponse): number {
  const n = Number(res.headers["retry-after"]);
  return Number.isFinite(n) && n > 0 && n <= 3600 ? n : WAIT_SECONDS;
}

async function refuseFor(ctx: GbpCtx, w: Who, res: HttpResponse,
  secrets: string[]): Ans<never> {
  let status = "";
  try { status = String((JSON.parse(dec(res.body)) as Json).error?.status
    ?? ""); } catch { /**/ }
  const said = `Google said: ${words(res, secrets)}`;
  if (res.status === 429 || status === "RESOURCE_EXHAUSTED") {
    const secs = waitSeconds(res);
    const now = await nowMs(ctx);
    if (now === undefined) return noClock();
    const until = now + secs * 1000;
    ctx.blocked.set(key(w), until);
    return marketingRefuse("rate-limited", `${said}. Come back after `
      + `${new Date(until).toISOString()} (about ${secs} seconds).`);
  }
  // a wrong application is our fault, never the end of the client's grant
  if (!/invalid_client|unauthorized_client/.test(said)
    && (res.status === 401 || status === "UNAUTHENTICATED")) {
    ctx.access.delete(w.client);
    return marketingRefuse("token-lapsed", said);
  }
  if (res.status === 404 || status === "NOT_FOUND") {
    return marketingRefuse("not-found", said);
  }
  return marketingRefuse("platform-error", said);
}

/** Refuses at once while a "come back" time has not come. */
async function waiting(ctx: GbpCtx, w: Who): Ans<object> {
  const now = await nowMs(ctx);
  if (now === undefined) return noClock();
  const until = ctx.blocked.get(key(w));
  if (until === undefined) return marketingOk();
  if (now >= until) { ctx.blocked.delete(key(w)); return marketingOk(); }
  return marketingRefuse("rate-limited", "Google asked us to wait; come "
    + `back after ${new Date(until).toISOString()}.`);
}

/** What one call is made of. `url` is whole, built by the caller from
 * a host in `HOSTS` and ids this package checked. */
export type Send = {
  method: "GET" | "POST" | "PUT" | "PATCH" | "DELETE"; url: string;
  /** A JSON body, or a form (the token address only). */
  json?: unknown; form?: Record<string, string>;
};

/** One call, any method; never repeated here. `token` goes in the
 * header (none for the token address); `also` lists other secrets to
 * keep out of any message. */
export async function send(ctx: GbpCtx, w: Who, token: string, c: Send,
  also: string[] = []): Ans<{ json: Json }> {
  const wait = await waiting(ctx, w);
  if (!wait.ok) return wait;
  [token, ...also].filter(Boolean).forEach((t) => ctx.known.add(t));
  const secrets = [...ctx.known];
  const body = c.json !== undefined ? enc(JSON.stringify(c.json))
    : c.form ? enc(new URLSearchParams(c.form).toString()) : undefined;
  const type = c.json !== undefined ? "application/json; charset=utf-8"
    : c.form ? "application/x-www-form-urlencoded" : undefined;
  let res: HttpResponse;
  try {
    res = await ctx.http({ method: c.method, url: c.url, maxBytes:
      ctx.o.maxBytes ?? DEFAULT_MAX_BYTES, ...(body ? { body } : {}),
    headers: { ...(token ? { authorization: `Bearer ${token}` } : {}),
      accept: "application/json", ...(type ? { "content-type": type }
        : {}) } });
  } catch (e) {
    return marketingRefuse("platform-error", scrub(
      `Google gave no answer: ${(e as Error).message}`, secrets));
  }
  if (res.status >= 400) return refuseFor(ctx, w, res, secrets);
  if (res.body.length === 0) return marketingOk({ json: {} });
  try {
    return marketingOk({ json: JSON.parse(dec(res.body)) as Json });
  } catch {
    return marketingRefuse("platform-error",
      "Google's answer was not JSON");
  }
}

export const platformWho = (client: string): Who =>
  ({ client, platform: PLATFORM });

/** Ids Google gives for accounts and locations are digits only; a
 * post or review id is a short strict string; a cursor likewise.
 * Anything else from an answer is never put in a request. */
export const isId = (v: unknown): v is string =>
  typeof v === "string" && /^\d{1,40}$/.test(v);
export const isLeaf = (v: unknown): v is string =>
  typeof v === "string" && /^[A-Za-z0-9_-]{1,200}$/.test(v);
export const isCursor = (v: unknown): v is string =>
  typeof v === "string" && /^[A-Za-z0-9_=./+-]{1,2000}$/.test(v);
