// The rules the action worker acts on, as pure functions: which
// payload a class may carry, what stops an action at level 0, how a
// quota is counted, when a failed call is tried again, which holds
// can change and when an action runs out of time.
import {
  MARKETING_ACTION_CLASSES, MARKETING_CLASS_PAYLOADS,
} from "@payroll/contract";
import { marketingRefuse } from "./common";
import type { MarketingRefusal } from "./common";
import { marketingFils } from "./spend";

/** Every reason a class may not carry a payload. */
export type MarketingWorkerClassCode = "payload-not-for-class";

type Row = readonly { payload: string; operation: string | null }[];
type Map = Readonly<Record<string, Row>>;

/** Whether a class may carry a payload type, and by which operation,
 * from the contract's map of classes to payloads (or one passed in). A
 * class or a payload with no platform operation carries nothing. */
export function marketingClassMayCarry(
  classId: string, type: string, map: Map = MARKETING_CLASS_PAYLOADS,
): { ok: true; operation: string }
  | MarketingRefusal<MarketingWorkerClassCode> {
  const row = map && typeof map === "object" && typeof classId === "string"
    && Object.hasOwn(map, classId) && Array.isArray(map[classId])
    ? map[classId]! : [];
  const hit = row.find((r) => r?.payload === type);
  return typeof hit?.operation === "string"
    ? { ok: true, operation: hit.operation }
    : marketingRefuse("payload-not-for-class",
      "This class of action may not carry this payload.");
}

/** True when the level stops an action of this kind: at level 0 only a
 * protective action goes, a person's release or not. */
export function marketingLevelStops(level: unknown, kind: string): boolean {
  return level !== 1 && level !== 2 && kind !== "protective";
}

/** The state an action takes once it is allowed. A class shown to the
 * client has no platform to carry it, so its release is its act. */
export function marketingAllowedState(classId: string): "done" | "stored" {
  return MARKETING_ACTION_CLASSES.find((c) => c.id === classId)?.kind
    === "shown-to-client" ? "done" : "stored";
}

/** True when a class is protective, by the policy data. */
export function marketingClassIsProtective(classId: string): boolean {
  return MARKETING_ACTION_CLASSES.find((c) => c.id === classId)?.kind
    === "protective";
}

/** How a platform counts a quota. */
export type MarketingQuotaPer = "minute" | "hour" | "day" | "month";
const GULF_MS = 4 * 3_600_000;
const SPAN = { minute: 60_000, hour: 3_600_000 } as const;

/** When the quota window holding `now` began: a minute or an hour of
 * the clock, or a day or month of Gulf time. Null for a bad instant. */
export function marketingQuotaWindowStart(
  per: MarketingQuotaPer, now: string,
): string | null {
  const t = typeof now === "string" ? Date.parse(now) : Number.NaN;
  if (!Number.isFinite(t)) return null;
  if (per === "minute" || per === "hour") {
    return new Date(t - t % SPAN[per]).toISOString();
  }
  if (per !== "day" && per !== "month") return null;
  const g = new Date(t + GULF_MS);
  const start = Date.UTC(g.getUTCFullYear(), g.getUTCMonth(),
    per === "day" ? g.getUTCDate() : 1);
  return new Date(start - GULF_MS).toISOString();
}

/** How many of the instants fall in the window holding `now`. */
export function marketingQuotaCount(
  per: MarketingQuotaPer, now: string, instants: readonly string[],
): number {
  const from = marketingQuotaWindowStart(per, now);
  if (from === null || !Array.isArray(instants)) {
    return Number.POSITIVE_INFINITY;
  }
  const [a, b] = [Date.parse(from), Date.parse(now)];
  return instants.filter((i) => Date.parse(i) >= a
    && Date.parse(i) <= b).length;
}

const MINUTE_CAP = 24 * 60;
/** Minutes to wait before the next try after `made` tries, or null
 * when the schedule is used up. A bad entry ends the schedule. */
export function marketingRetryWait(
  made: number, schedule: readonly number[],
): number | null {
  const w = Number.isInteger(made) && made >= 1 && Array.isArray(schedule)
    ? schedule[made - 1] : undefined;
  return typeof w === "number" && Number.isFinite(w) && w > 0
    ? Math.min(w, MINUTE_CAP) : null;
}

/** Minutes to wait after a rate limit: the platform's seconds when they
 * are a finite positive number, at most a day, else the default. */
export function marketingRateLimitWait(
  seconds: unknown, fallback = 15,
): number {
  return typeof seconds === "number" && Number.isFinite(seconds)
    && seconds > 0 ? Math.min(seconds / 60, MINUTE_CAP) : fallback;
}

/** Reasons that no later fact can change. */
const FINAL = ["never-automatic", "not-owner", "unknown-class",
  "not-in-product", "policy-fault", "invalid-request",
  "payload-unreadable", "payload-changed", "payload-mismatch",
  "payload-not-carried", "payload-not-for-class", "amount-mismatch",
  "order-ended",
  "operation-not-offered", "retries-exhausted", "idempotency-conflict",
  "platform-answer-wrong"];

/** True when a held action may be judged again: its reason can change. */
export function marketingHoldCanChange(code: string): boolean {
  return typeof code === "string" && !FINAL.includes(code);
}

/** True when the action's amount is exactly the payload's money. */
export function marketingAmountMatches(
  actionAmount: unknown, payloadAmount: unknown,
): boolean {
  const a = marketingFils(actionAmount), b = marketingFils(payloadAmount);
  return a !== null && b !== null && a === b;
}

const isObject = (v: unknown): v is Record<string, unknown> =>
  typeof v === "object" && v !== null && !Array.isArray(v);

function same(a: unknown, b: unknown): boolean {
  return JSON.stringify(sorted(a)) === JSON.stringify(sorted(b));
}

function sorted(v: unknown): unknown {
  if (Array.isArray(v)) return v.map(sorted);
  if (!isObject(v)) return v;
  return Object.fromEntries(Object.keys(v).sort()
    .map((k) => [k, sorted(v[k])]));
}

/** True when two campaign specifications differ only in the named
 * fields of their common part: nothing outside `common` differs, and
 * every other field of `common` is equal. */
export function marketingChangedOnly(
  before: unknown, after: unknown, named: readonly string[],
): boolean {
  if (!isObject(before) || !isObject(after) || !Array.isArray(named)) {
    return false;
  }
  const { common: bc, ...bRest } = before;
  const { common: ac, ...aRest } = after;
  if (!isObject(bc) || !isObject(ac) || !same(bRest, aRest)) return false;
  const keys = new Set([...Object.keys(bc), ...Object.keys(ac)]);
  return [...keys].every((k) => named.includes(k) || same(bc[k], ac[k]));
}
