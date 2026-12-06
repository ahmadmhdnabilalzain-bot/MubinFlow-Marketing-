import { z } from "zod";
import {
  MARKETING_PAYLOAD_OPERATION,
  MarketingId,
  MarketingActionPayloadType,
  MarketingActionState,
  MarketingPeriod,
  MarketingSpendEntry,
  Money,
} from "@payroll/contract";
import { marketingRefuse } from "./common";
import type { MarketingRefusal } from "./common";

/** Every reason the spend check refuses. */
export const MARKETING_SPEND_CODES = [
  "invalid-request",
  "above-budget",
] as const;
/** A reason the spend check refuses. */
export type MarketingSpendCode = (typeof MARKETING_SPEND_CODES)[number];

/** Dirhams as a string to whole fils: "12.34" is 1234. Input already
 * known to be a `Money` string; use `marketingFils` for anything else. */
export function marketingFilsOf(money: string): number {
  return typeof money === "string" ? Number(money.replace(".", ""))
    : Number.NaN;
}

/** Dirhams as a string to whole fils, or null when it is not a `Money`
 * string ("abc", "-5.00", 12). */
export function marketingFils(money: unknown): number | null {
  return Money.safeParse(money).success
    ? marketingFilsOf(money as string) : null;
}

/** Whole fils to dirhams as a string: 1234 is "12.34"; null when it is
 * not a whole, safe, non-negative number of fils. */
export function marketingMoneyOf(fils: unknown): string | null {
  if (typeof fils !== "number" || !Number.isSafeInteger(fils) || fils < 0
    || fils > 99_999_999_999) return null;
  const whole = Math.floor(fils / 100);
  return `${whole}.${String(fils - whole * 100).padStart(2, "0")}`;
}

/** Fils to dirhams for a sum already known to be a valid amount. */
export function marketingMoneyFrom(fils: number): string {
  return marketingMoneyOf(fils) ?? "0.00";
}

const Campaign = z.looseObject({
  id: MarketingId,
  total: Money,
  totalEnforced: z.boolean(),
  platform: z.string().optional(),
});
const Stored = z.looseObject({
  id: MarketingId,
  amount: Money.optional(),
  state: MarketingActionState,
  campaign: MarketingId.optional(),
  item: z.looseObject({ type: z.string(), id: z.string() }).optional(),
  payload: z.looseObject({ type: MarketingActionPayloadType }).optional(),
  platform: z.string().optional(),
  newTotal: Money.optional(),
});
/** The facts of the period, parsed at every door that takes them. */
export const MarketingSpendFactsShape = z.object({
  budget: Money,
  period: MarketingPeriod.optional(),
  campaigns: z.array(Campaign),
  actions: z.array(Stored),
  entries: z.array(MarketingSpendEntry).optional(),
});
const Judged = Stored.partial({ state: true });
const Input = MarketingSpendFactsShape.extend({
  amount: Money.optional(),
  action: Judged.optional(),
  self: MarketingId.optional(),
}).refine((i) => (i.amount === undefined) !== (i.action === undefined),
{ message: "the amount or the action, not both" });

/** What the check reads: the paid action and what is committed.
 * `campaigns` are `MarketingPlatformCampaign` records and `actions`
 * are stored `MarketingAction` records (extra fields are ignored); an
 * action's `campaign` is its `item` when that is a campaign.
 *
 * The host passes, for the period's boosting budget, and so that
 * nothing is counted twice or left out:
 * - `campaigns`: every campaign created in the period, with its total
 *   and whether the platform enforces it. An enforced total counts in
 *   full, once, whatever was spent inside it.
 * - `actions`: every action of the period that spends (the one being
 *   checked is named in `self` and left out). An OPEN one (stored, held,
 *   leased, awaiting-holder) counts what it adds: a create or a boost its
 *   `amount`; an activate, a pause or an update acting on an enforced
 *   campaign (its `item`) nothing; a raise of an enforced campaign's
 *   total (`newTotal` given) the difference, never below zero. A `done`
 *   action counts its `amount` unless it names an enforced campaign (or
 *   one with `entries`): the total carries it. A done creating action
 *   that names no campaign is matched one to one with an enforced
 *   campaign of the same platform and the same total that no action
 *   names; the money then counts once, in the total. With no such
 *   match it counts its amount as well as any campaign total: the
 *   stricter count, since it cannot be decided safely which campaign it
 *   made. Cancelled (expired), failed and refused actions count nothing;
 *   a held one counts until it is cancelled.
 * - `entries`: the period's spend entries (all of one `period`) for
 *   campaigns that are not enforced above; they count at their
 *   dirhams. Entries of an enforced campaign are not counted again. */
export type MarketingSpendInput = z.input<typeof Input>;

/** The facts of the period that a paid decision carries: the input
 * of the spend check without the action's own amount and id. */
export type MarketingSpendFacts =
  Omit<MarketingSpendInput, "amount" | "self">;

/** Allowed: what is committed and what remains after this action. */
export type MarketingSpendAnswer =
  | { ok: true; committed: string; remaining: string }
  | (MarketingRefusal<MarketingSpendCode> & { remaining: string });

type Parsed = z.infer<typeof Input>;
/** Open: still to be carried out, so still to spend. A cancelled (or
 * expired), failed or refused action counts nothing; a held one counts
 * until it is cancelled. */
const OPEN = ["stored", "held", "leased", "awaiting-holder"];

function enforcedTotals(i: { campaigns: Parsed["campaigns"] }):
  Map<string, number> {
  const totals = new Map<string, number>();
  for (const c of i.campaigns) {
    if (!c.totalEnforced) continue;
    const t = marketingFilsOf(c.total);
    totals.set(c.id, Math.max(totals.get(c.id) ?? 0, t));
  }
  return totals;
}

