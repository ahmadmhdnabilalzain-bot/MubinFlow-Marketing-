// Mailgun, read 2026-12-07 at documentation.mailgun.com (API reference
// pages `send`, `domains`, `events`, `bounces`, `complaints`,
// `unsubscribe`, `mg-auth`, and the user manual). Hosts: api.mailgun.net
// (US) and api.eu.mailgun.net (EU).
// One call to Mailgun. The key goes in the Authorization header (HTTP
// Basic, user `api`) and nowhere else; no address, message or record
// carries it. Mailgun's refusals come back in its own words under
// our codes, and a 429 is remembered and respected.
import {
  marketingOk, marketingRefuse, type MarketingAnswer,
} from "@payroll/marketing/marketing";
import { DEFAULT_MAX_BYTES, type HttpResponse } from "./http";
import { HOSTS, DEFAULT_PURPOSE, type EmailCtx } from "./ctx";

export type Code =
  | "invalid-input" | "not-permitted" | "not-connected" | "not-found"
  | "idempotency-conflict" | "rate-limited" | "token-lapsed"
  | "platform-error" | "domain-unverified" | "outside-hours"
  | "list-refused" | "operation-not-offered";
export type Ans<T extends object> = Promise<MarketingAnswer<T, Code>>;
export type Json = Record<string, any>;

const dec = (b: Uint8Array) => new TextDecoder().decode(b);
const enc = (s: string) => new TextEncoder().encode(s);

/** Removes every secret value from a sentence. */
export function scrub(s: string, secrets: string[]): string {
  return secrets.filter(Boolean)
    .reduce((t, v) => t.split(v).join("[key]"), s);
}

/** What a provider says is data: bounded, without control marks. */
export const tidy = (s: unknown, max = 300): string =>
  String(s ?? "").replace(/[\u0000-\u001f\u007f]/g, " ").slice(0, max);

/** The client's key, opened for this call only. */
export async function openKey(ctx: EmailCtx, client: string):
  Ans<{ key: string }> {
  const ref = ctx.o.keyRef(client);
  if (!ref) return marketingRefuse("not-connected",
    "no Mailgun key is sealed for this client (secret reference "
    + "missing)");
  const r = await ctx.o.secrets.open(client, ref, ctx.o.adapter);
  if (!r.ok) return marketingRefuse("not-connected", "the client's "
    + `Mailgun key could not be opened (${r.code}); purpose `
    + `${ctx.o.purpose ?? DEFAULT_PURPOSE}`);
  ctx.known.add(r.value);
  return marketingOk({ key: r.value });
}

async function nowMs(ctx: EmailCtx): Promise<number | undefined> {
  const t = await ctx.o.clock.now();
  const ms = t.ok ? Date.parse(t.instant) : NaN;
  return Number.isNaN(ms) ? undefined : ms;
}

const noClock = () => marketingRefuse("platform-error",
  "the clock gave no time, so no call was made");

async function waiting(ctx: EmailCtx, client: string): Ans<object> {
  const now = await nowMs(ctx);
  if (now === undefined) return noClock();
  const until = ctx.blocked.get(client);
  if (until !== undefined && now < until) {
    return marketingRefuse("rate-limited", "Mailgun answered 429; come "
      + `back after ${new Date(until).toISOString()}.`);
  }
  ctx.blocked.delete(client);
  return marketingOk();
}

function words(res: HttpResponse, secrets: string[]): string {
  let text = "";
  try { text = tidy((JSON.parse(dec(res.body)) as Json).message); } catch {
    /* not JSON */
  }
  return scrub(`HTTP ${res.status}${text ? ` ${text}` : ""}`, secrets);
}

async function refuseFor(ctx: EmailCtx, client: string, res: HttpResponse,
  secrets: string[]): Ans<never> {
  const said = `Mailgun said: ${words(res, secrets)}`;
  if (res.status === 429) {
    const now = await nowMs(ctx);
    if (now === undefined) return noClock();
    const until = now + (ctx.o.waitMs ?? 60_000);
    ctx.blocked.set(client, until);
    return marketingRefuse("rate-limited", `${said}. Come back after `
      + `${new Date(until).toISOString()} (a wait of ours: Mailgun's `
      + "pages give none).");
  }
  if (res.status === 401 || res.status === 403) {
    return marketingRefuse("token-lapsed", said);
  }
  return marketingRefuse(res.status === 404 ? "not-found"
    : "platform-error", said);
}

/** What one call to Mailgun is made of. */
export type Send = {
  method: "GET" | "POST"; path?: string; url?: string;
  query?: Record<string, string | number>;
  /** Form fields, sent as multipart/form-data. */
  fields?: [string, string][];
};

/** The address Mailgun gives for a next page, if it is on its own
 * host and under the path we asked for; else nothing. */
export function sameHost(ctx: EmailCtx, url: unknown, under: string):
  string | undefined {
  if (typeof url !== "string") return undefined;
  const base = HOSTS[ctx.o.region ?? "us"];
  try {
    const u = new URL(url);
    return u.origin === base && u.pathname.startsWith(under)
      && !u.username && !u.password ? u.toString() : undefined;
  } catch { return undefined; }
}

function multipart(fields: [string, string][]):
{ body: Uint8Array; type: string } {
  const b = `----mf${crypto.randomUUID()}`;
  const text = fields.map(([k, v]) => `--${b}\r\nContent-Disposition: `
    + `form-data; name="${k.replace(/["\r\n]/g, "")}"\r\n\r\n${v}\r\n`)
    .join("") + `--${b}--\r\n`;
  return { body: enc(text), type: `multipart/form-data; boundary=${b}` };
}

/** One call, any method. Never repeated here: a write is sent once.
 * A refusal says only what Mailgun said, scrubbed of the key. */
export async function call(ctx: EmailCtx, client: string, key: string,
  c: Send): Ans<{ json: Json }> {
  const wait = await waiting(ctx, client);
  if (!wait.ok) return wait;
  const auth = Buffer.from(`api:${key}`).toString("base64");
  ctx.known.add(auth);
  const secrets = [...ctx.known];
  const qs = new URLSearchParams(Object.entries(c.query ?? {})
    .map(([k, v]) => [k, String(v)]));
  const url = c.url ?? `${HOSTS[ctx.o.region ?? "us"]}${c.path ?? ""}`
    + `${qs.size ? `?${qs}` : ""}`;
  const mp = c.fields ? multipart(c.fields) : undefined;
  let res: HttpResponse;
  try {
    res = await ctx.http({ method: c.method, url,
      maxBytes: ctx.o.maxBytes ?? DEFAULT_MAX_BYTES,
      ...(mp ? { body: mp.body } : {}),
      headers: { authorization: `Basic ${auth}`,
        accept: "application/json",
        ...(mp ? { "content-type": mp.type } : {}) } });
  } catch (e) {
    return marketingRefuse("platform-error", scrub(
      `Mailgun gave no answer: ${(e as Error).message}`, secrets));
  }
  if (res.status >= 400) return refuseFor(ctx, client, res, secrets);
  try {
    return marketingOk({ json: JSON.parse(dec(res.body)) as Json });
  } catch {
    return marketingRefuse("platform-error",
      "Mailgun's answer was not JSON");
  }
}

/** A path part: domain names only, never a free string. */
export const isDomain = (v: unknown): v is string =>
  typeof v === "string" && v.length <= 253
  && /^(?=.{1,253}$)([a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/
    .test(v);
