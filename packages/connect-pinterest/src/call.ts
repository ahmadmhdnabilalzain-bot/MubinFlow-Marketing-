// One call to Pinterest. The token goes in the Authorization header
// and nowhere else; no address, message or record carries it.
// Pinterest's refusals come back in its own words under the port's
// codes, and "come back later" is remembered and respected.
import {
  marketingOk, marketingRefuse, type MarketingAnswer,
  type MarketingConnectorCode,
} from "@payroll/marketing/marketing";
import { API, type PinCtx } from "./ctx";
import { DEFAULT_MAX_BYTES, type HttpResponse } from "./http";

export type Code = MarketingConnectorCode;
export type Ans<T extends object> = Promise<MarketingAnswer<T, Code>>;
export type Json = Record<string, any>;
export type Who = { client: string };

/** The page gives limits a minute (standard access): wait a minute if
 * the answer names no time. */
const FALLBACK_WAIT_S = 60;
const dec = (b: Uint8Array) => new TextDecoder().decode(b);
const enc = (s: string) => new TextEncoder().encode(s);

/** Removes every secret value from a sentence. */
export function scrub(s: string, secrets: string[]): string {
  return secrets.filter(Boolean)
    .reduce((t, v) => t.split(v).join("[token]"), s);
}

export async function nowMs(ctx: PinCtx): Promise<number | undefined> {
  const t = await ctx.o.clock.now();
  const ms = t.ok ? Date.parse(t.instant) : Number.NaN;
  return Number.isNaN(ms) ? undefined : ms;
}
const noClock = () => marketingRefuse("platform-error",
  "the clock gave no time, so no call was made");

function words(res: HttpResponse, secrets: string[]): string {
  let text = "";
  try {
    const e = JSON.parse(dec(res.body)) as Json;
    text = [e.code, e.message].filter((v) =>
      typeof v === "string" || typeof v === "number").join(": ");
  } catch { /* not JSON */ }
  return scrub(`HTTP ${res.status}${text ? ` ${text}` : ""}`, secrets);
}

/** Seconds to wait: `retry-after`, else `x-ratelimit-reset` (seconds
 * until the window resets, as the page's example shows), else a
 * minute. */
function waitSeconds(res: HttpResponse): number {
  const after = Number(res.headers["retry-after"]);
  if (after > 0) return Math.ceil(after);
  const reset = Number(res.headers["x-ratelimit-reset"]);
  return reset > 0 ? Math.ceil(reset) : FALLBACK_WAIT_S;
}

async function refuseFor(ctx: PinCtx, w: Who, res: HttpResponse,
  secrets: string[]): Ans<never> {
  const said = `Pinterest said: ${words(res, secrets)}`;
  if (res.status === 429) {
    const now = await nowMs(ctx);
    if (now === undefined) return noClock();
    const secs = waitSeconds(res);
    ctx.blocked.set(w.client, now + secs * 1000);
    return marketingRefuse("rate-limited", `${said}. Come back after `
      + `${new Date(now + secs * 1000).toISOString()}.`);
  }
  if (res.status === 401) return marketingRefuse("token-lapsed", said);
  // A server error may follow a write that took: a repeat with the key
  // may go, but a write is never sent blindly again.
  if ([500, 502, 503, 504].includes(res.status)) return marketingRefuse(
    "platform-error", `Pinterest answered, try again: ${said
      .replace(/^Pinterest said: /, "")}`);
  return marketingRefuse("platform-error", said);
}

async function waiting(ctx: PinCtx, w: Who): Ans<object> {
  const now = await nowMs(ctx);
  if (now === undefined) return noClock();
  const until = ctx.blocked.get(w.client);
  if (until !== undefined && now < until) {
    return marketingRefuse("rate-limited", "Pinterest asked us to wait; "
      + `come back after ${new Date(until).toISOString()}.`);
  }
  ctx.blocked.delete(w.client);
  return marketingOk();
}

/** What one call is made of. */
export type Send = {
  method: "GET" | "POST" | "DELETE"; path: string;
  query?: Record<string, string | number>;
  /** A JSON body. */
  json?: unknown;
  /** Raw bytes and their content type (a multipart upload). */
  bytes?: { data: Uint8Array; type: string };
  /** A whole address, for the media bucket Pinterest names; no
   * Authorization goes to it. */
  url?: string;
};

/** One call. Never repeated here: a write is sent once. */
export async function send(ctx: PinCtx, w: Who, token: string, c: Send):
  Ans<{ json: Json }> {
  const wait = await waiting(ctx, w);
  if (!wait.ok) return wait;
  if (token) ctx.known.add(token);
  const secrets = [...ctx.known];
  const qs = new URLSearchParams(Object.entries(c.query ?? {})
    .map(([k, v]) => [k, String(v)]));
  const url = c.url ?? `${API}/${c.path.split("/")
    .map(encodeURIComponent).join("/")}${qs.size ? `?${qs}` : ""}`;
  const body = c.bytes?.data ?? (c.json !== undefined
    ? enc(JSON.stringify(c.json)) : undefined);
  const type = c.bytes?.type ?? (c.json !== undefined
    ? "application/json" : undefined);
  let res: HttpResponse;
  try {
    res = await ctx.http({ method: c.method, url, maxBytes:
      ctx.o.maxBytes ?? DEFAULT_MAX_BYTES, ...(body ? { body } : {}),
    headers: { accept: "application/json",
      ...(token && !c.url ? { authorization: `Bearer ${token}` } : {}),
      ...(type ? { "content-type": type } : {}) } });
  } catch (e) {
    return marketingRefuse("platform-error", scrub(
      `Pinterest gave no answer: ${(e as Error).message}`, secrets));
  }
  if (res.status >= 400) return refuseFor(ctx, w, res, secrets);
  if (res.body.length === 0) return marketingOk({ json: {} });
  try {
    return marketingOk({ json: JSON.parse(dec(res.body)) as Json });
  } catch {
    return marketingRefuse("platform-error",
      "Pinterest's answer was not JSON");
  }
}

/** Ids Pinterest gives are digits only (the path patterns are `^\d+$`);
 * a bookmark is a short strict string. Anything else from an answer is
 * never put in a request. */
export const isId = (v: unknown): v is string =>
  typeof v === "string" && /^[0-9]{1,25}$/.test(v);
export const isBookmark = (v: unknown): v is string =>
  typeof v === "string" && /^[A-Za-z0-9_=+/.-]{1,500}$/.test(v);
