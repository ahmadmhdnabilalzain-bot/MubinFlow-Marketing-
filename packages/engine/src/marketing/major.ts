import { MARKETING_RULES } from "@payroll/contract";

/** What makes a strategy major (all five of the rule's reasons). */
export type MarketingMajorFacts = {
  firstStrategy: boolean;
  changesPositioning: boolean;
  budgetChange: number;
  regulatedSector: boolean;
  largestAccount: boolean;
};

/** The share of budget change at which a strategy is major. */
export const MARKETING_BUDGET_SHARE = 0.25;

/** The number of reasons the data lists: a test checks it. */
export const MARKETING_MAJOR_REASONS = MARKETING_RULES.majorStrategy.any.length;

/** True when any of the five reasons for a major strategy holds. */
export function marketingIsMajor(f: MarketingMajorFacts): boolean {
  try {
    return f.firstStrategy
      || f.changesPositioning
      || Math.abs(f.budgetChange) >= MARKETING_BUDGET_SHARE
      || f.regulatedSector
      || f.largestAccount;
  } catch {
    return true;
  }
}
