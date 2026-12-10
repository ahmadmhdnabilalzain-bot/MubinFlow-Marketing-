// The one door to a Google service: opens the key, refuses a service
// whose pages do not say it reads the header, makes one call (never
// repeated), and turns every answer into data. The key goes out in
// the X-Goog-Api-Key header and nowhere else; an address that holds
// it is refused before anything is sent.
import { marketingOk } from "@payroll/marketing/marketing";
import { refusal, refuse } from "./answer";
import { MAX_BYTES, makeFetchHttp, withTimeout, type Http } from
  "./http";
import { openKey, type KeyConfig, type Service } from "./keys";
import { HEADER_READ } from "./limits";
import { viaRelay } from "./relay";

export type GoogleOptions = {
  keys: KeyConfig;
  http?: Http;
  /** Milliseconds one call may take; 30000 if unset. */
  timeoutMs?: number;
  /** The host's setting, for a service whose pages do not say the
   * header is read, once a live proof has shown it. */
  headerRead?: Partial<Record<Service, boolean>>;
  /** Calls one operation (one search, one list of films, one speed
   * test) may make: a whole number above zero; 20 if not. */
  maxCalls?: number;
  /** Bytes of an answer that are read; 5,000,000 if unset. */
  maxBytes?: number;
  /** The relay base (see relay.ts). Set: calls go to the relay, no key
   * is opened or sent, and the header question is the relay's. */
  relay?: string;
};

export type Reply = ReturnType<typeof refuse>
  | { ok: true; json: any };

/** The calls of one operation: the bound belongs to it. */
export type Scope = {
  get(service: Service, url: string, keyless?: boolean): Promise<Reply>;
  post(service: Service, url: string, body: object,
    mask: string): Promise<Reply>;
  calls(): number;
};
export type Door = { begin(): Scope };

/** A bound that is a whole number above zero, else the default. */
export function bound(v: unknown, dflt: number): number {
  return typeof v === "number" && Number.isInteger(v) && v > 0
    ? v : dflt;
}

export function createDoor(o: GoogleOptions): Door {
  const bytes = bound(o.maxBytes, MAX_BYTES);
  const http = withTimeout(o.http ?? makeFetchHttp(bytes),
    bound(o.timeoutMs, 30000));
  const max = bound(o.maxCalls, 20);
  return { begin: () => scope(o, http, max, bytes) };
}

function scope(o: GoogleOptions, http: Http, max: number,
  bytes: number): Scope {
  let n = 0;
  const send = async (service: Service, method: "GET" | "POST",
    url: string, extra: Record<string, string>, body?: string,
    keyless = false): Promise<Reply> => {
    const relay = o.relay;
    const read = relay !== undefined
      || (o.headerRead?.[service] ?? HEADER_READ[service].read);
    if (!read && !keyless) return refuse("not-offered",
      `google ${service} is refused: ${HEADER_READ[service].said}; the `
      + "key never goes in an address");
    const k = keyless || relay !== undefined ? { ok: true as const,
      key: "" } : await openKey(o.keys, service);
    if (!k.ok) return refuse("not-connected", k.message);
    if (k.key && url.includes(k.key)) return refuse("invalid-input",
      "an address that holds the key is not sent");
    if (n >= max) return refuse("rate-limited", `google ${service}: `
      + `one operation may make ${max} calls; no more were made`);
    n += 1;
    const headers = { ...extra, ...(k.key ? { "x-goog-api-key": k.key }
      : {}) };
    const to = relay === undefined ? url : viaRelay(relay, url);
    return answer(service, await attempt(method, to, headers, body),
      k.key, o.keys.slots[service]?.name ?? service, bytes,
      relay !== undefined);
  };
  // A transport error's words are never passed on: they can hold a
  // header value.
  const attempt = async (method: "GET" | "POST", url: string,
    headers: Record<string, string>, body?: string) => {
    try {
      return await http({ method, url, headers,
        ...(body === undefined ? {} : { body }) });
    } catch { return null; }
  };
  return {
    get: (s, u, keyless) => send(s, "GET", u, {}, undefined, keyless),
    post: (s, u, b, mask) => send(s, "POST", u, {
      "content-type": "application/json", "x-goog-fieldmask": mask },
    JSON.stringify(b)),
    calls: () => n,
  };
}

function answer(service: string, res: Awaited<ReturnType<Http>> | null,
  key: string, secret: string, bytes: number, relayed: boolean) {
  if (res === null) return refuse("provider-error",
    `google ${service}: the call went out and no answer came`);
  if (res.body.length > bytes) return refuse("provider-error",
    `google ${service}: the answer was over ${bytes} bytes and was `
    + "refused");
  if (res.status >= 300 && res.status < 400) return refuse(
    "provider-error", `google ${service}: HTTP ${res.status}, a `
    + "redirect is refused");
  if (res.status < 200 || res.status > 299) {
    return refusal(service, res, key, secret, relayed);
  }
  try {
    return marketingOk({ json: JSON.parse(
      new TextDecoder().decode(res.body)) as any });
  } catch {
    return refuse("provider-error", `google ${service}: the answer was `
      + "not JSON");
  }
}
