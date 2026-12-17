// The order: every sale has an id (LEDGER 4lt). A job or a package is
// one order (4nr: there is no monthly plan); the older sign-up order
// still takes the client and the month as its id, and the study fee
// and every other sale have an id of their own. Payment, the
// invoice, each cost entry and each metered call (LEDGER 4la) carry it,
// so the margin is known per order.
import { z } from "zod";

/** The id of an order: a lower-case slug, as the host names it. */
export const MarketingOrderId = z.string()
  .regex(/^[a-z0-9][a-z0-9-]{1,98}$/);
export type MarketingOrderId = z.infer<typeof MarketingOrderId>;

/** The sign-up order of a client for one month, "2026-12" (the older
 * shape, left to be replaced by a per-package id). */
export const marketingMonthOrderId = (client: string, month: string):
  string => `${client}-${month}`;

/** What a cost line is for, in the margin of an order. */
export const MarketingCostKind = z.enum([
  "models", "pictures", "video", "voice", "hosting", "other",
]);
export type MarketingCostKind = z.infer<typeof MarketingCostKind>;
