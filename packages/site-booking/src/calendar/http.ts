// One request to a calendar service. A service that is slow or silent
// is the same as one that refuses: the caller is told it did not answer.
export interface CalRequest {
  method: "GET" | "POST" | "DELETE";
  url: string;
  headers?: Record<string, string>;
  body?: string;
}
export interface CalReply { status: number; body: string }
export type CalHttp = (r: CalRequest) => Promise<CalReply>;

export const CALENDAR_TIMEOUT_MS = 5000;

export const calendarFetch: CalHttp = async (r) => {
  const res = await fetch(r.url, { method: r.method,
    headers: r.headers ?? {}, redirect: "error",
    signal: AbortSignal.timeout(CALENDAR_TIMEOUT_MS),
    ...(r.body === undefined ? {} : { body: r.body }) });
  return { status: res.status, body: await res.text() };
};

/** The reply's JSON, or a plain error that names the status only. */
export function jsonOf(r: CalReply): Record<string, unknown> {
  if (r.status < 200 || r.status >= 300) {
    throw new Error(`the calendar answered ${r.status}`);
  }
  return JSON.parse(r.body) as Record<string, unknown>;
}
