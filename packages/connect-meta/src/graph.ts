// One call to the Graph API. The token goes in the Authorization
// header and nowhere else; no address, message or record carries it.
// The platform's refusals come back in its own words under the
// port's codes, and "come back later" is remembered and respected.
import {
  marketingOk, marketingRefuse, type MarketingAnswer,
  type MarketingConnectorCode,
} from "@payroll/marketing/marketing";
import type { MetaCtx } from "./ctx";
import type { HttpResponse } from "./http";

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

async function nowMs(ctx: MetaCtx): Promise<number> {
  const t = await ctx.o.clock.now();
  return t.ok ? Date.parse(t.instant) : 0;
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
    const until = (await nowMs(ctx)) + mins * 60_000;
    ctx.blocked.set(key(w), until);
    return marketingRefuse("rate-limited", `${said}. Come back after `
      + `${new Date(until).toISOString()} (about ${mins} minutes).`);
  }
  if (TOKEN.has(e.code) || TOKEN_SUB.has(e.error_subcode)) {
    return marketingRefuse("token-lapsed", said);
  }
  return marketingRefuse("platform-error", said);
}

/** Refuses at once while a platform's "come back" time has not come. */
async function waiting(ctx: MetaCtx, w: Who): Ans<object> {
  const until = ctx.blocked.get(key(w));
  if (until === undefined) return marketingOk();
  if ((await nowMs(ctx)) >= until) {
    ctx.blocked.delete(key(w));
    return marketingOk();
  }
  return marketingRefuse("rate-limited", "Meta asked us to wait; come "
    + `back after ${new Date(until).toISOString()}.`);
}

/** GET `path` with `query`, the token in a header. `also` lists other
 * secrets to keep out of any message. */
export async function graph(ctx: MetaCtx, w: Who, token: string,
  path: string, query: Record<string, string | number> = {},
  also: string[] = []): Ans<{ json: Json }> {
  const wait = await waiting(ctx, w);
  if (!wait.ok) return wait;
  const secrets = [token, ...also];
  const qs = new URLSearchParams(
    Object.entries(query).map(([k, v]) => [k, String(v)]));
  const url = `https://graph.facebook.com/`
    + `${ctx.version}/${path}${qs.size ? `?${qs}` : ""}`;
  let res: HttpResponse;
  try {
    res = await ctx.http({ method: "GET", url, headers: {
      authorization: `Bearer ${token}`, accept: "application/json" } });
  } catch (e) {
    return marketingRefuse("platform-error", scrub(
      `Meta gave no answer: ${(e as Error).message}`, secrets));
  }
  if (res.status >= 400) return refuseFor(ctx, w, res, secrets);
  try {
    return marketingOk({ json: JSON.parse(dec(res.body)) as Json });
  } catch {
    return marketingRefuse("platform-error", "Meta's answer was not JSON");
  }
}
