// The facts the flag rules need about a stored action, read from the
// Store. A fact that cannot be read is left out, and the rule treats
// it as the worst case; nothing here judges.
import {
  MARKETING_ACTION_CLASSES, type MarketingAction,
} from "@payroll/contract";
import {
  MARKETING_FLAG_ROUTES, MARKETING_MONEY_PAYLOADS, marketingFilsOf,
  marketingFlagAction, marketingFlagAudience, marketingFlagDestination,
  marketingFlagRegulatedAdvert, marketingFlagSpend, marketingMoneyFrom,
  marketingSpendCheck, type MarketingRaise, type MarketingRaised,
} from "@payroll/engine/marketing";
import type { MarketingNeverId } from "@payroll/contract";
import { marketingGulfDate, type MarketingStoreOps } from "../ports";
import { marketingPeriodAt } from "./period-at";

type Store = Pick<MarketingStoreOps, "get" | "list">;

/** The first never item a rule guards: raised when the rule cannot
 * judge its facts. */
export function marketingGuardOf(rule: string): MarketingNeverId {
  const hit = Object.entries(MARKETING_FLAG_ROUTES).find(([, r]) =>
    (r.by === "rule" || r.by === "host-fed") && r.rule === rule);
  return (hit?.[0] ?? "spend-above-a-limit") as MarketingNeverId;
}

/** Turns a rule's answer into raises; a rule that refuses to judge
 * raises the item it guards, so nothing passes by being unreadable. */
export function marketingRaisesOf(
  answer: MarketingRaised, guards: MarketingNeverId,
): MarketingRaise[] {
  return answer.ok ? answer.raises
    : [{ id: guards, evidence: "facts-not-valid" }];
}

async function remainingOf(
  store: Store, client: string, a: MarketingAction, period: string,
): Promise<string | undefined> {
  const [budget, camps, acts, entries] = await Promise.all([
    store.get(client, "period-budget", period),
    store.list(client, "platform-campaign"),
    store.list(client, "action"),
    store.list(client, "spend-entry", (e) => e.period === period),
  ]);
  if (!budget.ok || !camps.ok || !acts.ok || !entries.ok || !a.amount) {
    return undefined;
  }
  const s = marketingSpendCheck({ amount: a.amount, self: a.id, period,
    budget: budget.record.budgets.boostingAndOthers,
    campaigns: camps.records.map((x) => x.record),
    actions: acts.records.map((x) => x.record),
    entries: entries.records.map((x) => x.record) });
  if (s.ok) {
    // An allowed check reports what is left after the action.
    return marketingMoneyFrom(marketingFilsOf(s.remaining)
      + marketingFilsOf(a.amount));
  }
  return s.code === "above-budget" ? s.remaining : undefined;
}

async function spendRaises(
  store: Store, client: string, a: MarketingAction, today: string,
): Promise<MarketingRaise[]> {
  const period = await marketingPeriodAt(store, client, today) ?? "";
  const base = { amount: a.amount,
    remaining: await remainingOf(store, client, a, period) };
  if (a.allowedBy.by !== "standing") {
    return marketingRaisesOf(marketingFlagSpend(base),
      "spend-above-a-limit");
  }
  const rec = await store.get(client, "standing-release",
    a.allowedBy.record);
  const use = await store.get(client, "standing-usage",
    `${a.allowedBy.record}/${period}`);
  const limits = rec.ok ? rec.record.limits : undefined;
  // A record not active, or not in its dates on the due day, cannot be
  // relied on for its limits.
  const usable = rec.ok && rec.record.status === "active"
    && rec.record.start <= today && today <= rec.record.end;
  return marketingRaisesOf(marketingFlagSpend({ ...base,
    perActionCap: limits?.perActionCap, budgetCap: limits?.budgetCap,
    spent: use.ok ? use.record.amountSpent : undefined,
    usageRowMissing: !use.ok && use.code === "not-found",
    // A record that cannot be read has limits that cannot be read.
    ...(usable ? {} : { perActionCap: "0.00" }) }), "spend-above-a-limit");
}

async function advertRaises(
  store: Store, client: string,
): Promise<MarketingRaise[]> {
  const profile = await store.get(client, "profile", client);
  return marketingRaisesOf(marketingFlagRegulatedAdvert({ advert: true,
    regulated: profile.ok ? profile.record.regulated.value : undefined }),
  "regulated-advert-without-approval");
}

async function actionRuleRaises(
  store: Store, client: string, a: MarketingAction,
): Promise<MarketingRaise[]> {
  const l = await store.list(client, "release",
    (r) => r.actions.some((x) => x.action === a.id));
  return marketingRaisesOf(marketingFlagAction({ agent: a.agent,
    classId: a.classId, payloadType: a.payload.type,
    releases: l.ok ? l.records.map((x) => ({ by: x.record.by }))
      : undefined }), marketingGuardOf("action"));
}

