// The HTTP seam: the platform's `fetch`, and a bound on how long one
// call may take. A test scripts the service; a live run uses `fetch`.
export type HttpRequest = {
  method: "GET" | "POST"; url: string;
  headers: Record<string, string>; body?: string;
};
export type HttpResponse = {
  status: number; headers: Record<string, string>; body: Uint8Array;
};
export type Http = (r: HttpRequest) => Promise<HttpResponse>;

/** The real seam: `fetch`, headers lower-cased, bytes returned. */
export const fetchHttp: Http = async (r) => {
  const res = await fetch(r.url, { method: r.method, headers: r.headers,
    ...(r.body === undefined ? {} : { body: r.body }) });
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
