// The HTTP seam: `fetch`, and a bound on how long one call may take.
// A test scripts the seam; a live run uses `fetch`. The seam is the
// only place a request leaves the package. A redirect is a refusal,
// the time limit stops the request, and the bytes read are capped.
export type HttpRequest = {
  method: "GET" | "POST" | "PUT"; url: string;
  headers: Record<string, string>;
  /** The bytes sent, for a POST. */
  body?: Uint8Array;
  /** Stops the request when the time limit comes. */
  signal?: AbortSignal;
  /** The most bytes of answer to read; 2 MB if unset. */
  maxBytes?: number;
};
/** Status, lower-case headers and the raw bytes. */
export type HttpResponse = {
  status: number; headers: Record<string, string>; body: Uint8Array;
};
/** May throw: the connector turns that into a refusal. */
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
    if (n > max) { await reader?.cancel(); throw new Error(
      `the answer is longer than ${max} bytes`); }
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
    redirect: "error", ...(r.signal ? { signal: r.signal } : {}),
    ...(r.body ? { body: r.body as BodyInit } : {}) });
  const headers: Record<string, string> = {};
  res.headers.forEach((v, k) => { headers[k.toLowerCase()] = v; });
  return { status: res.status, headers,
    body: await readCapped(res, r.maxBytes ?? DEFAULT_MAX_BYTES) };
};

/** Bounds each call of `http` to `ms` milliseconds; the request is
 * aborted, not only abandoned. */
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

/** TikTok ids (scope, advertiser, campaign, ad) can pass 2^53, such
 * as 7043626160646946818, and `JSON.parse` would round them. Quotes
 * any whole number of 16 digits or more, before the text is parsed,
 * so each id stays a string. */
export const quoteBigIds = (t: string): string =>
  t.replace(/(?<=[[,:]\s*)(\d{16,})(?=\s*[,\]}])/g, '"$1"');

/** Parses TikTok JSON with its long ids kept as strings. */
export const parseTikTok = (t: string): any =>
  JSON.parse(quoteBigIds(t));
