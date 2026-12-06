// Puts the facts in the shapes the engine's due and batch functions
// take. No rule is decided here: the engine answers.
import {
  MARKETING_ACTION_CLASSES, type MarketingAction,
  type MarketingCapability,
} from "@payroll/contract";
import type {
  MarketingBatchInput, MarketingDueInput,
} from "@payroll/engine/marketing";
import {
  marketingWorkerDoneOn, marketingWorkerLastServed, marketingWorkerSpend,
} from "./worker-spend";
import type { MarketingWorkerFacts } from "./worker-facts";
import { marketingWorkerFlags as flagsOf } from "./worker-facts";

const PER_DAY = { minute: 1440, hour: 24, day: 1, month: 1 } as const;

/** A quota as the most one client may use in a day. */
// engine: missing. How a per-minute, hour or month quota becomes a
// daily limit is a rule; the engine has none, so this is the plain
// reading: minutes and hours scale up, a month's whole stays a day's.
function perDay(c: MarketingCapability): number | undefined {
  return c.quota ? c.quota.amount * PER_DAY[c.quota.per] : undefined;
}

function least(rows: number[]): number | undefined {
  return rows.length === 0 ? undefined : Math.min(...rows);
}

function limitFor(f: MarketingWorkerFacts, platform: string,
  by: "account" | "application"): number | undefined {
  return least(f.capabilities.filter((c) => c.platform === platform
    && c.quota?.heldBy === by).map((c) => perDay(c)!));
}

/** The platforms the actions act on. */
function platformsOf(actions: readonly MarketingAction[]) {
  return [...new Set(actions.flatMap((a) => a.platform ? [a.platform] : []))];
}

/** The input of the engine's due function for one client's leased set. */
export function marketingWorkerDueInput(
  f: MarketingWorkerFacts, now: string, leased: readonly MarketingAction[],
  appDone: Readonly<Record<string, number>>,
): MarketingDueInput {
  const ps = platformsOf(leased);
  const spend = marketingWorkerSpend(f);
  const last = marketingWorkerLastServed(f.actions);
  return { now, today: f.today,
    actions: leased.map((a) => ({ ...a, state: "stored" as const })),
    records: f.records.map((r) => ({ id: r.id, client: r.client,
      ...r.limits })),
    connections: f.connections.map((c) => ({ client: f.client,
      platform: c.platform, state: c.state })),
    daily: ps.flatMap((p) => {
      const limit = limitFor(f, p, "account");
      return limit === undefined ? [] : [{ client: f.client, platform: p,
        limit, doneToday: marketingWorkerDoneOn(f.actions, p, f.today) }];
    }),
    shared: ps.flatMap((p) => {
      const limit = limitFor(f, p, "application");
      return limit === undefined ? [] : [{ platform: p,
        remaining: Math.max(0, limit - (appDone[p] ?? 0)) }];
    }),
    lastServed: last ? [{ client: f.client, at: last }] : [],
    usage: f.usage, ...(spend ? { spend } : {}) } as MarketingDueInput;
}

const OPS: Record<string, string> = { post: "publish", campaign:
  "createCampaign", audience: "createAudience", boost: "boost",
pause: "pause", activate: "activate", "account-limit": "setAccountLimit",
reply: "reply" };

function offered(f: MarketingWorkerFacts, a: MarketingAction) {
  const op = OPS[a.payload.type];
  return f.capabilities.filter((c) => c.platform === a.platform
    && c.operation === op && c.offered);
}

/** The input of the engine's batch function: the actions to judge in
 * the order due gave (`listed` is everything due was given), with the
 * day's facts and the flags and releases. */
export function marketingWorkerBatchInput(
  f: MarketingWorkerFacts, chosen: readonly MarketingAction[],
  listed: readonly MarketingAction[],
): MarketingBatchInput {
  // Due judged every listed action; the batch counts only its own, so
  // the others are left out of what is already committed.
  const ids = listed.map((a) => a.id), whole = marketingWorkerSpend(f);
  const spend = whole && { ...whole, actions: whole.actions
    .filter((a) => !ids.includes(a.id)) };
  return { usage: f.usage, ...(spend ? { spend } : {}),
    items: chosen.map((a) => {
      const caps = offered(f, a);
      const record = a.allowedBy.by === "standing"
        ? f.records.find((r) => r.id === (a.allowedBy as
          { record: string }).record) : undefined;
      return { action: a, flags: flagsOf(f, a.id),
        releases: f.releases.filter((r) =>
          r.actions.some((x) => x.action === a.id)),
        facts: { level: f.level, today: f.today, replies: f.replies,
          arabicCheck: f.arabicCheck,
          totalEnforced: caps.some((c) => c.totalEnforced === true),
          holds: caps.some((c) => c.holderConfirmsEachPost)
            && a.platform ? [a.platform] : [],
          ...(record ? { record } : {}) } };
    }) };
}

/** True when a class is protective: it may run even at level 0. */
export function marketingWorkerProtective(a: MarketingAction): boolean {
  return MARKETING_ACTION_CLASSES.find((c) => c.id === a.classId)?.kind
    === "protective";
}

