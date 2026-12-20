// Where a support entry goes (LEDGER 4rd, 4rm): each matter is handled
// by the senior agent the org chart names for it, and passes to the
// next senior seat when that one doubts or disagrees. No person is
// ever the seat.
// TODO(W-P): replace this small map with the approvals-by-matter chart
// when W-P's work lands on this base; the seats below are the org's own
// agent ids and a test holds each one to org/org.json.
import type { MarketingSupportTopic } from "@payroll/contract";

export type MarketingSupportRoute = { seat: string; escalatesTo: string };

export const MARKETING_SUPPORT_ROUTES:
Record<MarketingSupportTopic, MarketingSupportRoute> = {
  complaint: { seat: "quality-reviewer", escalatesTo: "operations-manager" },
  payment: { seat: "costing-analyst", escalatesTo: "operations-manager" },
  delivery: { seat: "web-developer", escalatesTo: "operations-manager" },
  account: { seat: "account-manager", escalatesTo: "managing-director" },
  other: { seat: "account-manager", escalatesTo: "managing-director" },
};

/** The seat for a topic. */
export const marketingSupportRoute = (t: MarketingSupportTopic):
MarketingSupportRoute => MARKETING_SUPPORT_ROUTES[t];
