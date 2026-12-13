import { MARKETING_ACTION_CLASSES } from "@payroll/contract";
import type { MarketingAgentId } from "@payroll/contract";

type Entry = { producer: MarketingAgentId;
  consumers: "all" | readonly string[] };

/** True when the agent owns a shown-to-client class in the product. */
export const marketingOwnsShown = (agent: string): boolean =>
  MARKETING_ACTION_CLASSES.some((k) => k.owner === agent
    && k.kind === "shown-to-client" && k.inProduct);

/** The agent that shows a document to the client: its producer, where
 * it owns a shown class; else the account manager, for a document it
 * consumes whose producer owns none (makers never show the client
 * anything); else no one. */
export function marketingShowerOf(e: Entry): MarketingAgentId | null {
  if (marketingOwnsShown(e.producer)) return e.producer;
  const am = "account-manager" as const;
  const consumes = e.consumers === "all" || e.consumers.includes(am);
  return consumes && e.producer !== am && marketingOwnsShown(am) ? am : null;
}
