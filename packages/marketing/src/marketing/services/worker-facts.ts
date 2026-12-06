// Everything the worker reads before it judges: one client's switch,
// settings, links, capabilities, records, usage, flags, releases and
// the money of the period. A fact that cannot be read refuses the
// whole read: the caller then carries out nothing.
import {
  marketingLevelOf, type MarketingAction, type MarketingCapability,
  type MarketingConnection, type MarketingPlatformCampaign,
  type MarketingQueueItem, type MarketingRelease,
  type MarketingSpendEntry, type MarketingStandingRelease,
  type MarketingStandingUsage,
} from "@payroll/contract";
import { marketingOk, marketingRefuse, type MarketingStore } from "../ports";

/** The facts of one client on one day. */
export type MarketingWorkerFacts = {
  client: string; today: string; period: string; level: 0 | 1 | 2;
  replies: "client" | "agents" | null; arabicCheck: boolean;
  owner: string; budget: string | undefined;
  connections: MarketingConnection[]; capabilities: MarketingCapability[];
  records: MarketingStandingRelease[]; usage: MarketingStandingUsage[];
  queue: MarketingQueueItem[]; releases: MarketingRelease[];
  campaigns: MarketingPlatformCampaign[]; entries: MarketingSpendEntry[];
  actions: MarketingAction[];
};

type Rec<T> = { record: T }[];
const only = <T>(rows: Rec<T>) => rows.map((r) => r.record);

/** A flag raised against an action, as the queue holds it. */
// contract: missing. No record names the flags of an action on its
// own: they are read from the queue items that list the action.
export function marketingWorkerFlags(f: MarketingWorkerFacts, id: string) {
  return f.queue.filter((q) => q.prepared.actions.includes(id))
    .flatMap((q) => q.flags);
}

async function lists(store: MarketingStore, client: string) {
  const l = <C extends Parameters<MarketingStore["list"]>[1]>(c: C) =>
    store.list(client, c);
  return Promise.all([l("connection"), l("capability"),
    l("standing-release"), l("standing-usage"), l("queue-item"),
    l("release"), l("platform-campaign"), l("spend-entry"), l("action")]);
}

/** Reads a client's facts; a refusal says which one was missing. */
export async function marketingWorkerFacts(
  store: MarketingStore, client: string, today: string,
) {
  const bad = (what: string) => marketingRefuse("facts-unreadable" as const,
    `a fact could not be read: ${what}`);
  const period = today.slice(0, 7);
  const [sw, se, bu] = await Promise.all([store.get(client, "switch", client),
    store.get(client, "settings", client),
    store.get(client, "period-budget", period)]);
  if (!sw.ok) return bad("switch");
  if (!se.ok) return bad("settings");
  if (!bu.ok && bu.code !== "not-found") return bad("budget");
  const all = await lists(store, client);
  if (all.some((x) => !x.ok)) return bad("records");
  const [cn, cp, sr, su, qi, re, pc, sp, ac] = all.map((x) =>
    only((x as unknown as { records: Rec<never> }).records)) as unknown as [
    MarketingConnection[], MarketingCapability[],
    MarketingStandingRelease[], MarketingStandingUsage[],
    MarketingQueueItem[], MarketingRelease[], MarketingPlatformCampaign[],
    MarketingSpendEntry[], MarketingAction[]];
  const facts: MarketingWorkerFacts = { client, today, period,
    level: marketingLevelOf(sw.record), replies: se.record.replies,
    arabicCheck: se.record.arabicCheck, owner: sw.record.changedBy.userId,
    budget: bu.ok ? bu.record.budgets.boostingAndOthers : undefined,
    connections: cn, capabilities: cp, records: sr,
    usage: su.filter((u) => u.period === period), queue: qi,
    releases: re, campaigns: pc,
    entries: sp.filter((e) => e.period === period), actions: ac };
  return marketingOk({ facts });
}
