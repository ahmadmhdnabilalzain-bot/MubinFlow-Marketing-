// One request to the API, as a Result. Never throws.
import { ROUTE_TABLE } from "./routes.gen";
import { fail, failure, ok, retryAfter, type Result } from "./result";
import type { Language } from "./types";

export type RouteId = (typeof ROUTE_TABLE)[number]["id"];
export type Fetch = (url: string, init: RequestInit) => Promise<Response>;
export type Input = { id?: string; query?: Record<string, string | number>;
  body?: unknown };
export type Wire = { baseUrl: string; fetch: Fetch; language: Language;
  now: () => number; timeoutMs: number };

export const routeOf = (id: RouteId) =>
  ROUTE_TABLE.find((r) => r.id === id)!;

export function urlOf(base: string, id: RouteId, i: Input): string {
  const r = routeOf(id);
  const path = r.path.replace(/\{(\w+)\}/g, () =>
    encodeURIComponent(i.id ?? ""));
  const q = Object.entries(i.query ?? {}).filter(([k]) =>
    (r.query as readonly string[]).includes(k))
    .map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(v)}`);
  const qs = q.length ? `?${q.join("&")}` : "";
  return `${base.replace(/\/+$/, "")}${path}${qs}`;
}

async function read(res: Response, w: Wire): Promise<Result<unknown>> {
  let body: unknown = null;
  try { body = await res.json(); } catch { body = null; }
  if (res.ok) {
    return body === null ? fail(failure(res.status, "bad-body",
      "the answer was not JSON", "unexpected")) : ok(body);
  }
  const e = (body as { error?: { code?: unknown; message?: unknown } })
    ?.error;
  return fail(failure(res.status,
    typeof e?.code === "string" ? e.code : "refused",
    typeof e?.message === "string" ? e.message : "not available",
    undefined, retryAfter(res.headers.get("retry-after"), w.now())));
}

export async function send(w: Wire, id: RouteId, i: Input,
  token: string | null): Promise<Result<unknown>> {
  const r = routeOf(id);
  const headers: Record<string, string> = { accept: "application/json",
    "accept-language": w.language };
  if (token) headers["authorization"] = `Bearer ${token}`;
  if (r.body) headers["content-type"] = "application/json";
  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), w.timeoutMs);
  try {
    const res = await w.fetch(urlOf(w.baseUrl, id, i), { method: r.method,
      headers, signal: ctl.signal,
      ...(r.body ? { body: JSON.stringify(i.body ?? {}) } : {}) });
    return await read(res, w);
  } catch (e) {
    const timedOut = ctl.signal.aborted;
    return fail(failure(null, timedOut ? "timeout" : "network",
      timedOut ? "the request timed out"
        : e instanceof Error ? e.message : "no connection", "network"));
  } finally { clearTimeout(timer); }
}
