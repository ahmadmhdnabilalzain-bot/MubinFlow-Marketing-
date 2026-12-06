// What the switches take.
import {
  MarketingClientId, marketingData, marketingLooksLikeCardNumber,
} from "@payroll/contract";
import { z } from "zod";
import { MARKETING_CARD_ISSUE } from "./input";

const session = z.string().regex(/^[A-Za-z0-9][A-Za-z0-9_.:-]{0,119}$/);
const client = MarketingClientId;

/** The review switch. */
export const MarketingReviewIn = z.strictObject({
  session, client, review: z.enum(["on", "off"]) });
/** A pause. Free: reason. */
export const MarketingPauseIn = z.strictObject({ session, client,
  reason: marketingData(300)
    .refine((v) => !marketingLooksLikeCardNumber(v),
      { message: MARKETING_CARD_ISSUE }) });
/** A resume. */
export const MarketingResumeIn = z.strictObject({ session, client });
/** The replies setting. */
export const MarketingRepliesIn = z.strictObject({
  session, client, replies: z.enum(["client", "agents"]) });
/** The Arabic check setting. */
export const MarketingArabicIn = z.strictObject({
  session, client, arabicCheck: z.boolean() });
