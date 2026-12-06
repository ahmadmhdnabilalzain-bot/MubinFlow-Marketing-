// One call to the Graph API. The token goes in the Authorization
// header and nowhere else; no address, message or record carries it.
// The platform's refusals come back in its own words under the
// port's codes, and "come back later" is remembered and respected.
import {
  marketingOk, marketingRefuse, type MarketingAnswer,
  type MarketingConnectorCode,
} from "@payroll/marketing/marketing";
import {
  APP_KEY, SLOW_ABOVE, SLOW_GAP_MS, type MetaCtx,
} from "./ctx";
import { DEFAULT_MAX_BYTES, type HttpResponse } from "./http";

const sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

export type Who = { client: string; platform: string };
export type Code = MarketingConnectorCode;
export type Ans<T extends object> = Promise<MarketingAnswer<T, Code>>;
export type Json = Record<string, any>;

/** Error codes the rate-limit page lists as throttling. */
const THROTTLE = new Set([4, 17, 32, 341, 613]);
/** Error codes and subcodes the error page ties to a token. */
const TOKEN = new Set([102, 190]);
const TOKEN_SUB = new Set([458, 459, 460, 463, 464, 467, 492]);
/** The rolling window the app limit is counted over, in minutes. */
const WINDOW_MIN = 60;

const dec = (b: Uint8Array) => new TextDecoder().decode(b);
const key = (w: Who) => `${w.client}|${w.platform}`;

/** Removes every secret value from a sentence. */
export function scrub(s: string, secrets: string[]): string {
  return secrets.filter(Boolean)
    .reduce((t, v) => t.split(v).join("[token]"), s);
}

function header(res: HttpResponse, name: string): Json | undefined {
  try { return JSON.parse(res.headers[name] ?? ""); } catch {
    return undefined;
  }
}

/** Minutes the platform says to wait, from its usage headers. */
function waitMinutes(res: HttpResponse): number {
  const buc = header(res, "x-business-use-case-usage") ?? {};
  const mins = Object.values(buc).flat().map((u: any) =>
    Number(u?.estimated_time_to_regain_access) || 0);
  const best = Math.max(0, ...mins);
  return best > 0 ? best : WINDOW_MIN;
}

async function nowMs(ctx: MetaCtx): Promise<number | undefined> {
  const t = await ctx.o.clock.now();
  const ms = t.ok ? Date.parse(t.instant) : NaN;
  return Number.isNaN(ms) ? undefined : ms;
}

const noClock = () => marketingRefuse("platform-error",
  "the clock gave no time, so no call was made");

/** The highest usage percentage the headers of an answer show. */
function usage(res: HttpResponse): number {
  const app = header(res, "x-app-usage") ?? {};
  const buc = Object.values(header(res, "x-business-use-case-usage")
    ?? {}).flat() as Json[];
  const all = [app, ...buc].flatMap((u) => [u?.call_count,
    u?.total_time, u?.total_cputime]).map(Number);
  return Math.max(0, ...all.filter((n) => !Number.isNaN(n)));
}

function words(res: HttpResponse, secrets: string[]): string {
  let text = "";
  try {
    const e = (JSON.parse(dec(res.body)) as Json).error ?? {};
    text = [e.code === undefined ? "" : `(#${e.code})`, e.message]
      .filter(Boolean).join(" ");
  } catch { /* not JSON */ }
  return scrub(`HTTP ${res.status}${text ? ` ${text}` : ""}`, secrets);
}

async function refuseFor(ctx: MetaCtx, w: Who, res: HttpResponse,
  secrets: string[]): Ans<never> {
  let e: Json = {};
  try { e = (JSON.parse(dec(res.body)) as Json).error ?? {}; } catch { /**/ }
  const said = `Meta said: ${words(res, secrets)}`;
  if (THROTTLE.has(e.code) || res.status === 429) {
    const mins = waitMinutes(res);
    const now = await nowMs(ctx);
    if (now === undefined) return noClock();
    const until = now + mins * 60_000;
    // Codes 4 and 17 are the whole application's: hold every call.
    ctx.blocked.set(e.code === 4 || e.code === 17 ? APP_KEY : key(w),
      until);
    return marketingRefuse("rate-limited", `${said}. Come back after `
      + `${new Date(until).toISOString()} (about ${mins} minutes).`);
  }
  if (TOKEN.has(e.code) || TOKEN_SUB.has(e.error_subcode)) {
    return marketingRefuse("token-lapsed", said);
  }
  return marketingRefuse("platform-error", said);
}

/** Refuses at once while a platform's "come back" time has not come,
 * for this client and platform or for the whole application. */
async function waiting(ctx: MetaCtx, w: Who): Ans<object> {
  const now = await nowMs(ctx);
  if (now === undefined) return noClock();
  for (const k of [key(w), APP_KEY]) {
    const until = ctx.blocked.get(k);
    if (until === undefined) continue;
    if (now >= until) { ctx.blocked.delete(k); continue; }
    return marketingRefuse("rate-limited", "Meta asked us to wait; come "
      + `back after ${new Date(until).toISOString()}.`);
  }
  return marketingOk();
}

/** Encodes each part of a path. */
const safePath = (p: string) =>
  p.split("/").map(encodeURIComponent).join("/");

/** GET `path` with `query`, the token in a header. `also` lists other
 * secrets to keep out of any message. */
export async function graph(ctx: MetaCtx, w: Who, token: string,
  path: string, query: Record<string, string | number> = {},
  also: string[] = []): Ans<{ json: Json }> {
  const wait = await waiting(ctx, w);
  if (!wait.ok) return wait;
  ctx.known.add(token);
  also.forEach((t) => ctx.known.add(t));
  const secrets = [...ctx.known];
  const qs = new URLSearchParams(
    Object.entries(query).map(([k, v]) => [k, String(v)]));
  const url = `https://graph.facebook.com/`
    + `${ctx.version}/${safePath(path)}${qs.size ? `?${qs}` : ""}`;
  let res: HttpResponse;
  try {
    if (ctx.slow) await (ctx.o.sleep ?? sleep)(SLOW_GAP_MS);
    res = await ctx.http({ method: "GET", url, maxBytes:
      ctx.o.maxBytes ?? DEFAULT_MAX_BYTES, headers: {
      authorization: `Bearer ${token}`, accept: "application/json" } });
  } catch (e) {
    return marketingRefuse("platform-error", scrub(
      `Meta gave no answer: ${(e as Error).message}`, secrets));
  }
  ctx.slow = usage(res) > SLOW_ABOVE;
  if (res.status >= 400) return refuseFor(ctx, w, res, secrets);
  try {
    return marketingOk({ json: JSON.parse(dec(res.body)) as Json });
  } catch {
    return marketingRefuse("platform-error", "Meta's answer was not JSON");
  }
}

/** Ids Meta gives are digits only; a cursor is a short strict string.
 * Anything else from an answer is never put in a request. */
export const isId = (v: unknown): v is string =>
  typeof v === "string" && /^\d{1,40}$/.test(v);
export const isCursor = (v: unknown): v is string =>
  typeof v === "string" && /^[A-Za-z0-9_=-]{1,400}$/.test(v);
