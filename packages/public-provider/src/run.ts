// One bounded call: a GET to the vendor, the key in a header only.
// Nothing is sent unless the table is fresh and the bound holds.
import { ageDays, CREDIT_MICROS, ENDPOINTS, MAX_PAGES, READ_AT,
  type Endpoint, type Role, type Served } from "./endpoints";
import { withTimeout } from "./http";
import type { Bounds, Http } from "./types";
import type { MarketingPublicCode } from "@payroll/marketing/marketing";

const HOST = "https://api.scrapecreators.com";
/** A client call waits at least this long; some calls are slow. */
export const CALL_MS = 45_000;
export const DEFAULTS = { maxPosts: 30, maxRunMicros: 100_000,
  timeoutMs: 120_000, maxTotalMicros: 2_000_000,
  maxBytes: 5_000_000, maxPriceAgeDays: 45 } as const;

/** A bound the host gave: a finite whole number above zero, else the
 * default. */
export const pos = (v: unknown, d: number): number =>
  typeof v === "number" && Number.isSafeInteger(v) && v > 0 ? v : d;

/** The port's refusal: a code from its closed list, and words. */
export type PublicRefusal = { ok: false; code: MarketingPublicCode;
  message: string };
export const refuse = (code: PublicRefusal["code"], message: string):
PublicRefusal => ({ ok: false, code, message });

export type Plan = { micros: number; pages: number };

/** Checks everything before the run starts. */
export function plan(p: Served, role: Role, items: number, b: Bounds,
  now: string, maxAge: number): Plan | PublicRefusal {
  const age = ageDays(READ_AT, now);
  if (!(age >= 0 && age <= pos(maxAge, DEFAULTS.maxPriceAgeDays)))
    return refuse("provider-error",
    `price-stale: the ${p} price table was read on ${READ_AT}: `
    + "too old for this day (or the clock is earlier than the table)");
  const cap = pos(b.maxPosts, DEFAULTS.maxPosts);
  if (!Number.isInteger(items) || items < 1 || items > cap) {
    return refuse("provider-error",
      `over-bound: ${items} results asked; at most ${cap} a run`);
  }
  const t = ENDPOINTS[p];
  const pages = role === "posts"
    ? Math.min(MAX_PAGES, Math.ceil(items / t.posts!.pageSize)) : 1;
  const credits = role === "posts" ? pages * t.posts!.credits
    : t.account.reduce((n, e) => n + e.credits, 0);
  const micros = credits * CREDIT_MICROS;
  const run = pos(b.maxRunMicros, DEFAULTS.maxRunMicros);
  if (micros > run) return refuse("provider-error", "over-bound: the run "
    + `could cost up to ${micros} micro-dollars; the bound is ${run}`);
  return { micros, pages };
}

/** The call's own refusal, with what it may have cost. */
export type CallRefusal = PublicRefusal & { micros: number;
  status?: number };
export type CallOk = { ok: true; body: Record<string, any>;
  micros: number };
export type Caller = (ep: Endpoint, params: Record<string, string>) =>
Promise<CallOk | CallRefusal>;

const text = (b: Uint8Array) => new TextDecoder().decode(b);
const scrub = (s: string, t: string) => t ? s.split(t).join("[key]") : s;

function words(res: { status: number; body: Uint8Array }, t: string) {
  let m = "";
  try {
    const j = JSON.parse(text(res.body));
    m = [j?.error, j?.message].filter((x) => typeof x === "string")
      .join(": ");
  } catch { /* not JSON */ }
  return scrub(`HTTP ${res.status}${m ? ` ${m}` : ""}`, t).slice(0, 400);
}

/** The sentence that says when to come back (90 seconds if the
 * provider named no time). */
function retry(h: string | undefined): string {
  const n = Number(h);
  const secs = Number.isFinite(n) && n > 0 ? Math.ceil(n) : 90;
  return `; come back after ${secs} seconds`;
}

/** Makes the caller for one run: key, seam and limits are fixed. */
export function caller(http: Http, key: string, name: string, ms: number,
  maxBytes: number, cache?: string): Caller {
  return async (ep, params) => {
    const q = new URLSearchParams(params);
    if (cache) q.set("cache_max_age", cache);
    const may = ep.credits * CREDIT_MICROS;
    let res;
    try {
      res = await withTimeout(http, ms)({ method: "GET",
        url: `${HOST}${ep.path}?${q}`, maxBytes,
        headers: { "x-api-key": key, accept: "application/json" } });
    } catch {
      return { ...refuse("provider-error", "the call went out and no "
        + "answer came: the provider may have charged for it"),
      micros: may };
    }
    return answer(res, ep, key, name, maxBytes, may);
  };
}

function answer(res: { status: number; headers: Record<string, string>;
  body: Uint8Array; truncated?: boolean }, ep: Endpoint, key: string,
name: string, maxBytes: number, may: number): CallOk | CallRefusal {
  const no = (code: PublicRefusal["code"], m: string, micros = 0):
  CallRefusal => ({ ...refuse(code, m), micros, status: res.status });
  if (res.truncated || res.body.length > maxBytes) return no(
    "provider-error", `the provider's answer was longer than ${maxBytes}`
    + " bytes: not read", may);
  const s = res.status;
  if (s === 401) return no("not-connected", "the provider did not accept "
    + `the key in the secret "${name}"`);
  if (s === 429) return no("rate-limited",
    words(res, key) + retry(res.headers["retry-after"]));
  if (s === 400 || s === 422) return no("invalid-input", words(res, key));
  if (s === 404 || s === 403) return no("not-found", words(res, key));
  if (s === 402) return no("provider-error",
    "out-of-credits: " + words(res, key));
  if (s !== 200) return no("provider-error", words(res, key));
  return ok(res, may, no);
}

function ok(res: { body: Uint8Array }, may: number,
  no: (c: PublicRefusal["code"], m: string, n?: number) => CallRefusal):
CallOk | CallRefusal {
  let j: any;
  try { j = JSON.parse(text(res.body)); } catch {
    return no("provider-error", "the provider's answer was not JSON", may);
  }
  if (!j || typeof j !== "object" || Array.isArray(j)) return no(
    "provider-error", "the provider's answer was not an object", may);
  const c = j.credits_charged;
  const micros = typeof c === "number" && c >= 0
    ? Math.ceil(c * CREDIT_MICROS) : may;
  if (j.errorStatus === 404) return no("not-found",
    "the provider answered 200 with a not-found placeholder", micros);
  if (j.success === false) return no("provider-error",
    "the provider said the call did not succeed", micros);
  return { ok: true, body: j, micros };
}

/** Tells the host once, when the spend first passes its line: the work
 * goes on, and a failed notice stops nothing. */
export function overLine(o: { bounds?: { maxTotalMicros?: number };
  overTotal?: (client: string | undefined, spent: number) => unknown }) {
  let told = false;
  return async (client: string | undefined, spent: number) => {
    const line = pos(o.bounds?.maxTotalMicros, DEFAULTS.maxTotalMicros);
    if (told || spent <= line) return;
    told = true;
    try {
      await o.overTotal?.(client, spent);
    } catch {
      told = false; // told at the next call
    }
  };
}