async function audienceUsed(
  store: Store, client: string, audience: string, a: MarketingAction,
  own: string,
): Promise<boolean | undefined> {
  const [camps, acts] = await Promise.all([
    store.list(client, "platform-campaign"), store.list(client, "action")]);
  if (!camps.ok || !acts.ok) return undefined;
  const other = acts.records.some(({ record: x }) => x.id !== a.id
    && x.state === "done" && x.payload.type === "audience"
    && x.payload.ref === audience);
  for (const { record: pc } of camps.records) {
    const spec = await store.get(client, "campaign-spec", pc.spec);
    if (!spec.ok) return undefined;
    if (spec.record.common.audiences.includes(audience)
      && pc.spec !== own) return true;
  }
  return other;
}

/** The campaign specification a payload names, straight or through the
 * campaign made from it; a boosted post names none. */
async function specOf(store: Store, client: string, ref: string,
  postOk: boolean): Promise<{ id: string; audiences: string[] } | "post"
  | undefined> {
  const s = await store.get(client, "campaign-spec", ref);
  if (s.ok) return { id: ref, audiences: s.record.common.audiences };
  const pc = await store.get(client, "platform-campaign", ref);
  if (pc.ok) {
    const via = await store.get(client, "campaign-spec", pc.record.spec);
    return via.ok ? { id: pc.record.spec,
      audiences: via.record.common.audiences } : undefined;
  }
  const post = postOk ? await store.get(client, "post", ref) : null;
  return post?.ok ? "post" : undefined;
}

const SPEC_PAYLOADS = ["campaign", "boost", "activate", "update-campaign",
  "raise-campaign-total"];

async function audienceIds(
  store: Store, client: string, a: MarketingAction,
): Promise<{ ids: string[]; own: string } | undefined> {
  const t = a.payload.type;
  if (t === "audience") return { ids: [a.payload.ref], own: "" };
  if (!SPEC_PAYLOADS.includes(t)) return { ids: [], own: "" };
  const s = await specOf(store, client, a.payload.ref, t === "boost");
  if (s === "post") return { ids: [], own: "" };
  return s ? { ids: s.audiences, own: s.id } : undefined;
}

async function audienceRaises(
  store: Store, client: string, a: MarketingAction,
): Promise<MarketingRaise[]> {
  const found = await audienceIds(store, client, a);
  const guard = "contact-clients-customers" as const;
  if (found === undefined) {
    return [{ id: guard, evidence: "audience-unreadable" }];
  }
  const out: MarketingRaise[] = [];
  for (const id of found.ids) {
    const spec = await store.get(client, "audience-spec", id);
    if (!spec.ok) { out.push({ id: guard, evidence: "audience-unreadable" });
      continue; }
    const used = await audienceUsed(store, client, id, a, found.own);
    // contract: missing. Consent on record for a customer list: the
    // People port is off, so no consent can be read.
    out.push(...marketingRaisesOf(marketingFlagAudience({
      source: spec.record.source, usedBefore: used }), guard));
  }
  return out;
}

const PEOPLE = ["public", "paid", "sent-to-people"];

/** What a send to people raises before it goes: it has no stored
 * action, so what its client is comes from the profile. */
export async function marketingSendRaises(store: Store, client: string):
  Promise<MarketingRaise[]> {
  return advertRaises(store, client);
}

/** Every raise the facts of a stored action call for. Spend is judged
 * by what the action carries, not by the class an agent chose. */
export async function marketingActionRaises(
  store: Store, client: string, a: MarketingAction,
): Promise<MarketingRaise[]> {
  // The period is the one that holds the action's due time, in Gulf
  // local time: not today's.
  const today = marketingGulfDate(a.dueAt);
  const kind = MARKETING_ACTION_CLASSES.find((c) => c.id === a.classId)
    ?.kind as string | undefined;
  const out: MarketingRaise[] = [];
  if (kind === "paid" || a.amount !== undefined
    || MARKETING_MONEY_PAYLOADS.includes(a.payload.type)) {
    out.push(...await spendRaises(store, client, a, today));
  }
  if (kind === undefined || PEOPLE.includes(kind)) {
    out.push(...await advertRaises(store, client));
  }
  out.push(...await audienceRaises(store, client, a));
  out.push(...await actionRuleRaises(store, client, a));
  if (a.payload.type === "report") {
    // contract: missing. An action names no destination for a report.
    out.push(...marketingRaisesOf(marketingFlagDestination({
      toClientUsers: kind === "shown-to-client", known: [] }),
    "send-report-or-export-without-release"));
  }
  return out;
}
