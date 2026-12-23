import { marketingDaysBetween, marketingPeriodOf } from "@payroll/contract";
import {
  marketingFilsToMoney, marketingMoneyToFils, marketingSignedMoney,
} from "./plan-size";
import { marketingChargeCounts } from "./billing-rules";
import { marketingRefuse } from "./common";
import type { MarketingRefusal } from "./common";

/** Why a money view refused. */
export const MARKETING_MONEY_VIEW_CODES = [
  "bad-money", "bad-rate", "bad-date", "bad-state", "too-large",
] as const;
export type MarketingMoneyViewCode =
  (typeof MARKETING_MONEY_VIEW_CODES)[number];
type Refused = MarketingRefusal<MarketingMoneyViewCode>;

const PERCENT = /^(\d{1,3})(?:\.(\d{1,4}))?$/;
const ONE = 1_000_000n;
const bad = (m: string): Refused => marketingRefuse("bad-money", m);

/** An invoice's net, tax and gross: the gross is what was charged, the
 * tax is what is left after the net, and the three add up to the fil. */
export function marketingInvoiceSplit(input: {
  gross: string; tax?: { rate: string };
}): { ok: true; net: string; gross: string; tax?: { amount: string } }
  | Refused {
  const g = marketingMoneyToFils(input.gross);
  if (g === null) return bad("The gross is not an amount.");
  if (!input.tax) return { ok: true, net: input.gross, gross: input.gross };
  const m = PERCENT.exec(input.tax.rate);
  if (!m || Number(input.tax.rate) > 100) {
    return marketingRefuse("bad-rate", "The tax rate is not a percentage.");
  }
  const r4 = BigInt(m[1]!) * 10_000n + BigInt((m[2] ?? "").padEnd(4, "0"));
  const den = ONE + r4;
  const netFils = Number((BigInt(g) * 2n * ONE + den) / (2n * den));
  return { ok: true, net: marketingFilsToMoney(netFils)!,
    gross: input.gross,
    tax: { amount: marketingFilsToMoney(g - netFils)! } };
}

/** One charge as the period sees it. */
export type MarketingPositionCharge = {
  amount: string; state: "pending" | "succeeded" | "failed";
};

function total(xs: readonly string[]): number | null {
  let sum = 0;
  for (const x of xs) {
    const f = marketingMoneyToFils(x);
    if (f === null) return null;
    sum += f;
  }
  return Number.isSafeInteger(sum) ? sum : null;
}

/** The period. It guarantees one sum: charged = spent + reserved + left,
 * where charged is what was charged (nothing is given back), spent is the price
 * of pieces delivered, reserved the price of open pieces, and left may
 * be negative. Owed (the price of dropped pieces) is shown apart and is
 * not taken from left, so the money it stands for stays inside left. */
export function marketingPeriodPosition(input: {
  charges: readonly MarketingPositionCharge[];
  delivered: readonly string[]; open: readonly string[];
  dropped: readonly string[];
}): { ok: true; charged: string; spent: string; reserved: string;
  owed: string; left: string } | Refused {
  let charged = 0;
  for (const c of input.charges) {
    const a = marketingMoneyToFils(c.amount);
    if (a === null) return bad("A charge is not an amount.");
    if (marketingChargeCounts(c.state)) charged += a;
  }
  const spent = total(input.delivered), reserved = total(input.open);
  const owed = total(input.dropped);
  if (spent === null || reserved === null || owed === null) {
    return bad("A price is not an amount.");
  }
  const left = marketingSignedMoney(charged - spent - reserved);
  if (left === null) return marketingRefuse("too-large", "Too large.");
  return { ok: true, charged: marketingFilsToMoney(charged) ?? "0.00",
    spent: marketingFilsToMoney(spent) ?? "0.00",
    reserved: marketingFilsToMoney(reserved) ?? "0.00",
    owed: marketingFilsToMoney(owed) ?? "0.00", left };
}

/** A job of a piece, with when it was made and, when known, the kind of
 * the step it ran. */
export type MarketingSettleJob = { state: string; createdAt: string;
  stepKind?: string | undefined };

/** The kinds of step that cost nothing and are never paid attempts: a
 * job of one never decides whether a piece is finished. */
export const MARKETING_FREE_STEP_KINDS: readonly string[] = ["render"];

/** Whether a piece may be settled: none of its jobs is queued or
 * running, and it is dropped or its last job was accepted. A job of a
 * free step (a render) is not counted: it ends `succeeded`, not
 * `accepted`, and is no attempt that was paid for. */
export function marketingReadyToSettle(input: {
  state: string; jobs: readonly MarketingSettleJob[];
}): { ok: true; ready: boolean; reason: "job-running" | "dropped"
  | "accepted" | "not-finished" } | Refused {
  if (typeof input.state !== "string") {
    return marketingRefuse("bad-state", "The piece has no state.");
  }
  if (input.jobs.some((j) => j.state === "queued"
    || j.state === "running")) {
    return { ok: true, ready: false, reason: "job-running" };
  }
  if (input.state === "dropped") {
    return { ok: true, ready: true, reason: "dropped" };
  }
  const paid = input.jobs.filter((j) => j.stepKind === undefined
    || !MARKETING_FREE_STEP_KINDS.includes(j.stepKind));
  const last = [...paid].sort((a, b) =>
    a.createdAt.localeCompare(b.createdAt)).pop();
  return last?.state === "accepted"
    ? { ok: true, ready: true, reason: "accepted" }
    : { ok: true, ready: false, reason: "not-finished" };
}

/** Whole days from a date to the last day of a period (its key,
 * "2026-12-20-45d"); negative once the period is over. */
export function marketingDaysLeft(input: { date: string; period: string }):
  { ok: true; days: number } | Refused {
  const p = marketingPeriodOf(input.period);
  const d = /^(\d{4})-(\d{2})-(\d{2})$/.exec(input.date);
  const at = d && Date.parse(input.date);
  // Date.parse rolls "2026-02-30" over to March: only a date that
  // survives the round trip is on the calendar
  if (!p || !d || at === null || Number.isNaN(at)
    || new Date(at as number).toISOString().slice(0, 10) !== input.date) {
    return marketingRefuse("bad-date", "A date or a period is not valid.");
  }
  return { ok: true, days: marketingDaysBetween(input.date, p.end) };
}

/** The sum of amounts, to the fil. */
export function marketingSumMoney(amounts: readonly string[]):
  { ok: true; sum: string } | Refused {
  const t = total(amounts);
  const m = t === null ? null : marketingFilsToMoney(t);
  return m === null ? bad("An amount is not valid or the sum is too large.")
    : { ok: true, sum: m };
}
