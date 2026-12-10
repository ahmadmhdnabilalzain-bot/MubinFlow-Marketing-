// Refusals as data, with no key in them. What a service answers is
// data: its words are passed on, cut short, never followed.
import {
  marketingRefuse, type MarketingPublicCode,
} from "@payroll/marketing/marketing";
import type { HttpResponse } from "./http";

export const refuse = (code: MarketingPublicCode, message: string) =>
  marketingRefuse(code, message);

/** Removes a key's value from a sentence. */
export const scrub = (s: string, key: string): string =>
  key ? s.split(key).join("[key]") : s;

type Body = { error?: { code?: number; message?: string;
  status?: string; errors?: { reason?: string }[];
  details?: { reason?: string }[] } };

function readBody(res: HttpResponse): Body {
  try {
    return JSON.parse(new TextDecoder().decode(res.body)) as Body;
  } catch { return {}; }
}

/** The service's own words for an answer that was not a success. */
export function words(res: HttpResponse, key: string): string {
  const e = readBody(res).error;
  const text = [e?.status, e?.message].filter(Boolean).join(": ");
  return scrub(`HTTP ${res.status}${text ? ` ${text}` : ""}`,
    key).slice(0, 400);
}

// Reasons that mean the key itself was not accepted.
const KEY_REASON = new RegExp("keyinvalid|key_invalid|api_key|"
  + "keyexpired|accessnot|service_disabled|ipreferer|referer|"
  + "ip_blocked|consumer_invalid|autherror|^expired$", "i");
// A 403 that names a missing thing, not a refused key.
const GONE_REASON = /notfound/i;

function reasonOf(e: Body["error"]): string {
  return e?.errors?.[0]?.reason ?? e?.details?.[0]?.reason ?? "";
}

/** The port's code for a status, and when to come back. A 401 is a
 * refused key. A 403 is a refused key where its reason or words say
 * so, or it names no reason; a named reason such as `forbidden` or
 * `commentsDisabled` is the service's answer about the data and is
 * passed on. */
export function refusal(service: string, res: HttpResponse, key: string,
  secret: string, relayed = false) {
  const body = readBody(res).error;
  const reason = reasonOf(body);
  const quota = res.status === 429 || /quota|ratelimit/i.test(reason)
    || body?.status === "RESOURCE_EXHAUSTED";
  const text = `google ${service}: ${words(res, key)}`;
  if (quota) {
    const wait = res.headers["retry-after"];
    return refuse("rate-limited", wait
      ? `${text}; come back after ${wait.slice(0, 40)}` : text);
  }
  const auth = res.status === 401 || res.status === 403;
  if (auth && relayed && !reason) {
    return refuse("not-connected", `google ${service}: the relay or the `
      + `network proxy refused the call (HTTP ${res.status}): `
      + words(res, key));
  }
  const keyed = res.status === 401 || KEY_REASON.test(reason)
    || /api key/i.test(body?.message ?? "")
    || !reason;
  if (auth && keyed && !relayed) {
    return refuse("not-connected", `google ${service} did not accept `
      + `the key in the secret "${secret}": ${words(res, key)}`);
  }
  if (auth && keyed) return refuse("not-connected", text);
  return refuse(res.status === 404 || GONE_REASON.test(reason)
    ? "not-found" : res.status === 400 ? "invalid-input"
      : "provider-error", text);
}
