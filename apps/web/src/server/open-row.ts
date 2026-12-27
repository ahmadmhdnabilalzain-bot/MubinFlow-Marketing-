// What "open" means for a row: the one rule the team's list and the
// overview's count share.
import type { MarketingAlarm } from "@payroll/contract";

export const isOpenRow = (a: MarketingAlarm) =>
  a.closedAt === undefined && a.answer === undefined;
