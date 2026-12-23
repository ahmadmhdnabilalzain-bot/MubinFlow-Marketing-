// One call to Google. The token goes in the Authorization header and
// nowhere else; no address, message or record carries it. The
// platform's refusals come back in its own words under the port's
// codes, and "come back later" is remembered and respected.
import {
  marketingOk, marketingRefuse, type MarketingAnswer,
  type MarketingConnectorCode,
} from "@payroll/marketing/marketing";
import { APP_KEY, type YtCtx } from "./ctx";
import { DEFAULT_MAX_BYTES, type HttpResponse } from "./http";

export type Who = { client: string; platform: string };
export type Code = MarketingConnectorCode;
export type Ans<T extends object> = Promise<MarketingAnswer<T, Code>>;
export type Json = Record<string, any>;

/** Error reasons the error pages list as the day's quota (403, 402). */
const QUOTA = new Set(["quotaExceeded", "dailyLimitExceeded",
  "dailyLimitExceeded402", "quotaExceeded402",
  "variableTermExpiredDailyExceeded"]);
/** Reasons that name a project-wide rate limit. */
const RATE = new Set(["rateLimitExceeded", "limitExceeded",
  "servingLimitExceeded", "concurrentLimitExceeded",
  "rateLimitExceededUnreg"]);
/** Reasons that name a per-user rate limit. */
const USER_RATE = new Set(["userRateLimitExceeded",
  "userRateLimitExceededUnreg"]);
/** Reasons the 401 table lists. */
const AUTH = new Set(["authError", "expired", "required",
  "unauthorized", "lockedDomainExpired", "invalidCredentials",
  "loginRequired"]);
const dec = (b: Uint8Array) => new TextDecoder().decode(b);
const key = (w: Who) => `${w.client}|${w.platform}`;
const DAY_MS = 86_400_000;

/** Removes every secret value from a sentence. */
export function scrub(s: string, secrets: string[]): string {
  return secrets.filter(Boolean)
    .reduce((t, v) => t.split(v).join("[token]"), s);
}

/** The instant (ms) the day's quota resets: the next midnight in
 * Pacific time (the quota page). On a clock-change day it is out by
 * an hour. */
export function nextMidnightPacific(nowMs: number): number {
  const f = new Intl.DateTimeFormat("en-GB", { timeZone:
    "America/Los_Angeles", hourCycle: "h23", hour: "2-digit",
  minute: "2-digit", second: "2-digit" }).formatToParts(new Date(nowMs));
  const n = (t: string) => Number(f.find((p) => p.type === t)?.value);
  const sinceMidnight = n("hour") * 3600 + n("minute") * 60 + n("second");
  return nowMs + (86_400 - sinceMidnight) * 1000;
}

async function nowMs(ctx: YtCtx): Promise<number | undefined> {
  const t = await ctx.o.clock.now();
  const ms = t.ok ? Date.parse(t.instant) : NaN;
  return Number.isNaN(ms) ? undefined : ms;
}

const noClock = () => marketingRefuse("platform-error",
  "the clock gave no time, so no call was made");

/** What a Google answer says: the reason, the code and the words. */
function errorOf(res: HttpResponse): { reason: string; text: string;
  oauth: string } {
  let j: Json = {};
  try { j = JSON.parse(dec(res.body)) as Json; } catch { /* not JSON */ }
  const e = typeof j.error === "object" && j.error ? j.error : {};
  const oauth = typeof j.error === "string" ? j.error : "";
  const reason = String(e.errors?.[0]?.reason ?? e.status ?? oauth ?? "");
  const text = [oauth, j.error_description, e.message, reason]
    .filter((x) => typeof x === "string" && x).join(": ");
  return { reason, text, oauth };
}

async function refuseFor(ctx: YtCtx, w: Who, res: HttpResponse,
  secrets: string[]): Ans<never> {
  const { reason, text, oauth } = errorOf(res);
  const said = `YouTube said: ${scrub(`HTTP ${res.status}${text
    ? ` ${text}` : ""}`, secrets)}`;
  const now = await nowMs(ctx);
  const hold = async (k: string, until: number, how: string) => {
    ctx.blocked.set(k, until);
    return marketingRefuse("rate-limited", `${said}. Come back after `
      + `${new Date(until).toISOString()} (${how}).`);
  };
  if (QUOTA.has(reason)) {
    if (now === undefined) return noClock();
    return hold(APP_KEY, nextMidnightPacific(now),
      "the day's quota resets at midnight Pacific time");
  }
  if (RATE.has(reason) || USER_RATE.has(reason) || res.status === 429) {
    if (now === undefined) return noClock();
    const given = Number(res.headers["retry-after"]);
    const secs = given > 0 ? given : ctx.o.rateWaitSeconds ?? 60;
    return hold(USER_RATE.has(reason) || res.status === 429 ? key(w)
      : APP_KEY, now + secs * 1000, given > 0 ? "as the platform said"
      : `about ${secs} seconds, a wait chosen here: the pages give none`);
  }
  if (reason === "uploadLimitExceeded") {
    return marketingRefuse("rate-limited", `${said}. The channel's daily `
      + "upload limit is YouTube's own and no time to return is given.");
  }
  // a wrong application is our fault, never the end of the client's grant
  const ours = oauth === "invalid_client" || oauth === "unauthorized_client";
  if (!ours && (oauth === "invalid_grant" || res.status === 401
    || AUTH.has(reason))) {
    return marketingRefuse("token-lapsed", said);
  }
  return marketingRefuse("platform-error", said);
}

