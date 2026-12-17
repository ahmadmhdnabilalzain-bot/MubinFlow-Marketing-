// The order: every sale has an id (LEDGER 4lt). A job or a package is
// one order (4nr: there is no monthly plan); the older sign-up order
// takes the client and its period as its id, and the study fee
// and every other sale have an id of their own. Payment, the
// invoice, each cost entry and each metered call (LEDGER 4la) carry it,
// so the margin is known per order.
import { z } from "zod";
import {
  marketingPeriodKey, type MarketingPlanPeriod,
} from "./marketing-period";

/** The id of an order: a lower-case slug, as the host names it. */
export const MarketingOrderId = z.string()
  .regex(/^[a-z0-9][a-z0-9-]{1,98}$/);
export type MarketingOrderId = z.infer<typeof MarketingOrderId>;

/** The sign-up order of a client for one period (4nr): the client and
 * the period's key, "sample-cafe-2026-12-20-45d". There is no id by
 * month. */
export const marketingPeriodOrderId = (client: string,
  period: MarketingPlanPeriod): string =>
  `${client}-${marketingPeriodKey(period)}`;

/** What a cost line is for, in the margin of an order. */
export const MarketingCostKind = z.enum([
  "models", "pictures", "video", "voice", "hosting", "other",
]);
export type MarketingCostKind = z.infer<typeof MarketingCostKind>;
