// One call to TikTok. The token goes in the Authorization header and
// nowhere else; no address, message or record carries it. TikTok's
// refusals come back in its own words under the port's codes, and
// "come back later" is remembered and respected.
import {
  marketingOk, marketingRefuse, type MarketingAnswer,
  type MarketingConnectorCode,
} from "@payroll/marketing/marketing";
import { API, WINDOW_MIN, type TtCtx } from "./ctx";
import {
  DEFAULT_MAX_BYTES, parseTikTok, quoteBigIds, type HttpResponse,
} from "./http";

export type Code = MarketingConnectorCode;
export type Ans<T extends object> = Promise<MarketingAnswer<T, Code>>;
export type Json = Record<string, any>;
export type Who = { client: string };

const dec = (b: Uint8Array) => new TextDecoder().decode(b);
const enc = (s: string) => new TextEncoder().encode(s);

/** Removes every secret value from a sentence. */
export function scrub(s: string, secrets: Iterable<string>): string {
  return [...secrets].filter((v) => v.length > 3)
    .reduce((t, v) => t.split(v).join("[secret]"), s);
}

async function nowMs(ctx: TtCtx): Promise<number | undefined> {
  const t = await ctx.o.clock.now();
  const ms = t.ok ? Date.parse(t.instant) : Number.NaN;
  return Number.isNaN(ms) ? undefined : ms;
}
const noClock = () => marketingRefuse("platform-error",
  "the clock gave no time, so no call was made");

/** What TikTok put in an error: the v2 shape `{error:{code,..}}`, the
 * OAuth shape `{error, error_description}`, or nothing. */
function errorOf(res: HttpResponse): { code?: string; text: string } {
  try {
    const j = parseTikTok(dec(res.body)) as Json;
    if (j.error && typeof j.error === "object") {
      return { code: j.error.code, text: [j.error.code, j.error.message]
        .filter(Boolean).join(": ") };
    }
    if (typeof j.error === "string") {
      return { code: j.error, text: [j.error, j.error_description]
        .filter(Boolean).join(": ") };
    }
  } catch { /* not JSON */ }
  return { text: "" };
}

/** Whether an answer that was not an HTTP error still failed: v2
 * answers carry `error.code`, and anything but `ok` is a failure. */
const failedBody = (res: HttpResponse) => {
  const e = errorOf(res);
  return e.code !== undefined && e.code !== "ok";
};

const LAPSED = new Set(["access_token_invalid", "invalid_grant"]);

async function refuseFor(ctx: TtCtx, key: string, res: HttpResponse,
  secrets: Iterable<string>): Ans<never> {
  const e = errorOf(res);
  const said = scrub(`HTTP ${res.status}${e.text ? ` ${e.text}` : ""}`
    .slice(0, 400), secrets);
  if (res.status === 429 || e.code === "rate_limit_exceeded") {
    const given = Number(res.headers["retry-after"]);
    const mins = given > 0 ? given / 60 : WINDOW_MIN;
    const now = await nowMs(ctx);
    if (now === undefined) return noClock();
    const until = now + mins * 60_000;
    ctx.blocked.set(key, until);
    return marketingRefuse("rate-limited", `TikTok said: ${said}. Come `
      + `back after ${new Date(until).toISOString()}.`);
  }
  if (e.code && LAPSED.has(e.code)) {
    return marketingRefuse("token-lapsed", `TikTok said: ${said}`);
  }
  // A server fault is not an answer about the call: it may be repeated.
  return marketingRefuse("platform-error", res.status >= 500
    ? `TikTok failed (${said}); repeat the call later`
    : `TikTok said: ${said}`);
}

/** Refuses at once while a "come back" time has not come. */
async function waiting(ctx: TtCtx, key: string): Ans<object> {
  const now = await nowMs(ctx);
  if (now === undefined) return noClock();
  const until = ctx.blocked.get(key);
  if (until === undefined) return marketingOk();
  if (now >= until) { ctx.blocked.delete(key); return marketingOk(); }
  return marketingRefuse("rate-limited", "TikTok asked us to wait; come "
    + `back after ${new Date(until).toISOString()}.`);
}

/** What one call to TikTok is made of. */
export type Send = {
  method: "GET" | "POST" | "PUT"; path?: string;
  query?: Record<string, string | number>;
  json?: unknown; form?: Record<string, string>;
  /** Raw bytes and their headers, for an upload. */
  bytes?: { data: Uint8Array; headers: Record<string, string> };
  /** A whole address, for an upload host (checked by the caller). */
  url?: string; noAuth?: boolean;
  /** Mends the answer's text before it is read as JSON. */
  text?: (t: string) => string;
};

/** One call, any method. Never repeated here: a write is sent once. */
export async function send(ctx: TtCtx, w: Who, token: string, c: Send,
  also: string[] = []): Ans<{ json: Json; headers: Record<string,
    string>; status: number }> {
  const qs = new URLSearchParams(Object.entries(c.query ?? {})
    .map(([k, v]) => [k, String(v)]));
  const url = c.url ?? `${API}${c.path}${qs.size ? `?${qs}` : ""}`;
  const key = `${w.client}|${c.path ?? new URL(url).pathname}`;
  const wait = await waiting(ctx, key);
  if (!wait.ok) return wait;
  if (token) ctx.known.add(token);
  also.forEach((t) => ctx.known.add(t));
  const body = c.bytes?.data ?? (c.json !== undefined
    ? enc(JSON.stringify(c.json)) : c.form
      ? enc(new URLSearchParams(c.form).toString()) : undefined);
  const type = c.json !== undefined ? "application/json; charset=UTF-8"
    : c.form ? "application/x-www-form-urlencoded" : undefined;
  let res: HttpResponse;
  try {
    res = await ctx.http({ method: c.method, url, maxBytes:
      ctx.o.maxBytes ?? DEFAULT_MAX_BYTES, ...(body ? { body } : {}),
    headers: { ...(token && !c.noAuth ? { authorization:
      `Bearer ${token}` } : {}), accept: "application/json",
    ...(type ? { "content-type": type } : {}),
    ...c.bytes?.headers } });
  } catch (e) {
    return marketingRefuse("platform-error", scrub(
      `TikTok gave no answer: ${(e as Error).message}`, ctx.known));
  }
  if (res.status >= 400 || failedBody(res)) {
    return refuseFor(ctx, key, res, ctx.known);
  }
  if (res.body.length === 0) {
    return marketingOk({ json: {}, headers: res.headers,
      status: res.status });
  }
  try {
    const text = quoteBigIds((c.text ?? ((t) => t))(dec(res.body)));
    return marketingOk({ json: JSON.parse(text) as Json,
      headers: res.headers, status: res.status });
  } catch {
    return marketingRefuse("platform-error", "TikTok's answer was not "
      + "JSON");
  }
}

/** An id TikTok gave is kept only in a strict form; so is a cursor. */
export const isPublishId = (v: unknown): v is string =>
  typeof v === "string" && /^[A-Za-z0-9_.~-]{1,64}$/.test(v);
export const isOpenId = (v: unknown): v is string =>
  typeof v === "string" && /^[A-Za-z0-9_.~-]{1,128}$/.test(v);
export const isVideoId = (v: unknown): v is string =>
  typeof v === "string" && /^\d{1,30}$/.test(v);
