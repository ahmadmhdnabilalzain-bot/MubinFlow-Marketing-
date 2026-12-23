// One call to Threads. The token goes in the body of a POST and in
// the query of a GET or DELETE (the pages show `access_token` as a
// parameter); it is scrubbed from every message and never kept in a
// record. Threads' refusals come back in its words under the port's
// codes, and "come back later" is remembered and respected.
import {
  marketingOk, marketingRefuse, type MarketingAnswer,
  type MarketingConnectorCode,
} from "@payroll/marketing/marketing";
import { API, type ThreadsCtx } from "./ctx";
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

export async function nowMs(ctx: ThreadsCtx): Promise<number | undefined> {
  const t = await ctx.o.clock.now();
  const ms = t.ok ? Date.parse(t.instant) : Number.NaN;
  return Number.isNaN(ms) ? undefined : ms;
}
const noClock = () => marketingRefuse("platform-error",
  "the clock gave no time, so no call was made");

function words(res: HttpResponse, secrets: string[]): string {
  let text = "";
  try {
    const e = (JSON.parse(dec(res.body)) as Json).error ?? {};
    text = [e.code === undefined ? "" : `(#${e.code})`, e.message]
      .filter(Boolean).join(" ");
  } catch { /* not JSON */ }
  return scrub(`HTTP ${res.status}${text ? ` ${text}` : ""}`, secrets);
}

async function refuseFor(ctx: ThreadsCtx, w: Who, res: HttpResponse,
  secrets: string[]): Ans<never> {
  const said = `Threads said: ${words(res, secrets)}`;
  if (res.status === 429) {
    const now = await nowMs(ctx);
    if (now === undefined) return noClock();
    const after = Number(res.headers["retry-after"]);
    const secs = after > 0 ? Math.ceil(after) : FALLBACK_WAIT_S;
    ctx.blocked.set(w.client, now + secs * 1000);
    return marketingRefuse("rate-limited", `${said}. Come back after `
      + `${new Date(now + secs * 1000).toISOString()}.`);
  }
  if (res.status === 401) return marketingRefuse("token-lapsed", said);
  return marketingRefuse("platform-error", said);
}

async function waiting(ctx: ThreadsCtx, w: Who): Ans<object> {
  const now = await nowMs(ctx);
  if (now === undefined) return noClock();
  const until = ctx.blocked.get(w.client);
  if (until !== undefined && now < until) {
    return marketingRefuse("rate-limited", "Threads asked us to wait; "
      + `come back after ${new Date(until).toISOString()}.`);
  }
  ctx.blocked.delete(w.client);
  return marketingOk();
}

const safePath = (p: string) =>
  p.split("/").map(encodeURIComponent).join("/");

/** What one call to Threads is made of. */
export type Send = {
  method: "GET" | "POST" | "DELETE"; path: string;
  query?: Record<string, string | number>;
  /** Form fields of a POST. */
  form?: Record<string, string | number | boolean>;
  /** Another root than the versioned one (the token address). */
  root?: string;
};

/** One call. Never repeated here: a write is sent once. */
export async function send(ctx: ThreadsCtx, w: Who, token: string,
  c: Send): Ans<{ json: Json }> {
  const wait = await waiting(ctx, w);
  if (!wait.ok) return wait;
  ctx.known.add(token);
  const secrets = [...ctx.known];
  const post = c.method === "POST";
  const qs = new URLSearchParams([...Object.entries(c.query ?? {})
    .map(([k, v]) => [k, String(v)] as [string, string]),
  ...(post ? [] : [["access_token", token] as [string, string]])]);
  const url = `${c.root ?? API}/${safePath(c.path)}${qs.size ? `?${qs}` : ""}`;
  const form = post ? new URLSearchParams([...Object.entries(c.form
    ?? {}).map(([k, v]) => [k, String(v)] as [string, string]),
  ["access_token", token]]).toString() : undefined;
  let res: HttpResponse;
  try {
    res = await ctx.http({ method: c.method, url, maxBytes:
      ctx.o.maxBytes ?? DEFAULT_MAX_BYTES,
    ...(form ? { body: enc(form) } : {}),
    headers: { accept: "application/json", ...(form
      ? { "content-type": "application/x-www-form-urlencoded" }
      : {}) } });
  } catch (e) {
    return marketingRefuse("platform-error", scrub(
      `Threads gave no answer: ${(e as Error).message}`, secrets));
  }
  if (res.status >= 400) return refuseFor(ctx, w, res, secrets);
  if (res.body.length === 0) return marketingOk({ json: {} });
  try {
    return marketingOk({ json: JSON.parse(dec(res.body)) as Json });
  } catch {
    return marketingRefuse("platform-error",
      "Threads' answer was not JSON");
  }
}

/** Ids Threads gives are digits only; anything else from an answer is
 * never put in a request. */
export const isId = (v: unknown): v is string =>
  typeof v === "string" && /^\d{1,40}$/.test(v);
