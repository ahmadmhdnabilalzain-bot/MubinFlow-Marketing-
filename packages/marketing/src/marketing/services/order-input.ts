// What the service-order methods take (LEDGER 4dw, 4ea). Free text
// gets the card rule; every other field has a shape of its own.
import { marketingLooksLikeCardNumber, MarketingClientId,
  MarketingServiceRoute } from "@payroll/contract";
import { z } from "zod";
import { MARKETING_CARD_ISSUE } from "./input";

const free = (max: number) => z.string().min(1).max(max)
  .refine((v) => !marketingLooksLikeCardNumber(v),
    { message: MARKETING_CARD_ISSUE });
const id = z.uuid();
const token = z.string().regex(/^[A-Za-z0-9][A-Za-z0-9_.:-]{0,119}$/);
const cardRef = z.string().regex(/^[A-Za-z][A-Za-z0-9_-]{3,79}$/);
const money = z.string().regex(/^\d{1,9}\.\d{2}$/);
const micros = z.number().int().min(0).max(Number.MAX_SAFE_INTEGER);
const hash = z.string().regex(/^[0-9a-f]{64}$/);
const date = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);
const client = MarketingClientId;

/** An estimate from an inquiry. Free: inquiry, scope text, labels. */
export const MarketingOrderEstimateIn = z.object({
  session: token, client, id, route: MarketingServiceRoute,
  inquiry: free(200),
  scope: z.record(z.string(), z.union([free(200), z.number(),
    z.array(free(200)).max(60)])),
  sheet: z.object({ workMicros: micros, roundMicros: micros,
    sheetDate: date,
    lines: z.array(z.object({ label: free(80),
      count: z.number().int().min(1).max(1000) })).min(1).max(60) }),
});
/** The client owner pays an estimate in full. Free: none. */
export const MarketingOrderPayIn = z.object({
  session: token, client, id, cardRef,
  expectedPrice: money, termsAccepted: z.boolean(), termsHash: hash,
});
/** A change order is quoted. Free: reason. */
export const MarketingOrderQuoteIn = z.object({
  session: token, client, order: id, id, reason: free(300),
  /** Our cost of the work: shown with the margin, never the price. */
  workMicros: micros,
  /** The owner's price in whole fils. Missing or 0: no price (4ml). */
  priceFils: z.number().int().min(0).max(Number.MAX_SAFE_INTEGER)
    .optional(),
});
/** A quoted change order is paid. Free: none. */
export const MarketingOrderChangeIn = z.object({
  session: token, client, order: id, id, cardRef, expectedPrice: money,
});
/** Revision feedback to check. Free: target, change. */
export const MarketingOrderRevisionIn = z.object({
  session: token, client, order: id,
  delivered: z.array(token).min(1).max(100),
  points: z.array(z.object({ target: token, change: free(300),
    kind: z.enum(["fix", "new-direction"]).optional() })).max(40),
});
/** The operator moves an order along. Free: none. */
export const MarketingOrderMoveIn = z.object({
  session: token, client, order: id,
  to: z.enum(["working", "delivered", "closed"]),
});
