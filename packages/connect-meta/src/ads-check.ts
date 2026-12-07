// The checks made before a write that can spend: the caller's own
// limit (no request is made for it) and the account's own spending
// limit and minimum (read first). Every refusal says what and why.
import { marketingRefuse } from "@payroll/marketing/marketing";
import type { Acct } from "./ads-account";
import { cents } from "./ads-money";

const refuse = (m: string) => marketingRefuse("invalid-input", m);

/** The caller's limit: the budget and the total may not pass it. */
export function overLimit(limit: string, budget: string, total: string) {
  if (cents(budget) > cents(limit)) return refuse(
    "the budget is above the limit the caller passed");
  if (cents(total) > cents(limit)) return refuse(
    "the total is above the limit the caller passed");
  return undefined;
}

/** The account's own limit and daily minimum, read from the account.
 * `forDay` is true when the budget is a daily one. */
export function overAccount(a: Acct, budgetMinor: number,
  totalMinor: number, forDay: boolean) {
  if (a.status !== 1) return refuse("the ad account is not active "
    + `(status ${a.status})`);
  if (a.capMinor > 0 && totalMinor > Math.max(0, a.capMinor
    - a.spentMinor)) return refuse("the total is above what the "
    + "account's own spending limit leaves");
  if (forDay && a.minDailyMinor !== undefined
    && budgetMinor < a.minDailyMinor) return refuse(
    "the daily budget is below the account's minimum daily budget");
  if (budgetMinor > totalMinor) return refuse(
    "the budget is above the total");
  return undefined;
}
