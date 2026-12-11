import type { HttpRequest, HttpResponse, Transport } from "./types";

const AGENT = "Mozilla/5.0 (X11; Linux x86_64) research-reader";

/** Live transport: off unless `enabled` is true. No cookies are sent
 * and redirects are not followed, so a login redirect stays visible. */
export function liveTransport(enabled: boolean): Transport {
  return { async request(r: HttpRequest): Promise<HttpResponse> {
    if (!enabled) throw new Error("live Instagram reads are off");
    const init: RequestInit = { method: r.method, redirect: "manual",
      headers: { "user-agent": AGENT, ...(r.headers ?? {}) } };
    if (r.body !== undefined) init.body = r.body;
    const res = await fetch(r.url, init);
    const headers: Record<string, string> = {};
    res.headers.forEach((v, k) => { headers[k] = v; });
    return { status: res.status, headers, text: await res.text() };
  } };
}

export type Recorded = HttpResponse | ((r: HttpRequest) => HttpResponse);

/** Answers from a script, in order; records what was asked. */
export function recordedTransport(script: Recorded[]):
Transport & { calls: HttpRequest[] } {
  const calls: HttpRequest[] = [];
  let i = 0;
  return { calls, async request(r) {
    calls.push(r);
    const next = script[i++];
    if (!next) throw new Error(`no recorded answer for call ${i}`);
    return typeof next === "function" ? next(r) : next;
  } };
}
