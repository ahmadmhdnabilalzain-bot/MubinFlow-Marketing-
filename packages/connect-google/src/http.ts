// The HTTP seam: the platform's `fetch`, and a bound on how long one
// call may take. A test scripts the service; a live run uses `fetch`.
// A redirect is never followed (a custom header would travel with
// it), the time limit ends the request, and the body is read under a
// cap in bytes.
export type HttpRequest = {
  method: "GET" | "POST"; url: string;
  headers: Record<string, string>; body?: string;
  signal?: AbortSignal;
};
export type HttpResponse = {
  status: number; headers: Record<string, string>; body: Uint8Array;
};
export type Http = (r: HttpRequest) => Promise<HttpResponse>;

export const MAX_BYTES = 5_000_000;

/** The real seam: `fetch`, redirects not followed, headers
 * lower-cased, the body read up to `maxBytes` (over it: refused). */
export function makeFetchHttp(maxBytes = MAX_BYTES): Http {
  return async (r) => {
    const res = await fetch(r.url, { method: r.method,
      headers: r.headers, redirect: "manual",
      ...(r.signal ? { signal: r.signal } : {}),
      ...(r.body === undefined ? {} : { body: r.body }) });
    const headers: Record<string, string> = {};
    res.headers.forEach((v, k) => { headers[k.toLowerCase()] = v; });
    return { status: res.status, headers,
      body: await readCapped(res, maxBytes) };
  };
}

export const fetchHttp: Http = makeFetchHttp();

async function readCapped(res: Response, max: number):
Promise<Uint8Array> {
  if (!res.body) return new Uint8Array();
  const chunks: Uint8Array[] = [];
  let n = 0;
  const reader = res.body.getReader();
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    n += value.length;
    if (n > max) { await reader.cancel(); throw new Error("too big"); }
    chunks.push(value);
  }
  const out = new Uint8Array(n);
  let at = 0;
  for (const c of chunks) { out.set(c, at); at += c.length; }
  return out;
}

/** Bounds each call of `http` to `ms` milliseconds; at the limit the
 * request is aborted, not left running. */
export function withTimeout(http: Http, ms: number): Http {
  return (r) => {
    const ctl = new AbortController();
    return new Promise((resolve, reject) => {
      const t = setTimeout(() => {
        ctl.abort(); reject(new Error("timed out"));
      }, ms);
      http({ ...r, signal: ctl.signal }).then(
        (v) => { clearTimeout(t); resolve(v); },
        (e) => { clearTimeout(t); reject(e); });
    });
  };
}
