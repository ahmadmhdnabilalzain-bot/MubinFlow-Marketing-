// One call to a client's WordPress REST API. The application password
// goes in one header and nowhere else; no address, message or record
// carries it. What the site says is data: bounded and scrubbed.
// Nothing here repeats a request.
import { lookup } from "node:dns/promises";
import {
  marketingSiteAddressCheck, marketingSiteIpPrivate,
} from "@payroll/contract";
import {
  marketingOk, marketingRefuse, type MarketingAnswer,
} from "@payroll/marketing/marketing";
import {
  DEFAULT_PURPOSE, type Ctx, type Site,
} from "./ctx";
import { DEFAULT_MAX_BYTES, type HttpResponse } from "./http";

export type Code =
  | "invalid-input" | "not-connected" | "not-found" | "rate-limited"
  | "token-lapsed" | "platform-error" | "not-exposed" | "no-plugin"
  | "not-approved" | "changed-since";
export type Ans<T extends object> = Promise<MarketingAnswer<T, Code>>;
export type Json = Record<string, any>;

const HOST = /^[a-z0-9]([a-z0-9.-]{0,251}[a-z0-9])?(:\d{1,5})?$/;

/** Removes every secret value from a sentence. */
export function scrub(s: string, secrets: string[]): string {
  return secrets.filter(Boolean)
    .reduce((t, v) => t.split(v).join("[key]"), s);
}
/** What a site says is data: bounded, without control marks. */
export const tidy = (s: unknown, max = 300): string =>
  String(s ?? "").replace(/[\u0000-\u001f\u007f]/g, " ").slice(0, max);

/** The site's origin, or null when it is not one we may call. */
export function originOf(ctx: Ctx, s: Site): string | null {
  let u: URL;
  try { u = new URL(s.baseUrl); } catch { return null; }
  if (u.username || u.password || u.search || u.hash) return null;
  if (u.pathname !== "/" || !HOST.test(u.host.toLowerCase())) return null;
  const loop = ctx.o.allowLoopback === true && u.protocol === "http:"
    && u.hostname === "127.0.0.1";
  if (loop) return u.origin;
  return u.protocol === "https:"
    && marketingSiteAddressCheck(u.origin).ok ? u.origin : null;
}

/** On the real seam, a public name that leads to a private machine is
 * not called either. A name that does not resolve fails at the call. */
async function leadsInside(ctx: Ctx, origin: string): Promise<boolean> {
  if (ctx.o.http || ctx.o.allowLoopback) return false;
  try {
    const found = await lookup(new URL(origin).hostname, { all: true });
    return found.some((a) => marketingSiteIpPrivate(a.address));
  } catch { return false; }
}

type Auth = { value: string; secrets: string[] };

async function auth(ctx: Ctx, client: string, s: Site):
Ans<{ auth: Auth }> {
  if (!s.tokenRef || !/^[^:\u0000-\u001f]{1,60}$/u.test(s.user)) {
    return marketingRefuse("not-connected", "no application password is "
      + "sealed for this client: ask them to make one (Users, Profile, "
      + "Application Passwords) and give it through the secure form");
  }
  const r = await ctx.o.secrets.open(client, s.tokenRef, ctx.o.adapter);
  if (!r.ok) return marketingRefuse("not-connected", "the client's "
    + `application password could not be opened (${r.code}); purpose `
    + (ctx.o.purpose ?? DEFAULT_PURPOSE));
  const basic = Buffer.from(`${s.user}:${r.value}`).toString("base64");
  ctx.known.add(r.value); ctx.known.add(basic);
  return marketingOk({ auth: { value: `Basic ${basic}`,
    secrets: [r.value, basic] } });
}

async function nowMs(ctx: Ctx): Promise<number | undefined> {
  const t = await ctx.o.clock.now();
  const ms = t.ok ? Date.parse(t.instant) : NaN;
  return Number.isNaN(ms) ? undefined : ms;
}

async function waiting(ctx: Ctx, client: string): Ans<object> {
  const now = await nowMs(ctx);
  if (now === undefined) return marketingRefuse("platform-error",
    "the clock gave no time, so no call was made");
  const until = ctx.blocked.get(client);
  if (until !== undefined && now < until) {
    return marketingRefuse("rate-limited", "the site said too many "
      + `requests; come back after ${new Date(until).toISOString()}.`);
  }
  ctx.blocked.delete(client);
  return marketingOk();
}

async function failure(ctx: Ctx, client: string, res: HttpResponse,
  j: Json | undefined, secrets: string[]):
  Promise<MarketingAnswer<never, Code> | null> {
  if (res.status < 400) return null;
  const said = scrub(`The site said: HTTP ${res.status} `
    + tidy(j?.message, 150), secrets).trim();
  if (res.status === 429) {
    const until = ((await nowMs(ctx)) ?? Date.now())
      + (ctx.o.waitMs ?? 10_000);
    ctx.blocked.set(client, until);
    return marketingRefuse("rate-limited", `${said}. Come back after `
      + `${new Date(until).toISOString()} (a wait of ours).`);
  }
  if (res.status === 401 || res.status === 403) {
    return marketingRefuse("token-lapsed", `${said} (the application `
      + "password, or the user's right to do this, is missing)");
  }
  if (res.status === 404) return marketingRefuse("not-found", said);
  return marketingRefuse("platform-error", said);
}

export type Req = {
  method: "GET" | "POST" | "DELETE"; route: string;
  query?: Record<string, string | number>; body?: Json;
};

async function exchange(ctx: Ctx, client: string, r: Req, origin: string,
  authz: string): Ans<{ data: any; headers: Record<string, string> }> {
  const url = new URL(`/wp-json${r.route}`, origin);
  for (const [n, v] of Object.entries(r.query ?? {})) {
    url.searchParams.set(n, String(v));
  }
  const secrets = [...ctx.known];
  let res: HttpResponse;
  try {
    res = await ctx.http({ method: r.method, url: url.toString(),
      headers: { authorization: authz, accept: "application/json",
        ...(r.body ? { "content-type": "application/json" } : {}) },
      maxBytes: ctx.o.maxBytes ?? DEFAULT_MAX_BYTES,
      ...(r.body ? { body: new TextEncoder().encode(
        JSON.stringify(r.body)) } : {}) });
  } catch (e) {
    return marketingRefuse("platform-error", scrub(
      `The site gave no answer: ${(e as Error).message}`, secrets));
  }
  let j: any;
  try { j = JSON.parse(new TextDecoder().decode(res.body)); }
  catch { /* checked below */ }
  const bad = await failure(ctx, client, res, j, secrets);
  if (bad) return bad;
  return j === undefined ? marketingRefuse("platform-error",
    "the site's answer was not JSON (a firewall page, perhaps)")
    : marketingOk({ data: j, headers: res.headers });
}

/** The JSON of a call, with the headers (the page count is in them). */
export async function wp(ctx: Ctx, client: string, r: Req):
Ans<{ data: any; headers: Record<string, string> }> {
  const s = ctx.o.site(client);
  const origin = s && originOf(ctx, s);
  if (!s || !origin) return marketingRefuse("not-connected",
    "no public https WordPress site address is set for this client");
  if (await leadsInside(ctx, origin)) return marketingRefuse(
    "not-connected", "the site address leads to a private machine");
  const k = await auth(ctx, client, s);
  if (!k.ok) return k;
  const wait = await waiting(ctx, client);
  if (!wait.ok) return wait;
  return exchange(ctx, client, r, origin, k.auth.value);
}
