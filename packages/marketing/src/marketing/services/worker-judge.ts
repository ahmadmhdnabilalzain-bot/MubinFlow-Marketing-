// Puts the facts in the shapes the engine's due and batch functions
// take. No rule is decided here: the engine answers.
import {
  MARKETING_PAYLOAD_OPERATION, type MarketingAction,
} from "@payroll/contract";
import type {
  MarketingBatchInput, MarketingDueInput,
} from "@payroll/engine/marketing";
import { marketingQuotaCount } from "@payroll/engine/marketing";
import {
  marketingWorkerDoneAt, marketingWorkerLastServed, marketingWorkerSpend,
} from "./worker-spend";
import type { MarketingWorkerFacts } from "./worker-facts";
import { marketingWorkerFlags as flagsOf } from "./worker-facts";
export { quotaFor as marketingWorkerQuota };

/** The tightest quota a platform states, held by the account or by
 * the application: its limit and the window it is counted over. */
function quotaFor(f: MarketingWorkerFacts, platform: string,
  by: "account" | "application") {
  const rows = f.capabilities.filter((c) => c.platform === platform
    && c.quota?.heldBy === by).map((c) => c.quota!);
  return rows.sort((a, b) => a.amount - b.amount)[0];
}

/** The platforms the actions act on. */
function platformsOf(actions: readonly MarketingAction[]) {
  return [...new Set(actions.flatMap((a) => a.platform ? [a.platform] : []))];
}

/** The input of the engine's due function for one client's leased set. */
export function marketingWorkerDueInput(
  f: MarketingWorkerFacts, now: string, leased: readonly MarketingAction[],
  appDone: Readonly<Record<string, string[]>>,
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
      const q = quotaFor(f, p, "account");
      return q === undefined ? [] : [{ client: f.client, platform: p,
        limit: q.amount, doneToday: marketingQuotaCount(q.per, now,
          marketingWorkerDoneAt(f.actions, p)) }];
    }),
    shared: ps.flatMap((p) => {
      const q = quotaFor(f, p, "application");
      return q === undefined ? [] : [{ platform: p, remaining: Math.max(0,
        q.amount - marketingQuotaCount(q.per, now, appDone[p] ?? [])) }];
    }),
    lastServed: last ? [{ client: f.client, at: last }] : [],
    replies: [{ client: f.client, replies: f.replies }],
    usage: f.usage, ...(spend ? { spend } : {}) } as MarketingDueInput;
}

function offered(f: MarketingWorkerFacts, a: MarketingAction) {
  const op = (MARKETING_PAYLOAD_OPERATION as Record<string, unknown>)[
    a.payload.type];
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
          payloadType: a.payload.type,
          arabicCheck: f.arabicCheck,
          ...(f.attention?.[a.id] ? { attentionHold: true } : {}),
          totalEnforced: caps.some((c) => c.totalEnforced === true),
          holds: caps.some((c) => c.holderConfirmsEachPost)
            && a.platform ? [a.platform] : [],
          ...(record ? { record } : {}) } };
    }) };
}
