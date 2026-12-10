// Turns a response or a thrown error into one typed fault. Rules from
// the Higgsfield cookbook part 4 (read 2026-12-10): 402, or 403 that
// names a balance, is no credit; 409 is a job still running; 423 or
// 503 is a paused model; 429 waits for Retry-After; an HTML challenge
// is not an auth failure; a network error after submit is unknown.
import type { CallClass, Fault, FaultInput } from "./fault-types";

const CHALLENGE_WAIT_MS = 30_000;

function make(f: Omit<Fault, "outcomeUnknown"> & {
  outcomeUnknown?: boolean;
}): Fault {
  return { outcomeUnknown: false, ...f };
}

/** Retry-After as milliseconds: seconds, or an HTTP date. */
export function retryAfterMs(
  v: string | undefined, now: number,
): number | undefined {
  if (v === undefined || v.trim() === "") return undefined;
  const s = Number(v);
  if (Number.isFinite(s) && s >= 0) return Math.round(s * 1000);
  const t = Date.parse(v);
  return Number.isNaN(t) ? undefined : Math.max(0, t - now);
}

function bodyText(b: string | undefined): string {
  return (b ?? "").slice(0, 2000);
}

function fromStatus(
  status: number, headers: Record<string, string>, body: string,
  cls: CallClass, now: number,
): Fault {
  const low = body.toLowerCase();
  const m = `HTTP ${status}`;
  if (/^\s*<(!doctype|html)/i.test(body) && status !== 200) {
    return make({ kind: "rate", action: "wait", status, waitMs:
      CHALLENGE_WAIT_MS, message: `${m}: a bot challenge page, not `
      + "an auth failure; wait and retry once" });
  }
  if (status === 402 || (status === 403 && low.includes("balance"))) {
    return make({ kind: "quota", action: "stop_batch", status,
      message: `${m}: out of credit; tell the owner and stop` });
  }
  if (status === 401 || status === 403) {
    return make({ kind: "refused", action: "ask_owner", status,
      message: `${m}: the key or the account was refused` });
  }
  if (status === 409) {
    return make({ kind: "rate", action: "check_job", status,
      message: `${m}: the request still runs; wait, never resubmit` });
  }
  if (status === 423 || (status === 503 && low.includes("paus"))) {
    return make({ kind: "server", action: "switch_model", status,
      message: `${m}: the model is paused; switch it for this shot` });
  }
  if (status === 429) {
    return make({ kind: "rate", action: "wait", status, waitMs:
      retryAfterMs(headers["retry-after"], now),
      message: `${m}: too many calls; wait for Retry-After` });
  }
  if (status === 408 || status === 504) return timeout(status, cls);
  if (status >= 500) {
    return make({ kind: "server", action: cls === "read"
      ? "retry_read" : "check_job", status, outcomeUnknown: cls === "paid",
      message: `${m}: the provider failed` });
  }
  return fromClient(status, low);
}

function fromClient(status: number, low: string): Fault {
  const m = `HTTP ${status}`;
  if (/nsfw|moderat|content policy|safety/.test(low)) {
    return make({ kind: "content", action: "change_prompt", status,
      message: `${m}: the content was refused; change the prompt` });
  }
  return make({ kind: "bad_input", action: "fix_input", status,
    message: `${m}: the request was invalid; read the model's fields` });
}

function timeout(status: number | undefined, cls: CallClass): Fault {
  return make({ kind: "timeout", status, outcomeUnknown: cls === "paid",
    action: cls === "paid" ? "check_job" : "retry_read",
    message: `${status ? `HTTP ${status}` : "no answer"}: timed out`
      + (cls === "paid" ? "; the outcome is unknown, check the job "
        + "before any resubmit" : "") });
}

/** Classifies one failure. `cls` says whether the call could spend. */
export function classify(
  input: FaultInput, cls: CallClass, now: number = Date.now(),
): Fault {
  if ("error" in input) return timeout(undefined, cls);
  const headers: Record<string, string> = {};
  for (const [k, v] of Object.entries(input.headers ?? {})) {
    headers[k.toLowerCase()] = v;
  }
  return fromStatus(input.status, headers, bodyText(input.body), cls,
    now);
}
