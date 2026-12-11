// The seam: `fetch` live, a script in tests. It is the only place a
// request leaves the package. A redirect is a refusal, the time limit
// stops the request and the bytes read are capped.
export type HttpRequest = {
  method: "POST"; url: string; headers: Record<string, string>;
  body: string; signal?: AbortSignal;
};
export type HttpResponse = { status: number; body: string };
/** May throw: the adapter turns that into a refusal. */
export type Http = (r: HttpRequest) => Promise<HttpResponse>;

const MAX_CHARS = 200_000;

export const liveHttp: Http = async (r) => {
  const res = await fetch(r.url, { method: r.method, headers: r.headers,
    redirect: "error", body: r.body,
    signal: r.signal ?? AbortSignal.timeout(30_000) });
  return { status: res.status, body: (await res.text()).slice(0, MAX_CHARS) };
};
