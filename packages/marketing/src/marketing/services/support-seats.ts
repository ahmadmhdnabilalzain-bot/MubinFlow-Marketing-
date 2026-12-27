// Where a support entry goes (LEDGER 4rd, 4rm): each matter is settled
// by the senior agent org/approvals.json names for it, and passes to
// the seat above when that one cannot settle it. No person is a seat.
// A test holds every row to org/approvals.json and org/org.json.
import type { MarketingSupportTopic } from "@payroll/contract";

export type MarketingSupportRoute = { matter: string; seat: string;
  escalatesTo: string | null };

export const MARKETING_SUPPORT_ROUTES:
Record<MarketingSupportTopic, MarketingSupportRoute> = {
  complaint: { matter: "client-comms", seat: "account-manager",
    escalatesTo: "managing-director" },
  payment: { matter: "money-scope", seat: "managing-director",
    escalatesTo: null },
  delivery: { matter: "build-qa", seat: "operations-manager",
    escalatesTo: "managing-director" },
  account: { matter: "client-comms", seat: "account-manager",
    escalatesTo: "managing-director" },
  other: { matter: "client-comms", seat: "account-manager",
    escalatesTo: "managing-director" },
};

/** The route for a topic. */
export const marketingSupportRoute = (t: MarketingSupportTopic):
MarketingSupportRoute => MARKETING_SUPPORT_ROUTES[t];

/** Who reads and passes the first seat's own words: never that seat. The
 * seat above it; for the top seat, the account manager. */
export const marketingSupportReader = (e: { seat: string;
  escalatesTo: string | null }): string =>
  e.escalatesTo ?? (e.seat === "account-manager"
    ? "managing-director" : "account-manager");
