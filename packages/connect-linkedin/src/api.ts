// One call to LinkedIn's REST API. The token goes in the
// Authorization header and nowhere else; no address, message or
// record carries it. LinkedIn's refusals come back in its own words
// under the port's codes, and "come back later" is remembered.
import {
  marketingOk, marketingRefuse, type MarketingAnswer,
  type MarketingConnectorCode,
} from "@payroll/marketing/marketing";
import { REST, type LiCtx } from "./ctx";
import { DEFAULT_MAX_BYTES, type HttpResponse } from "./http";

export type Code = MarketingConnectorCode;
export type Ans<T extends object> = Promise<MarketingAnswer<T, Code>>;
export type Json = Record<string, any>;

const dec = (b: Uint8Array) => new TextDecoder().decode(b);
const enc = (s: string) => new TextEncoder().encode(s);
/** A comment creation is throttled for a minute (comments page). */
const COMMENT_THROTTLE = /Comment create throttled/i;

/** Removes every secret value from a sentence. */
export function scrub(s: string, secrets: string[]): string {
  return secrets.filter(Boolean)
    .reduce((t, v) => t.split(v).join("[token]"), s);
}

async function nowMs(ctx: LiCtx): Promise<number | undefined> {
  const t = await ctx.o.clock.now();
  const ms = t.ok ? Date.parse(t.instant) : NaN;
  return Number.isNaN(ms) ? undefined : ms;
}
const noClock = () => marketingRefuse("platform-error",
  "the clock gave no time, so no call was made");

/** The next 00:00 UTC: the rate page says the limits reset then. */
const midnight = (ms: number) => Math.floor(ms / 86_400_000 + 1)
  * 86_400_000;

function words(res: HttpResponse, secrets: string[]): string {
  let text = "";
  try {
    const e = JSON.parse(dec(res.body)) as Json;
    text = [e.serviceErrorCode === undefined ? ""
      : `(#${e.serviceErrorCode})`, e.message].filter(Boolean).join(" ");
  } catch { /* not JSON */ }
  return scrub(`HTTP ${res.status}${text ? ` ${text}` : ""}`, secrets);
}

async function refuseFor(ctx: LiCtx, client: string, res: HttpResponse,
  secrets: string[]): Ans<never> {
  const said = `LinkedIn said: ${words(res, secrets)}`;
  if (res.status === 429) {
    const now = await nowMs(ctx);
    if (now === undefined) return noClock();
    const short = COMMENT_THROTTLE.test(dec(res.body));
    const until = short ? now + 60_000 : midnight(now);
    ctx.blocked.set(client, until);
    return marketingRefuse("rate-limited", `${said}. Come back after `
      + `${new Date(until).toISOString()}.`);
  }
  if (res.status === 401) return marketingRefuse("token-lapsed", said);
  // The errors page tells the caller to retry 409, 500 and 503 (the
  // posts page) and 504 is a time-out: a repeat with the key may go.
  if ([409, 500, 502, 503, 504].includes(res.status)) {
    return marketingRefuse("platform-error", `LinkedIn answered, try `
      + `again: ${words(res, secrets)}`);
  }
  return marketingRefuse("platform-error", said);
}

/** Refuses at once while LinkedIn's "come back" time has not come. */
async function waiting(ctx: LiCtx, client: string): Ans<object> {
  const now = await nowMs(ctx);
  if (now === undefined) return noClock();
  const until = ctx.blocked.get(client);
  if (until === undefined) return marketingOk();
  if (now >= until) { ctx.blocked.delete(client); return marketingOk(); }
  return marketingRefuse("rate-limited", "LinkedIn asked us to wait; "
    + `come back after ${new Date(until).toISOString()}.`);
}

/** What one call is made of. */
export type Send = {
  method: "GET" | "POST" | "PUT" | "DELETE"; path?: string;
  /** Already encoded, as the Rest.li pages show it. */
  query?: string; json?: unknown;
  bytes?: { data: Uint8Array; type: string };
  /** A whole address LinkedIn gave (an upload address). */
  url?: string; headers?: Record<string, string>;
  /** False for the uploads the pages say take no token. */
  token?: boolean; version?: boolean;
};
export type Reply = { json: Json; headers: Record<string, string> };

const LI_HOST = /^https:\/\/([a-z0-9-]+\.)*linkedin\.com\//;

/** One call, any method. Never repeated here: a write is sent once. */
export async function send(ctx: LiCtx, client: string, token: string,
  c: Send, also: string[] = []): Ans<Reply> {
  const wait = await waiting(ctx, client);
  if (!wait.ok) return wait;
  ctx.known.add(token);
  also.forEach((t) => ctx.known.add(t));
  const secrets = [...ctx.known];
  if (c.url && !LI_HOST.test(c.url)) return marketingRefuse(
    "platform-error", "LinkedIn gave an address that is not its own");
  const url = c.url ?? `${REST}/${c.path}${c.query ? `?${c.query}` : ""}`;
  const body = c.bytes?.data ?? (c.json === undefined ? undefined
    : enc(JSON.stringify(c.json)));
  const type = c.bytes?.type ?? (c.json === undefined ? undefined
    : "application/json");
  let res: HttpResponse;
  try {
    res = await ctx.http({ method: c.method, url, maxBytes:
      ctx.o.maxBytes ?? DEFAULT_MAX_BYTES, ...(body ? { body } : {}),
    headers: { ...(c.token === false ? {} : { authorization:
      `Bearer ${token}` }), accept: "application/json",
    ...(c.url ? {} : { "linkedin-version": ctx.version,
      "x-restli-protocol-version": "2.0.0" }),
    ...(type ? { "content-type": type } : {}), ...c.headers } });
  } catch (e) {
    return marketingRefuse("platform-error", scrub(
      `LinkedIn gave no answer: ${(e as Error).message}`, secrets));
  }
  if (res.status >= 400) return refuseFor(ctx, client, res, secrets);
  if (res.body.length === 0) return marketingOk({ json: {},
    headers: res.headers });
  try {
    return marketingOk({ json: JSON.parse(dec(res.body)) as Json,
      headers: res.headers });
  } catch {
    return marketingRefuse("platform-error",
      "LinkedIn's answer was not JSON");
  }
}

/** Rest.li 2.0 encoding as the pages show it: reserved characters
 * encoded, brackets and commas of a List or record left as written. */
export const rl = (v: string) => encodeURIComponent(v)
  .replace(/%28/g, "(").replace(/%29/g, ")");

/** Identifiers LinkedIn gives are strict; anything else from an
 * answer is never put in a request. */
export const ORG = /^urn:li:organization:\d{1,20}$/;
export const POST = /^urn:li:(share|ugcPost):\d{1,30}$/;
export const COMMENT = new RegExp("^urn:li:comment:\\(urn:li:"
  + "(activity|ugcPost|share):\\d{1,30},\\d{1,30}\\)$");
export const isOrg = (v: unknown): v is string =>
  typeof v === "string" && ORG.test(v);
export const isPost = (v: unknown): v is string =>
  typeof v === "string" && POST.test(v);
