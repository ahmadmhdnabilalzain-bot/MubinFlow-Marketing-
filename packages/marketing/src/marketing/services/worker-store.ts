// Writes the end of an action's turn in one all-or-nothing step: the
// action's new state and everything that belongs with it. The step
// refuses if the lease is no longer this worker's.
import type {
  MarketingAction, MarketingPlatformCampaign, MarketingPost,
  MarketingStandingUsage,
} from "@payroll/contract";
import { marketingFilsOf, marketingMoneyFrom }
  from "@payroll/engine/marketing";
import {
  marketingOk, marketingRefuse, type MarketingStoreOps,
} from "../ports";
import type { MarketingWorkerDeps } from "./worker-tell";

/** What the step writes with the action. */
export type MarketingWorkerWrites = {
  post?: MarketingPost; campaign?: MarketingPlatformCampaign;
  usage?: MarketingStandingUsage;
};

/** The action's next turn. */
export type MarketingWorkerNext = {
  state: MarketingAction["state"]; attempts: number; answer: unknown;
  dueAt?: string; awaitingSince?: string;
  item?: MarketingAction["item"];
};

/** The usage of a record after one more action of an amount. */
export function marketingWorkerBump(
  u: MarketingStandingUsage, amount: string | undefined, day: string,
): MarketingStandingUsage {
  const was = u.actionsPerDay.filter((d) => d.day === day)
    .reduce((n, d) => n + d.count, 0);
  return { ...u, amountSpent: marketingMoneyFrom(marketingFilsOf(
    u.amountSpent) + marketingFilsOf(amount ?? "0.00")),
  actionsPerDay: [...u.actionsPerDay.filter((d) => d.day !== day),
    { day, count: was + 1 }] };
}

/** A claim on usage, to be given back if the action is not carried out. */
export type MarketingWorkerReserve = {
  record: string; amount: string | undefined; day: string;
};

/** The usage of a record with one action's amount and count taken off. */
export function marketingWorkerUnbump(
  u: MarketingStandingUsage, amount: string | undefined, day: string,
): MarketingStandingUsage {
  const left = Math.max(0, marketingFilsOf(u.amountSpent)
    - marketingFilsOf(amount ?? "0.00"));
  const was = u.actionsPerDay.find((d) => d.day === day)?.count ?? 0;
  const days = u.actionsPerDay.filter((d) => d.day !== day);
  return { ...u, amountSpent: marketingMoneyFrom(left),
    actionsPerDay: was > 1 ? [...days, { day, count: was - 1 }] : days };
}

async function giveBack(tx: MarketingStoreOps, client: string,
  r: MarketingWorkerReserve): Promise<boolean> {
  const list = await tx.list(client, "standing-usage",
    (u) => u.record === r.record && u.actionsPerDay.some((d) =>
      d.day === r.day));
  const at = list.ok ? list.records[0] : undefined;
  if (!at) return true;
  const back = marketingWorkerUnbump(at.record, r.amount, r.day);
  return (await tx.replace(client, "standing-usage", back, at.version)).ok;
}

async function writes(tx: MarketingStoreOps, client: string,
  w: MarketingWorkerWrites): Promise<boolean> {
  const ok: boolean[] = [];
  if (w.post) {
    const g = await tx.get(client, "post", w.post.id);
    ok.push(g.ok && (await tx.replace(client, "post", w.post,
      g.version)).ok);
  }
  if (w.campaign) {
    const g = await tx.get(client, "platform-campaign", w.campaign.id);
    ok.push(g.ok ? (await tx.replace(client, "platform-campaign",
      w.campaign, g.version)).ok
      : (await tx.create(client, "platform-campaign", w.campaign)).ok);
  }
  if (w.usage) {
    const key = `${w.usage.record}/${w.usage.period}`;
    const g = await tx.get(client, "standing-usage", key);
    ok.push(g.ok ? (await tx.replace(client, "standing-usage", w.usage,
      g.version)).ok : (await tx.create(client, "standing-usage",
      w.usage)).ok);
  }
  return ok.every(Boolean);
}

/** Stores an action's next state and its writes, or says the lease
 * was lost (or, with `from`, that the action left that state).
 * Nothing is kept unless every write succeeds. */
export async function marketingWorkerSettle(
  deps: MarketingWorkerDeps, client: string,
  lease: { action: MarketingAction; version: number },
  next: MarketingWorkerNext, w: MarketingWorkerWrites = {},
  from: MarketingAction["state"] = "leased",
  giving?: MarketingWorkerReserve,
): Promise<boolean> {
  const r = await deps.store.transaction(client, async (tx) => {
    const cur = await tx.get(client, "action", lease.action.id);
    if (!cur.ok || cur.version !== lease.version
      || cur.record.state !== from) {
      return marketingRefuse("lease-lost", "the lease is not held");
    }
    const { leaseUntil: _l, ...rest } = cur.record;
    const rec = { ...rest, state: next.state, attempts: next.attempts,
      ...(next.dueAt ? { dueAt: next.dueAt } : {}),
      ...(next.awaitingSince ? { awaitingSince: next.awaitingSince }
        : {}),
      ...(next.item ? { item: next.item } : {}),
      answerData: next.answer as never };
    const put = await tx.replace(client, "action", rec, cur.version);
    const back = giving ? await giveBack(tx, client, giving) : true;
    if (!put.ok || !back || !await writes(tx, client, w)) {
      return marketingRefuse("transaction-failed", "a write was refused");
    }
    return marketingOk();
  });
  return r.ok;
}
