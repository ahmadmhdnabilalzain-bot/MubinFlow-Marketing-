// Field kinds shared by the reach-stage artifacts (unit b5).
import { z } from "zod";
import { boundedText } from "./marketing-bounds";

/** Who answers a message: the handler words of the response matrix. */
export const MarketingReplyHandler = z.enum([
  "machine",
  "machine-drafts-and-i-send",
  "me",
  "client-contact",
  "account-manager",
]);

/** Who handled an item of the engagement log. */
export const MarketingEngagementHandler = z.enum([
  "machine", "me", "client", "account-manager",
]);

/** A row whose first key is a log id; the id is the join key. */
export const MarketingLogId = boundedText(1, 60, "id");

/** Whether a string holds Arabic script. */
export const marketingHasArabic = (s: string) => /[؀-ۿ]/.test(s);