/** Refuses at once while a platform's "come back" time has not come,
 * for this client and platform or for the whole application. */
async function waiting(ctx: YtCtx, w: Who): Ans<object> {
  const now = await nowMs(ctx);
  if (now === undefined) return noClock();
  for (const k of [key(w), APP_KEY]) {
    const until = ctx.blocked.get(k);
    if (until === undefined) continue;
    if (now >= until) { ctx.blocked.delete(k); continue; }
    return marketingRefuse("rate-limited", "YouTube asked us to wait; "
      + `come back after ${new Date(until).toISOString()}.`);
  }
  return marketingOk();
}

/** What one call is made of. `url` is whole; `query` is added. */
export type Send = {
  method: "GET" | "POST" | "PUT" | "DELETE"; url: string;
  query?: Record<string, string | number | boolean>;
  /** Form fields, sent as the body so that secrets stay out of
   * addresses. */
  form?: Record<string, string>;
  /** A JSON body. */
  json?: unknown;
  /** Raw bytes and their content type, for an upload. */
  bytes?: { data: Uint8Array; type: string };
  headers?: Record<string, string>;
  /** Statuses besides 2xx that are answers, not refusals (308). */
  also?: number[];
};
export type Got = { json: Json; status: number;
  headers: Record<string, string> };

const enc = (s: string) => new TextEncoder().encode(s);

/** One call, any method. Never repeated here: a write is sent once. */
export async function send(ctx: YtCtx, w: Who, token: string, c: Send,
  also: string[] = []): Ans<Got> {
  const wait = await waiting(ctx, w);
  if (!wait.ok) return wait;
  if (token) ctx.known.add(token);
  also.forEach((t) => ctx.known.add(t));
  const secrets = [...ctx.known];
  const qs = new URLSearchParams(Object.entries(c.query ?? {})
    .map(([k, v]) => [k, String(v)]));
  const url = `${c.url}${qs.size ? `${c.url.includes("?") ? "&" : "?"}`
    + qs : ""}`;
  const form = c.form ? new URLSearchParams(c.form).toString()
    : undefined;
  const body = c.bytes?.data ?? (form ? enc(form)
    : c.json !== undefined ? enc(JSON.stringify(c.json)) : undefined);
  const type = c.bytes?.type ?? (form ? "application/x-www-form-urlencoded"
    : c.json !== undefined ? "application/json; charset=UTF-8"
      : undefined);
  let res: HttpResponse;
  try {
    res = await ctx.http({ method: c.method, url, maxBytes:
      ctx.o.maxBytes ?? DEFAULT_MAX_BYTES, ...(body ? { body } : {}),
    headers: { ...(token ? { authorization: `Bearer ${token}` } : {}),
      accept: "application/json", ...(type ? { "content-type": type }
        : {}), ...c.headers } });
  } catch (e) {
    return marketingRefuse("platform-error", scrub(
      `YouTube gave no answer: ${(e as Error).message}`, secrets));
  }
  const fine = res.status < 300 || (c.also ?? []).includes(res.status);
  if (!fine) return refuseFor(ctx, w, res, secrets);
  const headers = res.headers;
  if (res.body.length === 0) return marketingOk({ json: {},
    status: res.status, headers });
  try {
    return marketingOk({ json: JSON.parse(dec(res.body)) as Json,
      status: res.status, headers });
  } catch {
    return marketingRefuse("platform-error",
      "YouTube's answer was not JSON");
  }
}

/** Ids YouTube gives: letters, digits, `_` and `-` only. A cursor is a
 * short strict string. Anything else from an answer is never put in a
 * request. */
export const isId = (v: unknown): v is string =>
  typeof v === "string" && /^[A-Za-z0-9_-]{5,64}$/.test(v);
export const isCursor = (v: unknown): v is string =>
  typeof v === "string" && /^[A-Za-z0-9_=.-]{1,400}$/.test(v);
export { DAY_MS };
