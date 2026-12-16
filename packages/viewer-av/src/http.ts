// The HTTP seam: the one door to the network. Tests script it; the
// real one wraps `fetch`. Bodies are bytes or text; never logged.
import { gatedFetch } from "../../../tools/lib/usage.mjs";

export type HttpRequest = { method: "GET" | "POST" | "DELETE";
  url: string; headers: Record<string, string>;
  body?: string | Uint8Array; signal?: AbortSignal };
export type HttpReply = { status: number;
  headers: Record<string, string>; text: string };
export type Http = (r: HttpRequest) => Promise<HttpReply>;

/** The real seam, over `fetch` through the usage gateway. */
export const fetchHttp: Http = async (r) => {
  const init: RequestInit = { method: r.method, headers: r.headers };
  if (r.body !== undefined) init.body = r.body as BodyInit;
  if (r.signal) init.signal = r.signal;
  const res = await gatedFetch(r.url, init);
  const headers: Record<string, string> = {};
  res.headers.forEach((v, k) => { headers[k.toLowerCase()] = v; });
  return { status: res.status, headers, text: await res.text() };
};
