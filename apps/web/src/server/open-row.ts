// What "open" means for a row: the one rule the team's list and the
// overview's count share.
import type { MarketingAlarm } from "@payroll/contract";

// a held piece answered "stop" is answered and still held: it stays listed
const stopped = (a: MarketingAlarm) => a.subject.startsWith("list ")
  && ["stop", "do-not-send"].includes(a.answer?.reply?.do ?? "");

export const isOpenRow = (a: MarketingAlarm) =>
  a.closedAt === undefined && (a.answer === undefined || stopped(a));
