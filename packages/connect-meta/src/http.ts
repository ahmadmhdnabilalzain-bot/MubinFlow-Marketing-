// The HTTP seam: `fetch`, and a bound on how long one call may take.
// A test scripts the seam; a live run uses `fetch`. The seam is the
// only place a request leaves the package.
export type HttpRequest = {
  method: "GET"; url: string; headers: Record<string, string>;
};
/** Status, lower-case headers and the raw bytes. */
export type HttpResponse = {
  status: number; headers: Record<string, string>; body: Uint8Array;
};
/** May throw: the connector turns that into a refusal. */
export type Http = (r: HttpRequest) => Promise<HttpResponse>;

/** The real seam. */
export const fetchHttp: Http = async (r) => {
  const res = await fetch(r.url, { method: r.method, headers: r.headers });
  const headers: Record<string, string> = {};
  res.headers.forEach((v, k) => { headers[k.toLowerCase()] = v; });
  return { status: res.status, headers,
    body: new Uint8Array(await res.arrayBuffer()) };
};

/** Bounds each call of `http` to `ms` milliseconds. */
export function withTimeout(http: Http, ms: number): Http {
  return (r) => new Promise((resolve, reject) => {
    const t = setTimeout(() => reject(new Error("timed out")), ms);
    http(r).then((v) => { clearTimeout(t); resolve(v); },
      (e) => { clearTimeout(t); reject(e); });
  });
}
