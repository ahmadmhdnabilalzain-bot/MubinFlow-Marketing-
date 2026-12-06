// One action's last steps: today's level, link and setting are read
// again, its payload is read again, its time is checked, the claim is
// made, and its time is checked once more, immediately before the call.
import {
  MARKETING_ACTION_CLASSES, type MarketingAction,
} from "@payroll/contract";
import { marketingLevelStops } from "@payroll/engine/marketing";
import type { MarketingWorkerCapability } from "../ports";
import { marketingWorkerCarry } from "./worker-carry";
import { marketingWorkerClaim } from "./worker-claim";
import {
  marketingWorkerFinish, type MarketingWorkerCtx,
  type MarketingWorkerResult,
} from "./worker-finish";
import { marketingWorkerFacts, type MarketingWorkerFacts }
  from "./worker-facts";
import {
  marketingWorkerAlready, marketingWorkerPayload, marketingWorkerTarget,
  type MarketingWorkerPayload,
} from "./worker-payload";
import { marketingWorkerBoostTotal } from "./worker-spend";
import type { MarketingWorkerReserve } from "./worker-store";

type Lease = { action: MarketingAction; version: number };
const BACK = ["daily-limit", "shared-quota", "target-busy"];
const REFUSED = ["unknown-class", "not-in-product", "not-owner",
  "never-automatic", "policy-fault", "replies-not-agents",
  "payload-not-carried", "payload-mismatch", "payload-changed",
  "payload-not-for-class", "amount-mismatch"];

/** How a refusal ends a turn: later, held for a person, or for good. */
export function ending(code: string): "put-back" | "held" | "refused" {
  return BACK.includes(code) ? "put-back"
    : REFUSED.includes(code) ? "refused" : "held";
}

/** The kind of an action's class, by the policy data. */
export const kindOf = (a: MarketingAction) => MARKETING_ACTION_CLASSES
  .find((c) => c.id === a.classId)?.kind ?? "";
/** Whether an action spends. */
export const isPaid = (a: MarketingAction) => a.amount !== undefined
  || kindOf(a) === "paid";

/** What the run holds while it works. */
export type MarketingWorkerRun = {
  c: MarketingWorkerCtx; cap: MarketingWorkerCapability;
  f: MarketingWorkerFacts; appDone: Record<string, string[]>;
  /** Every action of this run, and those it has already carried out. */
  all: MarketingAction[]; carried: Set<string>;
};

/** Ends a turn with a refusal code, telling whom it concerns. */
export const stop = (r: MarketingWorkerRun, l: Lease, code: string,
  persons?: unknown) => marketingWorkerFinish(r.c, l, {
  outcome: ending(code), code, tell: !BACK.includes(code),
  ...(persons ? { persons: persons as never } : {}) });

const lost = (a: MarketingAction) => ({ client: a.client, action: a.id,
  outcome: "lost" as const });

/** True when the action's latest time has passed. An action is still
 * carried out AT its `notAfter`, and not after it. */
async function late(r: MarketingWorkerRun, a: MarketingAction) {
  if (a.notAfter === undefined) return false;
  const t = await r.c.deps.clock.now().catch(() => undefined);
  const now = t?.ok ? t.instant : r.c.now;
  return Date.parse(now) > Date.parse(a.notAfter);
}

const expire = (r: MarketingWorkerRun, l: Lease,
  giving?: MarketingWorkerReserve) => marketingWorkerFinish(r.c, l, {
  outcome: "expired", code: "expired", tell: true,
  ...(giving ? { giving } : {}) });

// engine: missing. The replies rule is the engine's, by what an action
// does; until it applies to a reply or moderate under any class, the
// worker refuses both while the client has not chosen the agents.
const talks = (p: MarketingWorkerPayload) => p.op === "reply"
  || p.op === "moderate";

/** The payload as it is now: still the one released, not yet done. */
async function reread(r: MarketingWorkerRun, l: Lease,
  f: MarketingWorkerFacts) {
  const a = l.action;
  const p = await marketingWorkerPayload(r.c.deps.store, a);
  if (!p.ok) return { end: await stop(r, l, p.code) };
  if (talks(p.payload) && f.replies !== "agents") {
    return { end: await stop(r, l, "replies-not-agents") };
  }
  if (marketingWorkerAlready(p.payload)) {
    return { end: await marketingWorkerFinish(r.c, l, { outcome: "done",
      code: "already-done", attempts: Math.max(1, a.attempts) }) };
  }
  return { payload: p.payload };
}

const enforcedFor = (f: MarketingWorkerFacts, a: MarketingAction) =>
  f.capabilities.some((c) => c.platform === a.platform
    && c.operation === "createCampaign" && c.totalEnforced === true);

/** Why today's level or link stops an action, if either does. */
function shut(f: MarketingWorkerFacts, a: MarketingAction) {
  const link = f.connections.find((x) => x.platform === a.platform);
  return marketingLevelStops(f.level, kindOf(a)) ? "level-zero"
    : a.platform && link?.state !== "linked" ? "connection-not-linked"
      : undefined;
}

/** Judges the one action again on today's facts, claims it, and
 * carries it out. */
export async function carryOne(r: MarketingWorkerRun, l: Lease,
  _payload: MarketingWorkerPayload): Promise<MarketingWorkerResult> {
  const pending = r.all.filter((a) => !r.carried.has(a.id));
  const a = l.action;
  const fresh = await marketingWorkerFacts(r.c.deps, a.client,
    r.f.today, r.c.now, [a]);
  if (!fresh.ok) {
    await r.c.deps.store.returnLease(a.client, a.id, l.version);
    return { client: a.client, action: a.id, outcome: "put-back" as const,
      code: fresh.code };
  }
  const f = fresh.facts;
  const closed = shut(f, a);
  if (closed) return stop(r, l, closed);
  if (await late(r, a)) return expire(r, l);
  const again = await reread(r, l, f);
  if (again.end) return again.end;
  const p = again.payload;
  const claim = await marketingWorkerClaim(r.c.deps, f, r.c.now, l,
    pending, marketingWorkerTarget(p));
  if (!claim.ok) {
    return claim.lost ? lost(a) : stop(r, l, claim.code, claim.persons);
  }
  if (await late(r, a)) return expire(r, claim.lease, claim.reserve);
  return marketingWorkerCarry(r.c, r.cap, claim.lease, p, {
    total: marketingWorkerBoostTotal(f.actions, a, p),
    reserve: claim.reserve, enforced: enforcedFor(f, a),
    again: claim.again });
}
