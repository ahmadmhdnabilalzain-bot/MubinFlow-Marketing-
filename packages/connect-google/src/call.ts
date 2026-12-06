// The one door to a Google service: opens the key, refuses a service
// whose pages do not say it reads the header, makes one call (never
// repeated), and turns every answer into data. The key goes out in
// the X-Goog-Api-Key header and nowhere else; an address that holds
// it is refused before anything is sent.
import { marketingOk } from "@payroll/marketing/marketing";
import { refusal, refuse, scrub } from "./answer";
import { fetchHttp, withTimeout, type Http } from "./http";
import { openKey, type KeyConfig, type Service } from "./keys";
import { HEADER_READ } from "./limits";

export type GoogleOptions = {
  keys: KeyConfig;
  http?: Http;
  /** Milliseconds one call may take; 30000 if unset. */
  timeoutMs?: number;
  /** The host's setting, for a service whose pages do not say the
   * header is read, once a live proof has shown it. */
  headerRead?: Partial<Record<Service, boolean>>;
  /** Calls one adapter may make; 20 if unset. */
  maxCalls?: number;
};

export type Reply = ReturnType<typeof refuse>
  | { ok: true; json: any };

export type Door = {
  get(service: Service, url: string, keyless?: boolean): Promise<Reply>;
  post(service: Service, url: string, body: object,
    mask: string): Promise<Reply>;
  calls(): number;
};

export function createDoor(o: GoogleOptions): Door {
  const http = withTimeout(o.http ?? fetchHttp, o.timeoutMs ?? 30000);
  const max = o.maxCalls ?? 20;
  let n = 0;
  const send = async (service: Service, method: "GET" | "POST",
    url: string, extra: Record<string, string>, body?: string,
    keyless = false): Promise<Reply> => {
    const read = o.headerRead?.[service] ?? HEADER_READ[service].read;
    if (!read && !keyless) return refuse("not-offered",
      `google ${service} is refused: ${HEADER_READ[service].said}; the `
      + "key never goes in an address");
    const k = keyless ? { ok: true as const, key: "" }
      : await openKey(o.keys, service);
    if (!k.ok) return refuse("not-connected", k.message);
    if (k.key && url.includes(k.key)) return refuse("invalid-input",
      "an address that holds the key is not sent");
    if (n >= max) return refuse("rate-limited", `google ${service}: `
      + `this adapter may make ${max} calls; no more were made`);
    n += 1;
    const headers = { ...extra, ...(k.key ? { "x-goog-api-key": k.key }
      : {}) };
    return answer(service, await attempt(method, url, headers, body),
      k.key, o.keys.slots[service]?.name ?? service);
  };
  const attempt = async (method: "GET" | "POST", url: string,
    headers: Record<string, string>, body?: string) => {
    try {
      return await http({ method, url, headers,
        ...(body === undefined ? {} : { body }) });
    } catch (e) {
      return scrub(String((e as Error)?.message ?? "no answer"), "");
    }
  };
  return {
    get: (s, u, keyless) => send(s, "GET", u, {}, undefined, keyless),
    post: (s, u, b, mask) => send(s, "POST", u, {
      "content-type": "application/json", "x-goog-fieldmask": mask },
    JSON.stringify(b)),
    calls: () => n,
  };
}

function answer(service: string, res: Awaited<ReturnType<Http>> | string,
  key: string, secret: string) {
  if (typeof res === "string") return refuse("provider-error",
    `google ${service}: the call went out and no answer came (${res})`);
  if (res.status < 200 || res.status > 299) {
    return refusal(service, res, key, secret);
  }
  try {
    return marketingOk({ json: JSON.parse(
      new TextDecoder().decode(res.body)) as any });
  } catch {
    return refuse("provider-error", `google ${service}: the answer was `
      + "not JSON");
  }
}
