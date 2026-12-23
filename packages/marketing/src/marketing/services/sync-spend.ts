// Money actually spent, set against what the product recorded. The
// engine's spend check decides what is over: Sync gives it the actual
// spend as the entries and the recorded total (or the period's
// boosting budget, plus the tolerance) as the budget. A campaign the
// product made that is over is paused through a STORED protective
// action, which the action worker carries out: Sync never calls a
// writing method. Spend on a campaign the product has no record of is
// told and nothing is paused.
import {
  MARKETING_ACTION_CLASSES, MARKETING_CLASS_PAYLOADS, MarketingAction,
  marketingPayloadHash, type MarketingPlatformCampaign,
  type MarketingSpendEntry,
} from "@payroll/contract";
import {
  marketingFilsOf, marketingMoneyFrom, marketingSpendCheck,
} from "@payroll/engine/marketing";
import {
  marketingOk, marketingRefuse, type MarketingAnswer,
} from "../ports";
import { marketingKeyedId } from "./common";
import {
  syncAudit, syncKey, syncNow, syncTellOperator, syncTellOwner,
} from "./sync-common";
import type { MarketingSyncPorts } from "./sync-types";

/** What the comparison found. */
export type MarketingSpendFound = {
  overTotal: string[]; overBudget: boolean; paused: string[];
  unknown: string[];
};

/** The class that stores a protective pause: protective, carrying
 * exactly the pause payload, owned by the agent whose classes start and
 * stop campaigns (they carry the `activate` payload). Found by its
 * properties; null if the contract has not exactly one. */
export function syncPauseClass(): { id: string; owner: string } | null {
  const paid = new Set<string>(MARKETING_ACTION_CLASSES.filter((c) =>
    MARKETING_CLASS_PAYLOADS[c.id].some((x) => x.payload === "activate"))
    .map((c) => c.owner));
  const hits = MARKETING_ACTION_CLASSES.filter((c) => {
    const p = MARKETING_CLASS_PAYLOADS[c.id].map((x) => x.payload);
    return c.kind === "protective" && p.length === 1 && p[0] === "pause"
      && paid.has(c.owner);
  });
  return hits.length === 1 ? { id: hits[0]!.id, owner: hits[0]!.owner }
    : null;
}

const plus = (a: string, b: string) =>
  marketingMoneyFrom(marketingFilsOf(a) + marketingFilsOf(b));

/** Whether entries are over `limit` (plus the tolerance): the engine's
 * own spend check, asked about an amount of nothing. */
function over(entries: MarketingSpendEntry[], limit: string, tol: string,
  period: string): boolean {
  const r = marketingSpendCheck({ budget: plus(limit, tol), period,
    campaigns: [], actions: [], entries, amount: "0.00" });
  return !r.ok;
}

type Cls = { id: string; owner: string };

/** Stores one protective pause for a campaign unless one is open. */
async function storePause(
  p: MarketingSyncPorts, cls: Cls, c: MarketingPlatformCampaign,
): Promise<string | null> {
  const at = await syncNow(p);
  if (!at) return null;
  type Made = MarketingAnswer<{ id: string }, string>;
  const done = await p.store.transaction(c.client,
    async (tx): Promise<Made> => {
    const l = await tx.list(c.client, "action");
    if (!l.ok) return marketingRefuse("port-failed", l.message);
    const mine = l.records.map((r) => r.record).filter((a) =>
      a.payload.type === "pause" && a.item?.id === c.id);
    if (mine.some((a) => ["stored", "held", "leased", "awaiting-holder"]
      .includes(a.state))) return marketingOk({ id: "" });
    const id = marketingKeyedId("sync-pause", c.client, c.id,
      String(mine.length));
    // The contract has no body for a pause; the action worker reads the
    // campaign itself and hashes its identity (no state, no total).
    const { state: _s, total: _t, totalEnforced: _e, ...body } = c;
    const rec = MarketingAction.parse({ id, client: c.client,
      classId: cls.id as never, agent: cls.owner as never, platform: c.platform,
      item: { type: "campaign", id: c.id },
      payload: { type: "pause", ref: c.id,
        hash: marketingPayloadHash("pause", body) },
      dueAt: at, idempotencyKey: syncKey("pause", c.client, c.id,
        String(mine.length)), allowedBy: { by: "protective" },
      state: "stored", attempts: 0 });
    const w = await tx.create(c.client, "action", rec);
    return w.ok ? marketingOk({ id })
      : marketingRefuse("port-failed", w.message);
  });
  return done.ok && done.id !== "" ? done.id : null;
}

/** Tells, once, the operator and the client owner; and audits. */
async function tell(
  p: MarketingSyncPorts, client: string, owner: string | undefined,
  why: string, period: string, campaign: string, action: string | null,
): Promise<void> {
  const key = syncKey(why, client, period, campaign);
  const ref = [campaign, why, period];
  await syncTellOperator(p, client, ref, key);
  await syncTellOwner(p, client, owner, ref, `${key}-client`.slice(0, 120));
  if (action) await syncAudit(p, client, "action", [action, campaign], key);
}

/** Compares a period's actual spend with the record, pauses and tells. */
export async function syncCompare(
  p: MarketingSyncPorts, cls: Cls | null, tol: string, client: string,
  period: string, owner: string | undefined,
): Promise<MarketingSpendFound | null> {
  const [camps, ents, bud] = await Promise.all([
    p.store.list(client, "platform-campaign"),
    p.store.list(client, "spend-entry"),
    p.store.get(client, "period-budget", period)]);
  if (!camps.ok || !ents.ok) return null;
  const known = new Map(camps.records.map((r) => [r.record.id, r.record]));
  // a total caps a campaign's whole life; a budget, this period only
  const life = ents.records.map((r) => r.record);
  const entries = life.filter((e) => e.period === period);
  const found: MarketingSpendFound = { overTotal: [], overBudget: false,
    paused: [], unknown: [] };
  const ids = [...new Set(entries.map((e) => e.campaign))].sort();
  for (const id of ids) {
    const mine = entries.filter((e) => e.campaign === id);
    const c = known.get(id);
    if (!c) {
      found.unknown.push(id);
      await tell(p, client, owner, "spend-unknown", period, id, null);
    } else if (over(life.filter((e) => e.campaign === id)
      .map((e) => ({ ...e, period })), c.total, tol, period)) {
      found.overTotal.push(id);
    }
  }
  found.overBudget = bud.ok
    && over(entries, bud.record.budgets.boostingAndOthers, tol, period);
  const toPause = found.overBudget ? [...known.keys()]
    .filter((id) => ids.includes(id)) : found.overTotal;
  for (const id of toPause) {
    const c = known.get(id)!;
    const reason = found.overTotal.includes(id) ? "spend-above-total"
      : "spend-above-budget";
    const action = cls && c.state === "active"
      ? await storePause(p, cls, c) : null;
    if (action) found.paused.push(id);
    await tell(p, client, owner, reason, period, id, action);
  }
  return found;
}
