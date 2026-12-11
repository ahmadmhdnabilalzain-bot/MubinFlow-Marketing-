// The pre-publish gate over a period's slots: each is clear or held
// back with its findings. Nothing here sends or posts anything.
import type {
  MarketingPrepublishResult, MarketingPrepublishSizing,
  MarketingPrepublishSlot,
} from "@payroll/contract";
import {
  altFindings, labelFindings, markFindings, sizingFindings,
} from "./prepublish-check";

/** Check every slot of one period against the plan's sizing. */
export function marketingPrepublishCheck(
  slots: MarketingPrepublishSlot[], sizing: MarketingPrepublishSizing,
): MarketingPrepublishResult[] {
  return slots.map((s) => {
    const findings = [...labelFindings(s), ...altFindings(s),
      ...sizingFindings(s, sizing, slots.length), ...markFindings(s)];
    return { slot: s.id, clear: findings.length === 0, findings,
      basis: "within the rules we hold" as const };
  });
}

/** The time the final check is due: 30 minutes before release. */
export const marketingMarkDueAt = (dueAt: string): string =>
  new Date(Date.parse(dueAt) - 30 * 60_000).toISOString();
