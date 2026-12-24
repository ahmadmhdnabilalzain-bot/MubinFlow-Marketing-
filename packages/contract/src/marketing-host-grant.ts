// The ways a client's domain can be connected (LEDGER 4mb), simplest
// first. We hold no access to their DNS or host (4rz): there is no
// grant record, only the route the client takes themselves.
import { z } from "zod";

export const MARKETING_GRANT_METHODS = ["domain-connect", "oauth",
  "scoped-token", "delegate-invite", "manual-steps"] as const;
export const MarketingGrantMethod = z.enum(MARKETING_GRANT_METHODS);
export type MarketingGrantMethod = z.infer<typeof MarketingGrantMethod>;
