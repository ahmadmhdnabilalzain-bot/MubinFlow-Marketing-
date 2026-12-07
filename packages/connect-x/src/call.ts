// One call to X. The token goes in the Authorization header and
// nowhere else; no address, message or record carries it. X's
// refusals come back in its own words under the port's codes, and
// "come back later" is remembered and respected.
import {
  marketingOk, marketingRefuse, type MarketingAnswer,
  type MarketingConnectorCode,
} from "@payroll/marketing/marketing";
import { API, type XCtx } from "./ctx";
import { DEFAULT_MAX_BYTES, type HttpResponse } from "./http";

export type Who = { client: string };
export type Code = MarketingConnectorCode;
export type Ans<T extends object> = Promise<MarketingAnswer<T, Code>>;
export type Json = Record<string, any>;

const FALLBACK_WAIT_S = 15 * 60;
const dec = (b: Uint8Array) => new TextDecoder().decode(b);
const enc = (s: string) => new TextEncoder().encode(s);

/** Removes every secret value from a sentence. */
export function scrub(s: string, secrets: string[]): string {
  return secrets.filter(Boolean)
    .reduce((t, v) => t.split(v).join("[token]"), s);
}

async function nowMs(ctx: XCtx): Promise<number | undefined> {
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
    text = [e.title, e.detail, e.error, e.error_description]
      .filter((v) => typeof v === "string").join(": ");
  } catch { /* not JSON */ }
  return scrub(`HTTP ${res.status}${text ? ` ${text}` : ""}`, secrets);
}

/** Seconds to wait: `retry-after`, else `x-rate-limit-reset` (epoch
 * seconds) less now, else a quarter of an hour. */
function waitSeconds(res: HttpResponse, now: number): number {
  const after = Number(res.headers["retry-after"]);
  if (after > 0) return Math.ceil(after);
  const reset = Number(res.headers["x-rate-limit-reset"]);
  return reset > 0 ? Math.max(1, Math.ceil(reset - now / 1000))
    : FALLBACK_WAIT_S;
}

async function refuseFor(ctx: XCtx, w: Who, res: HttpResponse,
  secrets: string[]): Ans<never> {
  const said = `X said: ${words(res, secrets)}`;
  if (res.status === 429) {
    const now = await nowMs(ctx);
    if (now === undefined) return noClock();
    const secs = waitSeconds(res, now);
    ctx.blocked.set(w.client, now + secs * 1000);
    return marketingRefuse("rate-limited", `${said}. Come back after `
      + `${new Date(now + secs * 1000).toISOString()}.`);
  }
  if (res.status === 401) return marketingRefuse("token-lapsed", said);
  return marketingRefuse("platform-error", said);
}

async function waiting(ctx: XCtx, w: Who): Ans<object> {
  const now = await nowMs(ctx);
  if (now === undefined) return noClock();
  const until = ctx.blocked.get(w.client);
  if (until !== undefined && now < until) {
    return marketingRefuse("rate-limited", "X asked us to wait; come "
      + `back after ${new Date(until).toISOString()}.`);
  }
  ctx.blocked.delete(w.client);
  return marketingOk();
}

const safePath = (p: string) =>
  p.split("/").map(encodeURIComponent).join("/");

/** What one call to X is made of. */
export type Send = {
  method: "GET" | "POST" | "PUT" | "DELETE"; path: string;
  query?: Record<string, string | number>;
  /** A JSON body. */
  json?: unknown;
  /** Form fields, for the token and revoke addresses. */
  form?: Record<string, string>;
  /** Raw bytes and their content type (a multipart upload). */
  bytes?: { data: Uint8Array; type: string };
  /** The application's id and secret, sent as `Basic`. */
  basic?: { id: string; secret: string };
};

/** One call. Never repeated here: a write is sent once. */
export async function send(ctx: XCtx, w: Who, token: string, c: Send,
  also: string[] = []): Ans<{ json: Json }> {
  const wait = await waiting(ctx, w);
  if (!wait.ok) return wait;
  if (token) ctx.known.add(token);
  also.forEach((t) => ctx.known.add(t));
  const secrets = [...ctx.known];
  const qs = new URLSearchParams(Object.entries(c.query ?? {})
    .map(([k, v]) => [k, String(v)]));
  const url = `${API}/${safePath(c.path)}${qs.size ? `?${qs}` : ""}`;
  const body = c.bytes?.data ?? (c.json !== undefined
    ? enc(JSON.stringify(c.json)) : c.form
      ? enc(new URLSearchParams(c.form).toString()) : undefined);
  const type = c.bytes?.type ?? (c.json !== undefined
    ? "application/json" : c.form
      ? "application/x-www-form-urlencoded" : undefined);
  const auth = c.basic ? `Basic ${Buffer.from(
    `${c.basic.id}:${c.basic.secret}`).toString("base64")}`
    : token ? `Bearer ${token}` : undefined;
  if (c.basic) ctx.known.add(Buffer.from(
    `${c.basic.id}:${c.basic.secret}`).toString("base64"));
  let res: HttpResponse;
  try {
    res = await ctx.http({ method: c.method, url, maxBytes:
      ctx.o.maxBytes ?? DEFAULT_MAX_BYTES, ...(body ? { body } : {}),
    headers: { accept: "application/json",
      ...(auth ? { authorization: auth } : {}),
      ...(type ? { "content-type": type } : {}) } });
  } catch (e) {
    return marketingRefuse("platform-error", scrub(
      `X gave no answer: ${(e as Error).message}`, [...ctx.known]));
  }
  if (res.status >= 400) return refuseFor(ctx, w, res, [...ctx.known]);
  if (res.body.length === 0) return marketingOk({ json: {} });
  try {
    return marketingOk({ json: JSON.parse(dec(res.body)) as Json });
  } catch {
    return marketingRefuse("platform-error", "X's answer was not JSON");
  }
}

/** Ids X gives are digits only (the path pattern is 1 to 19 digits);
 * a cursor is a short strict string. Anything else from an answer is
 * never put in a request. */
export const isId = (v: unknown): v is string =>
  typeof v === "string" && /^[0-9]{1,19}$/.test(v);
export const isCursor = (v: unknown): v is string =>
  typeof v === "string" && /^[A-Za-z0-9_=-]{1,400}$/.test(v);
