// The facts the engine judges an outward action by, read from the
// Store: the level, the replies setting, the standing record and its
// usage, the flags, the platforms' holds, and (for a paid action) the
// period's spend. Where a fact needed cannot be read the answer says
// so, and nothing is judged.
import {
  MARKETING_ACTION_CLASSES, type MarketingAction,
  type MarketingStandingRelease, type MarketingStandingUsage,
} from "@payroll/contract";
import type {
  MarketingCarryInput, MarketingSpendFacts,
} from "@payroll/engine/marketing";
import {
  marketingOk, type MarketingClock, type MarketingStoreOps,
} from "../ports";
import {
  marketingActRefuse, type MarketingActAnswer,
} from "./queue-types";
import { marketingAttentionHoldOf } from "./toolhost-review";
import { marketingPeriodAt } from "./period-at";

type Reads = Pick<MarketingStoreOps, "get" | "list">;
type Judged = MarketingCarryInput["facts"];

/** What one action is judged by, apart from the action itself. */
export type MarketingItemFacts = {
  facts: Omit<Judged, "usage" | "spend">;
  flags: MarketingCarryInput["flags"];
  usage?: MarketingStandingUsage;
};

/** The facts of a set of actions, read once. */
export type MarketingFacts = {
  today: string;
  items: Map<string, MarketingItemFacts>;
  usage: MarketingStandingUsage[];
  spend?: MarketingSpendFacts;
};

const kindOf = (a: MarketingAction) => MARKETING_ACTION_CLASSES
  .find((c) => c.id === a.classId);

function pickRecord(all: MarketingStandingRelease[], a: MarketingAction,
  today: string): MarketingStandingRelease | undefined {
  const want = kindOf(a)?.standing;
  return all.find((r) => r.kind === want && r.status === "active"
    && r.start <= today && r.end >= today);
}

async function spendFacts(r: Reads, client: string, period: string):
  Promise<MarketingSpendFacts | "no-budget" | null> {
  const [b, c, a, e] = await Promise.all([r.get(client, "period-budget",
    period), r.list(client, "platform-campaign"), r.list(client, "action"),
  r.list(client, "spend-entry", (x) => x.period === period)]);
  if (!b.ok && b.code === "not-found") return "no-budget";
  if (!b.ok || !c.ok || !a.ok || !e.ok) return null;
  return { budget: b.record.budgets.boostingAndOthers, period,
    campaigns: c.records.map((x) => x.record),
    actions: a.records.map((x) => x.record),
    entries: e.records.map((x) => x.record) };
}

async function holds(r: Reads, client: string) {
  const l = await r.list(client, "capability",
    (c) => c.holderConfirmsEachPost);
  return l.ok ? [...new Set(l.records.map((x) => x.record.platform))]
    : null;
}

async function totalEnforced(r: Reads, client: string, a: MarketingAction) {
  if (a.item?.type === "campaign") {
    const c = await r.get(client, "platform-campaign", a.item.id);
    if (c.ok) return c.record.totalEnforced;
  }
  const l = await r.list(client, "capability", (c) => c.platform
    === a.platform && c.totalEnforced === true);
  return l.ok && l.records.length > 0;
}

async function oneItem(r: Reads, client: string, a: MarketingAction,
  base: Omit<Judged, "usage" | "spend">, all: MarketingStandingRelease[],
  usages: MarketingStandingUsage[]): Promise<MarketingItemFacts | null> {
  const f = await r.list(client, "flag", (x) => x.subject.type === "action"
    && x.subject.id === a.id);
  if (!f.ok) return null;
  const record = pickRecord(all, a, base.today);
  const usage = record && usages.find((u) => u.record === record.id);
  const total = kindOf(a)?.kind === "paid"
    ? { totalEnforced: await totalEnforced(r, client, a) } : {};
  const held = await marketingAttentionHoldOf(r, client, a.item,
    a.payload.type === "post" ? a.payload.ref : undefined,
    { jobNumber: a.jobNumber });
  return { facts: { ...base, ...total, ...(record ? { record } : {}),
    ...(held ? { attentionHold: true } : {}) },
    flags: f.records.map((x) => ({ id: x.record.never,
      raisedAt: x.record.raisedAt })), ...(usage ? { usage } : {}) };
}

async function settings(r: Reads, client: string) {
  const s = await r.get(client, "settings", client);
  return { replies: s.ok ? s.record.replies : null,
    arabicCheck: s.ok ? s.record.arabicCheck : true };
}

type Base = { today: string; period: string; level: 0 | 1 | 2;
  all: MarketingStandingRelease[]; usages: MarketingStandingUsage[];
  base: Omit<Judged, "usage" | "spend">; spend?: MarketingSpendFacts };

async function readBase(r: Reads, clock: Pick<MarketingClock, "localDate">,
  client: string, actions: readonly MarketingAction[]):
  Promise<MarketingActAnswer<{ b: Base }>> {
  const day = await clock.localDate();
  const sw = await r.get(client, "switch", client);
  if (!day.ok || !sw.ok) {
    return marketingActRefuse("facts-missing",
      "the date or the switch cannot be read");
  }
  const period = await marketingPeriodAt(r, client, day.date) ?? "";
  const [rec, use, hold] = await Promise.all([
    r.list(client, "standing-release"), r.list(client, "standing-usage",
      (u) => u.period === period), holds(r, client)]);
  const paid = actions.some((a) => kindOf(a)?.kind === "paid");
  const spend = paid ? await spendFacts(r, client, period) : undefined;
  if (spend === "no-budget") {
    return marketingActRefuse("facts-missing", "no budget is entered "
      + "yet: nothing that spends can be released");
  }
  if (!rec.ok || !use.ok || hold === null || spend === null) {
    return marketingActRefuse("facts-missing",
      "a record the decision rests on cannot be read");
  }
  const base = { level: sw.record.level, today: day.date,
    ...(await settings(r, client)), holds: hold };
  return marketingOk({ b: { today: day.date, period, level: base.level,
    all: rec.records.map((x) => x.record), base,
    usages: use.records.map((u) => u.record),
    ...(spend ? { spend } : {}) } });
}

/** Reads what the engine needs to judge these actions, or says why not. */
export async function marketingGatherFacts(
  r: Reads, clock: Pick<MarketingClock, "localDate">, client: string,
  actions: readonly MarketingAction[],
): Promise<MarketingActAnswer<{ facts: MarketingFacts }>> {
  const read = await readBase(r, clock, client, actions);
  if (!read.ok) return read;
  const { b } = read;
  const items = new Map<string, MarketingItemFacts>();
  for (const a of actions) {
    const one = await oneItem(r, client, a, b.base, b.all, b.usages);
    if (!one) {
      return marketingActRefuse("facts-missing", "flags cannot be read");
    }
    items.set(a.id, one);
  }
  return marketingOk({ facts: { today: b.today, items, usage: b.usages,
    ...(b.spend ? { spend: b.spend } : {}) } });
}
