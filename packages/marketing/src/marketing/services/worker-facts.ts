// Everything the worker reads before it judges: one client's switch,
// settings, links, capabilities, records, usage, flags, releases and
// the money of the period. A fact that cannot be read refuses the
// whole read: the caller then carries out nothing.
import {
  marketingLevelOf, type MarketingAction, type MarketingCapability,
  type MarketingConnection, type MarketingPlatformCampaign,
  type MarketingRelease,
  type MarketingSpendEntry, type MarketingStandingRelease,
  type MarketingStandingUsage,
} from "@payroll/contract";
import { marketingOk, marketingRefuse, type MarketingStore } from "../ports";
import {
  marketingWorkerReadFlags, type MarketingWorkerActionFlags,
} from "./worker-flags";
import { marketingAttentionHoldOf } from "./toolhost-review";
import { marketingPeriodAt } from "./period-at";
import type { MarketingWorkerDeps } from "./worker-tell";

/** The facts of one client on one day. */
export type MarketingWorkerFacts = {
  client: string; today: string; period: string; level: 0 | 1 | 2;
  replies: "client" | "agents" | null; arabicCheck: boolean;
  owner: string; budget: string | undefined;
  connections: MarketingConnection[]; capabilities: MarketingCapability[];
  records: MarketingStandingRelease[]; usage: MarketingStandingUsage[];
  flags: Record<string, MarketingWorkerActionFlags>;
  /** The new total each raise-campaign-total action names. */
  newTotals: Record<string, string>;
  /** Actions whose piece the viewer holds for a person. */
  attention?: Record<string, boolean>;
  releases: MarketingRelease[];
  campaigns: MarketingPlatformCampaign[]; entries: MarketingSpendEntry[];
  actions: MarketingAction[];
};

type Rec<T> = { record: T }[];
const only = <T>(rows: Rec<T>) => rows.map((r) => r.record);

/** The flags standing against an action. */
export function marketingWorkerFlags(f: MarketingWorkerFacts, id: string) {
  return f.flags[id] ?? [];
}

async function lists(store: MarketingStore, client: string) {
  const l = <C extends Parameters<MarketingStore["list"]>[1]>(c: C) =>
    store.list(client, c);
  return Promise.all([l("connection"), l("capability"),
    l("standing-release"), l("standing-usage"), l("release"),
    l("platform-campaign"), l("spend-entry"), l("action")]);
}

async function flagsOf(deps: MarketingWorkerDeps,
  actions: readonly MarketingAction[], now: string) {
  const out: Record<string, MarketingWorkerActionFlags> = {};
  for (const a of actions) {
    out[a.id] = await marketingWorkerReadFlags(deps, a, now);
  }
  return out;
}

async function raisesOf(store: MarketingStore,
  actions: readonly MarketingAction[]) {
  const out: Record<string, string> = {};
  for (const a of actions) {
    if (a.payload.type !== "raise-campaign-total") continue;
    const r = await store.get(a.client, "payload", a.payload.ref);
    const b = r.ok ? r.record.body : undefined;
    if (b?.type === "raise-campaign-total") out[a.id] = b.newTotal;
  }
  return out;
}

const heads = (store: MarketingStore, client: string, period: string) =>
  Promise.all([store.get(client, "switch", client),
    store.get(client, "settings", client),
    store.get(client, "period-budget", period)]);

async function heldOf(store: MarketingStore,
  actions: readonly MarketingAction[]) {
  const out: Record<string, boolean> = {};
  for (const a of actions) {
    out[a.id] = await marketingAttentionHoldOf(store, a.client, a.item,
      a.payload.type === "post" ? a.payload.ref : undefined,
      { jobNumber: a.jobNumber });
  }
  return out;
}

async function extras(deps: MarketingWorkerDeps,
  all: readonly MarketingAction[], candidates: readonly MarketingAction[],
  now: string) {
  return { flags: await flagsOf(deps, candidates, now),
    newTotals: await raisesOf(deps.store, all),
    attention: await heldOf(deps.store, candidates) };
}

/** Reads a client's facts, and the flags against `candidates`; a
 * refusal says which fact was missing. */
export async function marketingWorkerFacts(
  deps: MarketingWorkerDeps, client: string, today: string, now: string,
  candidates: readonly MarketingAction[],
) {
  const store = deps.store;
  const bad = (what: string) => marketingRefuse("facts-unreadable" as const,
    `a fact could not be read: ${what}`);
  // no period chosen yet: nothing is in one (4nr, no month to guess)
  const period = await marketingPeriodAt(store, client, today) ?? "";
  const [sw, se, bu] = await heads(store, client, period);
  if (!sw.ok) return bad("switch");
  if (!se.ok) return bad("settings");
  if (!bu.ok && bu.code !== "not-found") return bad("budget");
  const all = await lists(store, client);
  if (all.some((x) => !x.ok)) return bad("records");
  const [cn, cp, sr, su, re, pc, sp, ac] = all.map((x) =>
    only((x as unknown as { records: Rec<never> }).records)) as unknown as [
    MarketingConnection[], MarketingCapability[],
    MarketingStandingRelease[], MarketingStandingUsage[],
    MarketingRelease[], MarketingPlatformCampaign[],
    MarketingSpendEntry[], MarketingAction[]];
  const facts: MarketingWorkerFacts = { client, today, period,
    level: marketingLevelOf(sw.record), replies: se.record.replies,
    arabicCheck: se.record.arabicCheck, owner: sw.record.changedBy.userId,
    budget: bu.ok ? bu.record.budgets.boostingAndOthers : undefined,
    connections: cn, capabilities: cp, records: sr,
    usage: su.filter((u) => u.period === period), releases: re,
    campaigns: pc, entries: sp.filter((e) => e.period === period),
    actions: ac, ...await extras(deps, ac, candidates, now) };
  return marketingOk({ facts });
}
