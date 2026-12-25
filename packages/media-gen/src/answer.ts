// The adapters' refusals and failures, as data, with no key in them.
import type { CostBasis, Failure, HttpResponse } from "./types";

/** A render names the pool-carrying plan call that wrote its prompt
 * (LEDGER 4tz); null when it does, else the refusal. */
export const noPlan = (planId: string | undefined): Failure | null =>
  typeof planId === "string" && planId !== "" ? null : refuse("a render "
    + "carries the id of the pool-carrying plan call that produced its "
    + "prompt; none was given (LEDGER 4tz)");

/** An adapter's own refusal of a request: nothing was sent. */
export const refuse = (message: string): Failure =>
  ({ ok: false, code: "invalid-input", message });

/** The provider's refusal, in its own words. */
export const providerWords = (message: string): Failure =>
  ({ ok: false, code: "render-refused", message: message.slice(0, 400) });

/** The provider took money and no file came back. */
export const charged = (message: string, cost: number,
  costBasis: CostBasis): Failure => ({ ok: false, code: "render-refused",
  message, charged: { cost, costBasis } });

/** The call went out and no answer came: money may have been taken. */
export const unknownCharge = (message: string): Failure =>
  ({ ok: false, code: "render-refused", message, chargeUnknown: true });

/** Our own gate threw before anything left (the spend cap, the age
 * check): it stays a refusal, and is not counted as an ask. Null for any
 * other error. */
export function notSent(who: string, e: unknown): Failure | null {
  const x = e as Error | undefined;
  return /usage refused|AgeRefused/.test(`${x?.name} ${x?.message}`)
    ? providerWords(`${who}: nothing was sent (${x?.message})`) : null;
}

/** Removes a key's value from a sentence. */
export const scrub = (s: string, key: string): string =>
  key ? s.split(key).join("[key]") : s;

/** The provider's words from an error body: Google sends
 * `{error:{code,message}}`, ElevenLabs `{detail:{...}}`, a string or a
 * list. Anything else is the status alone. */
export function errorWords(res: HttpResponse, key: string): string {
  let text = "";
  try {
    const j = JSON.parse(new TextDecoder().decode(res.body)) as
      Record<string, any>;
    const e = j.error ?? j.detail ?? j;
    text = typeof e === "string" ? e : Array.isArray(e)
      ? e.map((x) => x?.msg ?? "").join("; ")
      : [e?.code, e?.message].filter(Boolean).join(": ");
  } catch { /* the body was not JSON */ }
  return scrub(`HTTP ${res.status}${text ? ` ${text}` : ""}`, key);
}

/** A key the provider did not take (401 or 403): says which secret. */
export const keyRefused = (provider: string, name: string): Failure =>
  ({ ok: false, code: "not-connected",
    message: `${provider} did not accept the key in the secret "${name}"` });
