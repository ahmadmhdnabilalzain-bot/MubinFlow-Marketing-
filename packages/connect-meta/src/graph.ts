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

/** Error codes the rate-limit page lists as throttling, the business
 * use case ones of ads included (read 2026-12-23). */
const THROTTLE = new Set([4, 17, 32, 341, 613, 80000, 80001, 80002,
  80003, 80004, 80005, 80006, 80008, 80009, 80014]);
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

/** What one call to Meta is made of. */
export type Send = {
  method: "GET" | "POST" | "DELETE"; path: string;
  query?: Record<string, string | number>;
  /** Form fields, sent as the body so that words stay out of addresses. */
  form?: Record<string, string | number | boolean>;
  /** Raw bytes and their content type, for an upload. */
  bytes?: { data: Uint8Array; type: string };
  /** A file on disk sent as the body, in pieces, with its type. */
  file?: { path: string; size: number; type: string };
  /** Another host (an upload host) and the word before the token. */
  host?: string; scheme?: "Bearer" | "OAuth";
  /** A whole address, for an upload host (its path is checked by the
   * caller: identifiers are digits). */
  url?: string;
  /** A time limit of its own, for an upload. */
  timeoutMs?: number;
  headers?: Record<string, string>;
};

const enc = (s: string) => new TextEncoder().encode(s);

/** One call, any method. Never repeated here: a write is sent once. */
export async function send(ctx: MetaCtx, w: Who, token: string, c: Send,
  also: string[] = []): Ans<{ json: Json }> {
  const wait = await waiting(ctx, w);
  if (!wait.ok) return wait;
  ctx.known.add(w.client, w.platform, token);
  also.forEach((t) => ctx.known.add(w.client, w.platform, t));
  const secrets = ctx.known.list(w.client, w.platform);
  const qs = new URLSearchParams(Object.entries(c.query ?? {})
    .map(([k, v]) => [k, String(v)]));
  const url = c.url ?? `${c.host ?? "https://graph.facebook.com"}/`
    + `${ctx.version}/${safePath(c.path)}${qs.size ? `?${qs}` : ""}`;
  const form = c.form ? new URLSearchParams(Object.entries(c.form)
    .map(([k, v]) => [k, String(v)])).toString() : undefined;
  const body = c.bytes?.data ?? (form ? enc(form) : undefined);
  const type = c.bytes?.type ?? c.file?.type ?? (form
    ? "application/x-www-form-urlencoded" : undefined);
  let res: HttpResponse;
  try {
    if (ctx.slow) await (ctx.o.sleep ?? sleep)(SLOW_GAP_MS);
    res = await ctx.http({ method: c.method, url,
      ...(c.timeoutMs ? { timeoutMs: c.timeoutMs } : {}), maxBytes:
      ctx.o.maxBytes ?? DEFAULT_MAX_BYTES, ...(body ? { body } : {}),
    ...(c.file ? { file: { path: c.file.path, size: c.file.size } } : {}),
    headers: { ...(token ? { authorization:
      `${c.scheme ?? "Bearer"} ${token}` } : {}),
    accept: "application/json", ...(type ? { "content-type": type } : {}),
      ...c.headers } });
  } catch (e) {
    return marketingRefuse("platform-error", scrub(
      `Meta gave no answer: ${(e as Error).message}`, secrets));
  }
  ctx.slow = usage(res) > SLOW_ABOVE;
  if (res.status >= 400) return refuseFor(ctx, w, res, secrets);
  try {
    return marketingOk({ json: JSON.parse(dec(res.body)) as Json });
  } catch {
    // A write may have taken: it is treated as no answer at all.
    return marketingRefuse("platform-error",
      "Meta gave no answer that can be read: it was not JSON");
  }
}

/** GET `path` with `query`, the token in a header. `also` lists other
 * secrets to keep out of any message. */
export const graph = (ctx: MetaCtx, w: Who, token: string, path: string,
  query: Record<string, string | number> = {}, also: string[] = []) =>
  send(ctx, w, token, { method: "GET", path, query }, also);

/** Ids Meta gives are digits only; a cursor is a short strict string.
 * Anything else from an answer is never put in a request. */
export const isId = (v: unknown): v is string =>
  typeof v === "string" && /^\d{1,40}$/.test(v);
export const isCursor = (v: unknown): v is string =>
  typeof v === "string" && /^[A-Za-z0-9_=-]{1,400}$/.test(v);
