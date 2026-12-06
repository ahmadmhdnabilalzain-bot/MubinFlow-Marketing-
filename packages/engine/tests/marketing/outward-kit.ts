import {
  MARKETING_ACTION_CLASSES,
  MARKETING_STANDING_RELEASES,
} from "@payroll/contract";
import type {
  MarketingAction,
  MarketingActionClassId,
  MarketingAgentId,
  MarketingRelease,
  MarketingStandingRelease,
  MarketingStandingReleaseId,
  MarketingStandingUsage,
} from "@payroll/contract";
import type { MarketingActionRequest } from "../../src/marketing/release";

export const TODAY = "2026-12-20";
export const CLIENT = "test-client";
export const HASH = "a".repeat(64);
export const HASH2 = "b".repeat(64);

export type Class = {
  id: MarketingActionClassId; what: string; owner: string; kind: string;
  level0: string; level1: string; level2: string;
  standing: MarketingStandingReleaseId | null; person: string | null;
  inProduct: boolean;
};
export const classes: readonly Class[] = MARKETING_ACTION_CLASSES;
/** The first in-product class with the given properties. */
export function classBy(pred: (c: Class) => boolean): Class {
  const c = classes.find((x) => x.inProduct && pred(x));
  if (!c) throw new Error("no class has these properties");
  return c;
}

/** A well-formed id, numbered. */
export const uid = (n: number) =>
  `00000000-0000-4000-8000-${String(n).padStart(12, "0")}`;

export const kindOwner = (c: Class) => MARKETING_STANDING_RELEASES
  .find((k) => k.id === c.standing)?.owner;
export const agentOf = (c: Class) =>
  (c.owner === "all" ? "copywriter" : c.owner) as MarketingAgentId;

/** A fitting record for a class, with changes. */
export function record(c: Class, over: object = {}):
  MarketingStandingRelease {
  return { id: "rec-1", kind: c.standing, client: CLIENT,
    owner: kindOwner(c), states: {}, level: 2, start: "2026-12-01",
    end: "2027-06-01", status: "active", releasedOn: "2026-11-30",
    releasedBy: { name: "Layla", role: "Owner" },
    limits: { perActionCap: "100.00", budgetCap: "1000.00" },
    ...over } as MarketingStandingRelease;
}

/** What was spent and done under a record, with changes. */
export function usage(r: { id: string }, over: object = {}):
  MarketingStandingUsage {
  return { record: r.id, client: CLIENT, period: TODAY.slice(0, 7),
    amountSpent: "0.00", actionsPerDay: [], ...over };
}

/** A request that fits, with changes; a fitting record if standing. */
export function request(c: Class, over: Partial<MarketingActionRequest> = {},
): MarketingActionRequest {
  const rec = over.record ?? (c.standing === null ? undefined : record(c));
  return { action: c.id, agent: agentOf(c), client: CLIENT, level: 2,
    today: TODAY, flags: [], amount: "50.00", replies: "agents",
    totalEnforced: true, platform: "instagram", item: "slot-1",
    ...(rec ? { record: rec, usage: usage(rec) } : {}), ...over };
}

/** The code of a decision, or "ok". */
export const codeOf = (d: { ok: boolean; code?: string }) =>
  d.ok ? "ok" : d.code;

/** A stored action of a class, with changes. */
export function action(c: Class, over: object = {}): MarketingAction {
  return { id: uid(1), client: CLIENT, classId: c.id, agent: agentOf(c),
    payload: { type: "post", ref: uid(2), hash: HASH },
    dueAt: "2026-12-20T08:00:00Z", idempotencyKey: "idem-0000001",
    allowedBy: { by: "person", release: uid(3) }, state: "stored",
    attempts: 0, ...over } as MarketingAction;
}

/** A person's release of the exact action, with changes. */
export function release(over: object = {}): MarketingRelease {
  return { id: uid(3), client: CLIENT,
    by: { userId: "u-1", name: "Faisal", role: "client-owner" },
    personKind: "client", screen: "queue",
    actions: [{ action: uid(1), payloadHash: HASH }],
    at: "2026-12-20T09:00:00Z", ...over } as MarketingRelease;
}

/** An operator's release of the exact action. */
export const operatorRelease = (over: object = {}) => release({
  by: { userId: "u-2", name: "Omar", role: "operator" },
  personKind: "operator", ...over });
