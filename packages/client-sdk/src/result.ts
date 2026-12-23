// Every call gives a Result: a value, or a typed failure. Nothing
// here throws, and no failure is a bare string.
export type FailureBase = { status: number | null; code: string;
  message: string };
export type Failure =
  | (FailureBase & { kind: "unauthenticated" | "forbidden"
    | "not-found" | "conflict" | "bad-request" | "unavailable"
    | "too-large" | "wrong-method" | "server" | "network"
    | "unexpected" })
  | (FailureBase & { kind: "rate-limited";
    retryAfterSeconds: number | null });
export type FailureKind = Failure["kind"];
export type Result<T> = { ok: true; value: T }
  | { ok: false; error: Failure };

export const ok = <T>(value: T): Result<T> => ({ ok: true, value });
export const fail = (error: Failure): Result<never> =>
  ({ ok: false, error });

export function kindOf(status: number): FailureKind {
  if (status === 400) return "bad-request";
  if (status === 401) return "unauthenticated";
  if (status === 403) return "forbidden";
  if (status === 404) return "not-found";
  if (status === 405) return "wrong-method";
  if (status === 409) return "conflict";
  if (status === 413) return "too-large";
  if (status === 429) return "rate-limited";
  if (status === 503) return "unavailable";
  return status >= 500 ? "server" : "unexpected";
}

/** Seconds from a Retry-After header: a number, or an HTTP date. */
export function retryAfter(v: string | null, now: number):
number | null {
  if (v === null || v.trim() === "") return null;
  if (/^\d+$/.test(v.trim())) return Number(v.trim());
  const at = Date.parse(v);
  return Number.isNaN(at) ? null
    : Math.max(0, Math.ceil((at - now) / 1000));
}

export function failure(status: number | null, code: string,
  message: string, kind?: FailureKind, after: number | null = null):
Failure {
  const k = kind ?? (status === null ? "network" : kindOf(status));
  const base = { status, code, message };
  return k === "rate-limited"
    ? { ...base, kind: k, retryAfterSeconds: after }
    : { ...base, kind: k };
}
