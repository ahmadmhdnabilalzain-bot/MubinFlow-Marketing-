// One bounded run: "run and get the items" through the provider's
// call. Nothing is sent unless the table is fresh and the bound
// holds; the token goes out in the Authorization header only.
import { ACTORS, ageDays, type Actor, type ActorRole, type Served }
  from "./actors";
import { withTimeout } from "./http";
import type { Http, Bounds } from "./types";
import type { MarketingPublicCode } from "@payroll/marketing/marketing";

const HOST = "https://api.apify.com/v2/actors/";
export const DEFAULTS = { maxPosts: 30, maxRunMicros: 100_000,
  timeoutMs: 120_000, maxTotalMicros: 2_000_000,
  maxBytes: 5_000_000, maxPriceAgeDays: 45 } as const;

/** A bound the host gave: a finite whole number above zero, else the
 * default. */
export const pos = (v: unknown, d: number): number =>
  typeof v === "number" && Number.isSafeInteger(v) && v > 0 ? v : d;

export type Plan = { actor: Actor; input: object; items: number;
  micros: number };
/** The port's refusal: a code from its closed list, and words. */
export type PublicRefusal = { ok: false; code: MarketingPublicCode;
  message: string };
const refuse = (code: PublicRefusal["code"], message: string):
PublicRefusal => ({ ok: false, code, message });

/** Checks everything before the run starts. */
export function plan(p: Served, role: ActorRole, input: object,
  items: number, b: Bounds, now: string, maxAge: number, spent: number):
Plan | PublicRefusal {
  const actor = ACTORS[p][role];
  const age = ageDays(actor.readAt, now);
  if (!(age >= 0 && age <= pos(maxAge, DEFAULTS.maxPriceAgeDays)))
    return refuse("provider-error",
    `price-stale: the ${p} price table was read on ${actor.readAt}: `
    + "too old for this day (or the clock is earlier than the table)");
  const cap = pos(b.maxPosts, DEFAULTS.maxPosts);
  if (!Number.isInteger(items) || items < 1 || items > cap) {
    return refuse("provider-error",
      `over-bound: ${items} results asked; at most ${cap} a run`);
  }
  const micros = Math.ceil(actor.microsPerResult * items);
  const run = pos(b.maxRunMicros, DEFAULTS.maxRunMicros);
  if (micros > run) return refuse("provider-error", "over-bound: the run "
    + `could cost up to ${micros} micro-dollars; the bound is ${run}`);
  const total = pos(b.maxTotalMicros, DEFAULTS.maxTotalMicros);
  if (spent + micros > total) return refuse("provider-error",
    `over-bound: this run would take the spend past ${total} micro-dollars`);
  return { actor, input, items, micros };
}

const text = (b: Uint8Array) => new TextDecoder().decode(b);
const scrub = (s: string, t: string) => t ? s.split(t).join("[token]") : s;

function words(res: { status: number; body: Uint8Array }, t: string) {
  let m = "";
  try {
    const e = (JSON.parse(text(res.body)) as any).error;
    m = [e?.type, e?.message].filter((x) => typeof x === "string")
      .join(": ");
  } catch { /* not JSON */ }
  return scrub(`HTTP ${res.status}${m ? ` ${m}` : ""}`, t).slice(0, 400);
}

/** Runs the plan; the items, or the port's refusal. */
export async function execute(http: Http, token: string, pl: Plan,
  name: string, ms: number, maxBytes: number = DEFAULTS.maxBytes):
Promise<{ ok: true; items: unknown[]; extra: number }
  | PublicRefusal> {
  const q = `timeout=${Math.ceil(ms / 1000)}&maxItems=${pl.items}`
    + `&maxTotalChargeUsd=${(pl.micros / 1e6).toFixed(6)}`
    + "&format=json&clean=true";
  let res;
  try {
    res = await withTimeout(http, ms + 5000)({ method: "POST",
      url: `${HOST}${pl.actor.id}/run-sync-get-dataset-items?${q}`,
      headers: { authorization: `Bearer ${token}`,
        "content-type": "application/json", accept: "application/json" },
      body: JSON.stringify(pl.input), maxBytes });
  } catch {
    return refuse("provider-error", "the call went out and no answer "
      + "came: the provider may have charged for the run");
  }
  if (res.truncated || res.body.length > maxBytes) {
    return refuse("provider-error",
      `the provider's answer was longer than ${maxBytes} bytes: not read`);
  }
  if (res.status === 401 || res.status === 403) return refuse(
    "not-connected", `the provider did not accept the token in the `
    + `secret "${name}"`);
  if (res.status === 429) return refuse("rate-limited",
    words(res, token) + retry(res.headers["retry-after"]));
  if (res.status === 400) return refuse("invalid-input", words(res, token));
  if (res.status !== 200 && res.status !== 201) {
    return refuse("provider-error", words(res, token));
  }
  try {
    const j = JSON.parse(text(res.body));
    return Array.isArray(j) ? { ok: true, items: j.slice(0, pl.items),
      extra: Math.max(0, j.length - pl.items) }
      : refuse("provider-error", "the provider's answer was not a list");
  } catch {
    return refuse("provider-error", "the provider's answer was not JSON");
  }
}

/** The sentence that says when to come back, if the provider did. */
function retry(h: string | undefined): string {
  const n = Number(h);
  return Number.isFinite(n) && n > 0
    ? `; come back after ${Math.ceil(n)} seconds` : "";
}
