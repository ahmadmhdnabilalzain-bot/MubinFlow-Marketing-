import { z } from "zod";
import {
  Id,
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

/** Dirhams as a string to whole fils: "12.34" is 1234. */
export function marketingFils(money: string): number {
  return Number(money.replace(".", ""));
}

/** Whole fils to dirhams as a string: 1234 is "12.34". */
export function marketingMoneyOf(fils: number): string {
  const whole = Math.floor(fils / 100);
  return `${whole}.${String(fils - whole * 100).padStart(2, "0")}`;
}

const Campaign = z.looseObject({
  id: Id,
  total: Money,
  totalEnforced: z.boolean(),
});
const Stored = z.looseObject({
  id: Id,
  amount: Money.optional(),
  state: MarketingActionState,
  campaign: Id.optional(),
  item: z.looseObject({ type: z.string(), id: z.string() }).optional(),
});
const Input = z.strictObject({
  amount: Money,
  budget: Money,
  period: MarketingPeriod.optional(),
  campaigns: z.array(Campaign),
  actions: z.array(Stored),
  entries: z.array(MarketingSpendEntry).optional(),
  self: Id.optional(),
});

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
 * - `actions`: every action of the period that spends: stored, held
 *   or leased ones count at their amount (the one being checked is
 *   named in `self` and left out). A `done` action counts at its
 *   amount unless its `campaign` is an enforced campaign above (its
 *   spend is inside that total) or the platform reported spend for
 *   that campaign in `entries`. Failed, refused and cancelled ones
 *   count nothing. Give an action its `campaign` when it spent inside
 *   one.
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
const OPEN = ["stored", "held", "leased"];

function enforcedTotals(i: Parsed): Map<string, number> {
  const totals = new Map<string, number>();
  for (const c of i.campaigns) {
    if (!c.totalEnforced) continue;
    const t = marketingFils(c.total);
    totals.set(c.id, Math.max(totals.get(c.id) ?? 0, t));
  }
  return totals;
}

function actionFils(i: Parsed, enforced: Map<string, number>): number {
  const reported = new Set((i.entries ?? []).map((e) => e.campaign));
  const seen = new Set<string>();
  let sum = 0;
  for (const a of i.actions) {
    if (a.id === i.self || seen.has(a.id)) continue;
    seen.add(a.id);
    const camp = a.campaign
      ?? (a.item?.type === "campaign" ? a.item.id : undefined);
    const inside = camp !== undefined
      && (enforced.has(camp) || reported.has(camp));
    if (a.amount !== undefined && (OPEN.includes(a.state)
      || (a.state === "done" && !inside))) {
      sum += marketingFils(a.amount);
    }
  }
  return sum;
}

function committedFils(i: Parsed): number {
  const enforced = enforcedTotals(i);
  const totals = [...enforced.values()].reduce((a, b) => a + b, 0);
  const reported = (i.entries ?? []).filter((e) => !enforced.has(e.campaign))
    .reduce((n, e) => n + marketingFils(e.aed), 0);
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
  const committed = committedFils(p.data);
  const left = marketingFils(p.data.budget) - committed;
  const after = left - marketingFils(p.data.amount);
  if (after < 0) {
    return { ...marketingRefuse("above-budget" as const,
      "The amount would take the spend past the boosting budget."),
    remaining: marketingMoneyOf(Math.max(0, left)) };
  }
  return { ok: true, committed: marketingMoneyOf(committed),
    remaining: marketingMoneyOf(after) };
}
