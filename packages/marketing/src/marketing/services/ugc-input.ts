// What the UGC methods take (LEDGER 4nq). Free text gets the card rule;
// every other field has a shape of its own.
import { MarketingClientId, marketingLooksLikeCardNumber }
  from "@payroll/contract";
import { z } from "zod";
import { MARKETING_CARD_ISSUE } from "./input";

const free = (max: number) => z.string().min(1).max(max)
  .refine((v) => !marketingLooksLikeCardNumber(v),
    { message: MARKETING_CARD_ISSUE });
const id = z.uuid();
const token = z.string().regex(/^[A-Za-z0-9][A-Za-z0-9_.:-]{0,119}$/);
const cardRef = z.string().regex(/^[A-Za-z][A-Za-z0-9_-]{3,79}$/);
const money = z.string().regex(/^\d{1,9}\.\d{2}$/);
const creator = z.string().regex(/^[A-Za-z0-9][A-Za-z0-9_.-]{1,79}$/);
const client = MarketingClientId;

/** The client owner posts a request. Free: criteria. */
export const MarketingUgcPostIn = z.object({
  session: token, client, id, cardRef, criteria: free(2000),
  amount: money, deadlineDays: z.number().int().min(1).max(30),
});
/** The operator records a creator's acceptance. Free: none. */
export const MarketingUgcAcceptIn = z.object({
  session: token, client, request: id, creator });
/** The clock's sweep of one request, and the check for a silent
 * creator. Free: none. */
export const MarketingUgcSweepIn = z.object({ client, request: id });
