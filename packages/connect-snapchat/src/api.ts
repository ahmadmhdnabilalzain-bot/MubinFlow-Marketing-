// One call to Snapchat. The token goes in the Authorization header
// and nowhere else; no address, message or record carries it. The
// platform's refusals come back in its own words under the port's
// codes, and "come back later" is remembered and respected.
import {
  marketingOk, marketingRefuse, type MarketingAnswer,
  type MarketingConnectorCode,
} from "@payroll/marketing/marketing";
import {
  BUSINESS, DEFAULT_WAIT_SECONDS, type SnapCtx,
} from "./ctx";
import { DEFAULT_MAX_BYTES, type HttpResponse } from "./http";

export type Who = { client: string; platform: string };
export type Code = MarketingConnectorCode;
export type Ans<T extends object> = Promise<MarketingAnswer<T, Code>>;
export type Json = Record<string, any>;

const dec = (b: Uint8Array) => new TextDecoder().decode(b);
const enc = (s: string) => new TextEncoder().encode(s);
const key = (w: Who) => `${w.client}|${w.platform}`;
const WORDS_MAX = 400;

/** Removes every secret value from a sentence. */
export function scrub(s: string, secrets: string[]): string {
  return secrets.filter(Boolean)
    .reduce((t, v) => t.split(v).join("[secret]"), s);
}

/** Ids from Snapchat: UUIDs, or (spotlights) short url-safe strings. */
export const isUuid = (v: unknown): v is string => typeof v === "string"
  && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
    .test(v);
export const isSpotlightId = (v: unknown): v is string =>
  typeof v === "string" && /^[A-Za-z0-9_-]{8,200}$/.test(v);
export const isCursor = (v: unknown): v is string =>
  typeof v === "string" && /^[A-Za-z0-9_=-]{1,400}$/.test(v);

/** An address on the business host: path parts are encoded. */
export function biz(path: string[], query: Record<string, string
  | number> = {}): string {
  const qs = new URLSearchParams(Object.entries(query)
    .map(([k, v]) => [k, String(v)]));
  return `${BUSINESS}/${path.map(encodeURIComponent).join("/")}`
    + (qs.size ? `?${qs}` : "");
}

/** What one call is made of. A body is JSON, a form or raw bytes. */
export type Send = {
  method: "GET" | "POST" | "PUT" | "DELETE"; url: string; json?: unknown;
  form?: Record<string, string>; bytes?: { data: Uint8Array; type: string };
};

async function nowMs(ctx: SnapCtx): Promise<number | undefined> {
  const t = await ctx.o.clock.now();
  const ms = t.ok ? Date.parse(t.instant) : NaN;
  return Number.isNaN(ms) ? undefined : ms;
}
const noClock = () => marketingRefuse("platform-error",
  "the clock gave no time, so no call was made");

function said(res: HttpResponse, secrets: string[]): string {
  let text = "";
  try {
    const e = JSON.parse(dec(res.body)) as Json;
    // an OAuth refusal keeps its code beside its words
    const oauth = e.error_description && typeof e.error === "string"
      ? `${e.error}:` : "";
    text = [e.error_code, oauth, e.display_message ?? e.debug_message
      ?? e.error_description ?? e.error].filter(Boolean).join(" ");
  } catch { /* not JSON */ }
  return scrub(`Snapchat said: HTTP ${res.status}${text ? ` ${text}` : ""}`,
    secrets).slice(0, WORDS_MAX);
}

async function limited(ctx: SnapCtx, w: Who, res: HttpResponse,
  secrets: string[]): Ans<never> {
  const secs = Number(res.headers["retry-after"]);
  const wait = secs > 0 ? secs : DEFAULT_WAIT_SECONDS;
  const now = await nowMs(ctx);
  if (now === undefined) return noClock();
  const until = now + wait * 1000;
  ctx.blocked.set(key(w), until);
  return marketingRefuse("rate-limited", `${said(res, secrets)}. Come back `
    + `after ${new Date(until).toISOString()}.`);
}

/** Refuses at once while Snapchat's "come back" time has not come. */
async function waiting(ctx: SnapCtx, w: Who): Ans<object> {
  const now = await nowMs(ctx);
  if (now === undefined) return noClock();
  const until = ctx.blocked.get(key(w));
  if (until === undefined) return marketingOk();
  if (now >= until) { ctx.blocked.delete(key(w)); return marketingOk(); }
  return marketingRefuse("rate-limited", "Snapchat asked us to wait; "
    + `come back after ${new Date(until).toISOString()}.`);
}

function headersOf(token: string, c: Send): Record<string, string> {
  const type = c.bytes?.type ?? (c.json !== undefined ? "application/json"
    : c.form ? "application/x-www-form-urlencoded" : undefined);
  return { ...(token ? { authorization: `Bearer ${token}` } : {}),
    accept: "application/json", ...(type ? { "content-type": type } : {}) };
}

const bodyOf = (c: Send) => c.bytes?.data ?? (c.json !== undefined
  ? enc(JSON.stringify(c.json)) : c.form
    ? enc(new URLSearchParams(c.form).toString()) : undefined);

/** One call, any method. Never repeated here: a write is sent once.
 * `also` lists other secrets to keep out of any message. */
export async function send(ctx: SnapCtx, w: Who, token: string, c: Send,
  also: string[] = []): Ans<{ json: Json }> {
  const wait = await waiting(ctx, w);
  if (!wait.ok) return wait;
  if (token) ctx.known.add(token);
  also.forEach((t) => ctx.known.add(t));
  const secrets = [...ctx.known];
  const body = bodyOf(c);
  let res: HttpResponse;
  try {
    res = await ctx.http({ method: c.method, url: c.url, maxBytes:
      ctx.o.maxBytes ?? DEFAULT_MAX_BYTES, headers: headersOf(token, c),
    ...(body ? { body } : {}) });
  } catch (e) {
    return marketingRefuse("platform-error", scrub(
      `Snapchat gave no answer: ${(e as Error).message}`, secrets));
  }
  if (res.status === 429) return limited(ctx, w, res, secrets);
  if (res.status === 401) return marketingRefuse("token-lapsed",
    said(res, secrets));
  if (res.status === 404) return marketingRefuse("not-found",
    said(res, secrets));
  // A server error may follow a write that took: a repeat with the
  // key may go, but a write is never sent blindly again.
  if ([500, 502, 503, 504].includes(res.status)) return marketingRefuse(
    "platform-error", `Snapchat answered, try again: ${said(res, secrets)
      .replace(/^Snapchat said: /, "")}`);
  if (res.status >= 400) return marketingRefuse("platform-error",
    said(res, secrets));
  return parsed(res, secrets);
}

function parsed(res: HttpResponse, secrets: string[]) {
  let json: Json;
  try { json = JSON.parse(dec(res.body)) as Json; } catch {
    return marketingRefuse("platform-error",
      "Snapchat's answer was not JSON");
  }
  if (json.request_status === "ERROR") return marketingRefuse(
    "platform-error", scrub(`Snapchat said: ${[json.error_code,
      json.display_message ?? json.debug_message].filter(Boolean)
      .join(" ")}`, secrets).slice(0, WORDS_MAX));
  return marketingOk({ json });
}

/** GET an address with the token in a header. */
export const get = (ctx: SnapCtx, w: Who, token: string, url: string) =>
  send(ctx, w, token, { method: "GET", url });
