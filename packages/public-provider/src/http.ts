// The HTTP seam: the platform's `fetch`, and a bound on one call.
import type { Http } from "./types";

export const fetchHttp: Http = async (r) => {
  const res = await fetch(r.url, { method: r.method, headers: r.headers,
    ...(r.body === undefined ? {} : { body: r.body }) });
  const headers: Record<string, string> = {};
  res.headers.forEach((v, k) => { headers[k.toLowerCase()] = v; });
  return { status: res.status, headers,
    body: new Uint8Array(await res.arrayBuffer()) };
};

export function withTimeout(http: Http, ms: number): Http {
  return (r) => new Promise((resolve, reject) => {
    const t = setTimeout(() => reject(new Error("timed out")), ms);
    http(r).then((v) => { clearTimeout(t); resolve(v); },
      (e) => { clearTimeout(t); reject(e); });
  });
}
