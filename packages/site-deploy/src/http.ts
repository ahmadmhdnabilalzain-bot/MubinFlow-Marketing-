// The HTTP seam: the only place a request leaves the package. A test
// scripts it; a live run uses `fetch`. A redirect is a refusal, the
// time limit aborts the request, and the bytes read are capped.
export type HttpRequest = {
  method: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  url: string;
  headers: Record<string, string>;
  body?: Uint8Array | string | FormData;
  signal?: AbortSignal;
  maxBytes?: number;
  /** Hand a redirect back to the caller instead of failing on it. */
  manual?: boolean;
};
/** Status, lower-case headers and the raw bytes. */
export type HttpResponse = {
  status: number; headers: Record<string, string>; body: Uint8Array;
};
/** May throw: the caller turns that into a refusal. */
export type Http = (r: HttpRequest) => Promise<HttpResponse>;

export const DEFAULT_MAX_BYTES = 2_000_000;

async function readCapped(res: Response, max: number): Promise<Uint8Array> {
  const parts: Uint8Array[] = [];
  let n = 0;
  const reader = res.body?.getReader();
  for (;;) {
    const c = await reader?.read();
    if (!c || c.done) break;
    n += c.value.length;
    if (n > max) {
      await reader?.cancel();
      throw new Error(`the answer is longer than ${max} bytes`);
    }
    parts.push(c.value);
  }
  const out = new Uint8Array(n);
  let at = 0;
  for (const p of parts) { out.set(p, at); at += p.length; }
  return out;
}

/** The real seam. */
export const fetchHttp: Http = async (r) => {
  const res = await fetch(r.url, { method: r.method, headers: r.headers,
    redirect: r.manual ? "manual" : "error",
    ...(r.signal ? { signal: r.signal } : {}),
    ...(r.body !== undefined ? { body: r.body as BodyInit } : {}) });
  const headers: Record<string, string> = {};
  res.headers.forEach((v, k) => { headers[k.toLowerCase()] = v; });
  return { status: res.status, headers,
    body: await readCapped(res, r.maxBytes ?? DEFAULT_MAX_BYTES) };
};

/** Bounds each call of `http` to `ms` milliseconds. */
export function withTimeout(http: Http, ms: number): Http {
  return (r) => new Promise((resolve, reject) => {
    const ctl = new AbortController();
    const t = setTimeout(() => {
      ctl.abort(); reject(new Error("timed out"));
    }, ms);
    http({ ...r, signal: ctl.signal }).then(
      (v) => { clearTimeout(t); resolve(v); },
      (e) => { clearTimeout(t); reject(e); });
  });
}

export const text = (r: HttpResponse): string =>
  new TextDecoder().decode(r.body);

/** The body as JSON, or undefined when it is not JSON. */
export function json(r: HttpResponse): unknown {
  try { return JSON.parse(text(r)); } catch { return undefined; }
}
