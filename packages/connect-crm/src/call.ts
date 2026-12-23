// One call to a CRM provider. The key goes in the Authorization header
// and nowhere else; no address, message or record carries it. A
// refusal says what the provider said, scrubbed of every key, under
// our codes; a 429 is remembered and respected. A write is sent once:
// nothing here repeats a request.
import {
  marketingOk, marketingRefuse, type MarketingAnswer,
} from "@payroll/marketing/marketing";
import { DEFAULT_PURPOSE, type CrmCtx, type Provider } from "./ctx";
import { DEFAULT_MAX_BYTES, type HttpResponse } from "./http";
import { NO_GRANT, zohoKey } from "./zoho-token";

export type Code =
  | "invalid-input" | "not-permitted" | "not-connected" | "not-found"
  | "idempotency-conflict" | "rate-limited" | "token-lapsed"
  | "platform-error" | "no-consent-basis" | "outcome-unknown";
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

const NAME: Record<Provider, string> = { hubspot: "HubSpot",
  zoho: "Zoho CRM", klaviyo: "Klaviyo" };
export const nameOf = (p: Provider) => NAME[p];

/** The client's key for a provider, opened for this call only. */
export async function openKey(ctx: CrmCtx, client: string, p: Provider):
  Ans<{ key: string }> {
  const ref = ctx.o.keyRef(client, p);
  if (!ref) return marketingRefuse("not-connected",
    `no ${NAME[p]} key is sealed for this client (secret reference `
    + "missing)");
  const r = await ctx.o.secrets.open(client, ref, ctx.o.adapter);
  if (!r.ok) return marketingRefuse("not-connected", `the client's `
    + `${NAME[p]} key could not be opened (${r.code}); purpose `
    + `${ctx.o.purpose ?? DEFAULT_PURPOSE}`);
  ctx.known.add(r.value);
  return p === "zoho" ? zohoKey(ctx, client, r.value)
    : marketingOk({ key: r.value });
}

async function nowMs(ctx: CrmCtx): Promise<number | undefined> {
  const t = await ctx.o.clock.now();
  const ms = t.ok ? Date.parse(t.instant) : NaN;
  return Number.isNaN(ms) ? undefined : ms;
}
const noClock = () => marketingRefuse("platform-error",
  "the clock gave no time, so no call was made");
const bkey = (client: string, p: Provider) => `${client}\n${p}`;

async function waiting(ctx: CrmCtx, client: string, p: Provider):
  Ans<object> {
  const now = await nowMs(ctx);
  if (now === undefined) return noClock();
  const until = ctx.blocked.get(bkey(client, p));
  if (until !== undefined && now < until) {
    return marketingRefuse("rate-limited", `${NAME[p]} answered 429; `
      + `come back after ${new Date(until).toISOString()}.`);
  }
  ctx.blocked.delete(bkey(client, p));
  return marketingOk();
}

/** The words a provider's error body carries, whichever shape. */
function words(res: HttpResponse, secrets: string[]): string {
  let text = "";
  try {
    const j = JSON.parse(dec(res.body)) as Json;
    text = tidy(j.message ?? j.errors?.[0]?.detail ?? j.code);
  } catch { /* not JSON */ }
  return scrub(`HTTP ${res.status}${text ? ` ${text}` : ""}`, secrets);
}

async function refuseFor(ctx: CrmCtx, client: string, p: Provider,
  res: HttpResponse, secrets: string[]): Ans<never> {
  const said = `${NAME[p]} said: ${words(res, secrets)}`;
  if (res.status === 429) {
    const now = await nowMs(ctx);
    if (now === undefined) return noClock();
    const until = now + (ctx.o.waitMs ?? 60_000);
    ctx.blocked.set(bkey(client, p), until);
    return marketingRefuse("rate-limited", `${said}. Come back after `
      + `${new Date(until).toISOString()} (a wait of ours).`);
  }
  if (res.status === 401 && p === "zoho") {
    // a renewed token is dropped, to be renewed; a plain one cannot be
    if (!ctx.zoho.delete(client)) return marketingRefuse("token-lapsed",
      `${NO_GRANT} (${said})`);
  }
  if (res.status === 401 || res.status === 403) {
    return marketingRefuse("token-lapsed", said);
  }
  return marketingRefuse(res.status === 404 ? "not-found"
    : "platform-error", said);
}

export type Req = { method: "GET" | "POST"; url: string;
  headers?: Record<string, string>; json?: unknown };

/** The answer's body and, for a 207, its status too. */
export async function call(ctx: CrmCtx, client: string, p: Provider,
  auth: string, r: Req): Ans<{ json: Json; status: number }> {
  const wait = await waiting(ctx, client, p);
  if (!wait.ok) return wait;
  ctx.known.add(auth);
  const secrets = [...ctx.known];
  let res: HttpResponse;
  try {
    res = await ctx.http({ method: r.method, url: r.url,
      maxBytes: ctx.o.maxBytes ?? DEFAULT_MAX_BYTES,
      ...(r.json !== undefined ? { body: enc(JSON.stringify(r.json)) }
        : {}),
      headers: { authorization: auth, accept: "application/json",
        ...(r.json !== undefined ? { "content-type":
          "application/json" } : {}), ...r.headers } });
  } catch (e) {
    return marketingRefuse("platform-error", scrub(
      `${NAME[p]} gave no answer: ${(e as Error).message}`, secrets));
  }
  if (res.status >= 400) return refuseFor(ctx, client, p, res, secrets);
  if (res.status === 204) return marketingOk({ json: {}, status: 204 });
  try {
    return marketingOk({ json: JSON.parse(dec(res.body)) as Json,
      status: res.status });
  } catch {
    return marketingRefuse("platform-error",
      `${NAME[p]}'s answer was not JSON`);
  }
}

/** True when a refusal means no answer came back. */
export const lost = (message: string, p: Provider): boolean =>
  message.startsWith(`${NAME[p]} gave no answer`);