type Campaigns = ReturnType<typeof enforcedTotals>;
type Action = z.infer<typeof Stored>;
const campaignOf = (a: Action) => a.campaign
  ?? (a.item?.type === "campaign" ? a.item.id : undefined);

/** What an open action adds: an activate, a pause or an update (no new
 * total) inside an enforced campaign adds nothing, a raise adds the
 * difference to the enforced total (never below zero; with no `newTotal`
 * its `amount`), anything else adds its `amount`. */
function openFils(a: Action, enforced: Campaigns): number {
  const amount = a.amount === undefined ? 0 : marketingFilsOf(a.amount);
  const type = a.payload?.type;
  const camp = campaignOf(a);
  const total = camp === undefined ? undefined : enforced.get(camp);
  if (type === undefined || total === undefined) return amount;
  if (type === "raise-campaign-total") {
    return a.newTotal === undefined ? amount
      : Math.max(0, marketingFilsOf(a.newTotal) - total);
  }
  const op = MARKETING_PAYLOAD_OPERATION[type];
  return op === "activate" || op === "pause" || op === "updateCampaign"
    ? 0 : amount;
}

const AddsInput = z.object({
  action: Judged,
  campaigns: z.array(Campaign),
  actions: z.array(Stored).optional(),
});

/** The money one action adds to the period's spend, as dirhams, by the
 * same rule that counts the open actions of the facts: its `payload`
 * type, its `item` or `campaign`, and for a raise its `newTotal`
 * (taken from the facts' entry for the same action when the action
 * itself carries none). Null when the input is not valid. */
export function marketingSpendAdds(input: {
  action: unknown; campaigns: unknown; actions?: unknown;
}): string | null {
  const p = AddsInput.safeParse(input);
  if (!p.success) return null;
  const enforced = enforcedTotals({ campaigns: p.data.campaigns } as Parsed);
  const theirs = p.data.actions?.find((x) => x.id === p.data.action.id);
  const a = { ...p.data.action, newTotal: p.data.action.newTotal
    ?? theirs?.newTotal } as Action;
  return marketingMoneyFrom(openFils(a, enforced));
}

/** Done creating actions that name no campaign are matched one to one
 * with enforced campaigns of the same platform and the same total not
 * yet claimed: their money is then in that total. */
function claimedByDone(i: Parsed, ids: Set<string>): Set<string> {
  const claimed = new Set<string>(i.actions.flatMap((a) => {
    const c = campaignOf(a);
    return c !== undefined && ids.has(c) ? [c] : [];
  }));
  const free = i.campaigns.filter((c) => c.totalEnforced
    && !claimed.has(c.id));
  const matched = new Set<string>();
  for (const a of i.actions) {
    if (a.state !== "done" || a.payload?.type !== "campaign"
      || campaignOf(a) !== undefined || a.amount === undefined) continue;
    const hit = free.find((c) => !matched.has(c.id) && c.platform
      !== undefined && c.platform === a.platform && c.total === a.amount);
    if (hit) matched.add(a.id);
    if (hit) free.splice(free.indexOf(hit), 1);
  }
  return matched;
}

function actionFils(i: Parsed, enforced: Campaigns): number {
  const reported = new Set((i.entries ?? []).map((e) => e.campaign));
  const absorbed = claimedByDone(i, new Set(enforced.keys()));
  const seen = new Set<string>();
  let sum = 0;
  for (const a of i.actions) {
    if (a.id === i.self || seen.has(a.id)) continue;
    seen.add(a.id);
    const camp = campaignOf(a);
    const inside = camp !== undefined
      && (enforced.has(camp) || reported.has(camp));
    if (OPEN.includes(a.state)) sum += openFils(a, enforced);
    else if (a.state === "done" && a.amount !== undefined && !inside
      && !absorbed.has(a.id)) sum += marketingFilsOf(a.amount);
  }
  return sum;
}

function committedFils(i: Parsed): number {
  const enforced = enforcedTotals(i);
  const totals = [...enforced.values()].reduce((a, b) => a + b, 0);
  const reported = (i.entries ?? []).filter((e) => !enforced.has(e.campaign))
    .reduce((n, e) => n + marketingFilsOf(e.aed), 0);
  return totals + actionFils(i, enforced) + reported;
}

const bad = (message: string) => ({ ...marketingRefuse(
  "invalid-request" as const, message), remaining: "0.00" });

/** Allows a paid action only while the committed money stays in budget. */
export function marketingSpendCheck(input: MarketingSpendInput):
  MarketingSpendAnswer {
  const p = Input.safeParse(input);
  if (!p.success) return bad("The spend request is not valid.");
  const wrong = (p.data.entries ?? []).some((e) =>
    e.period !== p.data.period);
  if (wrong) return bad("A spend entry is of another period.");
  const judged = p.data.action === undefined ? undefined
    : marketingSpendAdds({ action: p.data.action,
      campaigns: p.data.campaigns, actions: p.data.actions });
  const amount = judged ?? p.data.amount ?? "0.00";
  p.data.self ??= p.data.action?.id;
  const committed = committedFils(p.data);
  const left = marketingFilsOf(p.data.budget) - committed;
  const after = left - marketingFilsOf(amount);
  if (after < 0) {
    return { ...marketingRefuse("above-budget" as const,
      "The amount would take the spend past the boosting budget."),
    remaining: marketingMoneyFrom(Math.max(0, left)) };
  }
  return { ok: true, committed: marketingMoneyFrom(committed),
    remaining: marketingMoneyFrom(after) };
}
