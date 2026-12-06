// The rules the action worker acts on, as pure functions: which
// payload a class may carry, what stops an action at level 0, how a
// quota is counted, when a failed call is tried again, which holds
// can change and when an action runs out of time.
import { MARKETING_ACTION_CLASSES } from "@payroll/contract";
import { marketingRefuse } from "./common";
import type { MarketingRefusal } from "./common";
import { marketingFils } from "./spend";

/** What an action's payload may be. */
export type MarketingPayloadType =
  | "post" | "campaign" | "audience" | "boost" | "reply" | "pause"
  | "activate" | "account-limit" | "charge" | "report";

/** The platform operation each payload type is carried out by; a type
 * with none (a charge, a report) is not the worker's. */
export const MARKETING_PAYLOAD_OPERATION: Readonly<
  Partial<Record<MarketingPayloadType, string>>> = {
  post: "publish", campaign: "createCampaign", audience: "createAudience",
  boost: "boost", reply: "reply", pause: "pause", activate: "activate",
  "account-limit": "setAccountLimit",
};

const POST: MarketingPayloadType[] = ["post"];
const REPLY: MarketingPayloadType[] = ["reply"];
const PAUSE: MarketingPayloadType[] = ["pause"];
const SPEND: MarketingPayloadType[] = ["boost", "campaign"];
const SPEND_ALL: MarketingPayloadType[] = [...SPEND, "account-limit"];
const START: MarketingPayloadType[] = ["activate"];

/** Which payload types each class of action may carry. A class with no
 * row has no platform operation: the worker carries nothing for it. A
 * protective class maps only to pausing. */
// contract: missing. Held here until the contract carries the map.
export const MARKETING_CLASS_PAYLOADS: Readonly<
  Record<string, readonly MarketingPayloadType[]>> = {
  "publish-copy-or-creative": POST,
  "publish-post-in-released-calendar": POST,
  "publish-post-made-after-calendar-release": POST,
  "publish-post-outside-calendar": POST,
  "restart-social-after-stop": POST,
  "send-reply-in-listed-classes": REPLY,
  "send-reply-outside-listed-classes": REPLY,
  "run-creative-in-paid": SPEND,
  "send-boost-brief": ["boost"],
  "spend-extra-for-tests": SPEND,
  "run-ab-tests-in-test-reserve": SPEND,
  "optimise-bids-and-budgets": SPEND,
  "auto-create-ads-or-targeting": ["campaign", "audience"],
  "change-above-ppc-limits": SPEND_ALL,
  "spend-above-client-budget": SPEND_ALL,
  "spend-above-envelope-or-add-channel": SPEND_ALL,
  "move-budget-between-channels": ["account-limit"],
  "launch-or-unpause-campaign": START,
  "run-tests-in-test-programme": START,
  "restart-stopped-test": START,
  "upload-audience-or-outcomes-to-ad-platform": ["audience"],
  "pause-own-campaign": PAUSE,
  "stop-own-running-test": PAUSE,
  "stop-own-automation": PAUSE,
  "pause-own-social-schedule-and-replies": PAUSE,
};

type Map = Readonly<Record<string, readonly MarketingPayloadType[]>>;

/** Every reason a class may not carry a payload. */
export type MarketingWorkerClassCode = "payload-not-for-class";

/** Whether a class may carry a payload type, and by which operation. */
export function marketingClassMayCarry(
  classId: string, type: string, map: Map = MARKETING_CLASS_PAYLOADS,
): { ok: true; operation: string }
  | MarketingRefusal<MarketingWorkerClassCode> {
  const op = (MARKETING_PAYLOAD_OPERATION as Record<string, string>)[type];
  const row = map && typeof map === "object" && typeof classId === "string"
    && Object.hasOwn(map, classId) ? map[classId]! : [];
  return op !== undefined && (row as readonly string[]).includes(type)
    ? { ok: true, operation: op }
    : marketingRefuse("payload-not-for-class",
      "This class of action may not carry this payload.");
}

/** True when the level stops an action of this kind: at level 0 only a
 * protective action goes, a person's release or not. */
export function marketingLevelStops(level: unknown, kind: string): boolean {
  return level !== 1 && level !== 2 && kind !== "protective";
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
  "operation-not-offered", "retries-exhausted", "idempotency-conflict"];

/** True when a held action may be judged again: its reason can change. */
export function marketingHoldCanChange(code: string): boolean {
  return typeof code === "string" && !FINAL.includes(code);
}

const HOUR = 3_600_000;
/** The latest time an action may still be carried out. */
// contract: missing. The stored action has no `notAfter` yet.
export function marketingNotAfter(
  dueAt: string, kind: string, payloadType: string,
): string | null {
  const t = typeof dueAt === "string" ? Date.parse(dueAt) : Number.NaN;
  if (!Number.isFinite(t)) return null;
  const short = kind === "public" || payloadType === "reply";
  return new Date(t + (short ? 6 : 24) * HOUR).toISOString();
}

/** True when the action's amount is exactly the payload's money. */
export function marketingAmountMatches(
  actionAmount: unknown, payloadAmount: unknown,
): boolean {
  const a = marketingFils(actionAmount), b = marketingFils(payloadAmount);
  return a !== null && b !== null && a === b;
}
