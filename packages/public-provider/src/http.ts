// The HTTP seam: the platform's `fetch`, and a bound on one call.
import type { Http } from "./types";
import { gatedFetch } from "../../../tools/lib/usage.mjs";

export const fetchHttp: Http = async (r) => {
  const res = await gatedFetch(r.url, { method: r.method, headers: r.headers,
    redirect: "error",
    ...(r.body === undefined ? {} : { body: r.body }) });
  const headers: Record<string, string> = {};
  res.headers.forEach((v, k) => { headers[k.toLowerCase()] = v; });
  const cap = r.maxBytes ?? Infinity;
  const parts: Uint8Array[] = [];
  let n = 0;
  const rd = res.body?.getReader();
  while (rd) {
    const { done, value } = await rd.read();
    if (done) break;
    n += value.length;
    if (n > cap) {
      await rd.cancel();
      return { status: res.status, headers, body: new Uint8Array(),
        truncated: true };
    }
    parts.push(value);
  }
  const body = new Uint8Array(n);
  let at = 0;
  for (const p of parts) { body.set(p, at); at += p.length; }
  return { status: res.status, headers, body };
};

export function withTimeout(http: Http, ms: number): Http {
  return (r) => new Promise((resolve, reject) => {
    const t = setTimeout(() => reject(new Error("timed out")), ms);
    http(r).then((v) => { clearTimeout(t); resolve(v); },
      (e) => { clearTimeout(t); reject(e); });
  });
}
