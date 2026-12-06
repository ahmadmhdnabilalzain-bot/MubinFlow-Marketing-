import { z } from "zod";
import {
  Id,
  MarketingActionState,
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

const Campaign = z.strictObject({
  id: Id,
  total: Money,
  totalEnforced: z.boolean(),
});
const Stored = z.strictObject({
  id: Id,
  amount: Money,
  state: MarketingActionState,
});
const Input = z.strictObject({
  amount: Money,
  budget: Money,
  campaigns: z.array(Campaign),
  actions: z.array(Stored),
  self: Id.optional(),
});

/** What the check reads: the paid action and what is committed. */
export type MarketingSpendInput = z.input<typeof Input>;

/** Allowed: what is committed and what remains after this action. */
export type MarketingSpendAnswer =
  | { ok: true; committed: string; remaining: string }
  | (MarketingRefusal<MarketingSpendCode> & { remaining: string });

const OPEN = ["stored", "held", "leased"];

function committedFils(i: z.infer<typeof Input>): number {
  const totals = new Map<string, number>();
  for (const c of i.campaigns) {
    if (!c.totalEnforced) continue;
    const t = marketingFils(c.total);
    totals.set(c.id, Math.max(totals.get(c.id) ?? 0, t));
  }
  const seen = new Set<string>();
  let sum = [...totals.values()].reduce((a, b) => a + b, 0);
  for (const a of i.actions) {
    if (!OPEN.includes(a.state) || a.id === i.self || seen.has(a.id)) {
      continue;
    }
    seen.add(a.id);
    sum += marketingFils(a.amount);
  }
  return sum;
}

/** Allows a paid action only while the committed money stays in budget. */
export function marketingSpendCheck(input: MarketingSpendInput):
  MarketingSpendAnswer {
  const p = Input.safeParse(input);
  if (!p.success) {
    return { ...marketingRefuse("invalid-request" as const,
      "The spend request is not valid."), remaining: "0.00" };
  }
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
