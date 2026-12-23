// One request to a host API with the secret in a header, and a clear
// error. The secret is never put in an address.
import { codeOfStatus, HostError } from "./adapter";
import { type Http, json, type HttpResponse } from "./http";

export type Call = {
  method: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  url: string; headers: Record<string, string>;
  body?: Uint8Array | string | FormData; maxBytes?: number;
};

/** Sends it; any status outside 2xx throws a `HostError`. */
export async function call(http: Http, c: Call): Promise<HttpResponse> {
  let r = await http({ ...c });
  // a host that says how long to wait is waited for, a few times
  for (let n = 0; n < 3 && r.status === 429; n++) {
    const s = Number(r.headers["retry-after"]);
    if (!(s >= 0 && s <= 60)) break;
    await new Promise((done) => setTimeout(done, s * 1000));
    r = await http({ ...c });
  }
  if (r.status >= 200 && r.status < 300) return r;
  throw new HostError(codeOfStatus(r.status),
    `${c.method} answered ${r.status}`);
}

/** Sends it and returns the JSON body, an object. */
export async function callJson(
  http: Http, c: Call,
): Promise<Record<string, unknown>> {
  const v = json(await call(http, c));
  if (v === null || typeof v !== "object" || Array.isArray(v)) {
    throw new HostError("bad-answer", "the answer was not an object");
  }
  return v as Record<string, unknown>;
}

export const str = (v: unknown): string =>
  typeof v === "string" ? v : "";
export const arr = (v: unknown): unknown[] => Array.isArray(v) ? v : [];
export const obj = (v: unknown): Record<string, unknown> =>
  v !== null && typeof v === "object" && !Array.isArray(v)
    ? v as Record<string, unknown> : {};

export const enc = (s: string): Uint8Array => new TextEncoder().encode(s);
export const b64 = (b: Uint8Array): string =>
  Buffer.from(b).toString("base64");
