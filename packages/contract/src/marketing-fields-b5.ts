// Field kinds shared by the reach-stage artifacts (unit b5).
import { z } from "zod";
import { text } from "./primitives";
import { MarketingMeasure } from "./marketing-fields";

/** A moment as YYYY-MM-DD HH:MM in Gulf Standard Time. */
export const MarketingGstTime = z.string().regex(new RegExp(
  "^\\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\\d|3[01]) ([01]\\d|2[0-3]):[0-5]\\d$"));

/** A clock time as HH:MM. */
export const MarketingClock = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/);

/** A measure in a unit the shared unit list lacks (minutes, slides). */
export const MarketingLooseMeasure = z.strictObject({
  value: z.number(),
  unit: text(1, 40),
});
export type MarketingLooseMeasure = z.infer<typeof MarketingLooseMeasure>;

/** A whole, non-negative count: `{ value, unit: "count" }`. */
export const MarketingCount = MarketingMeasure.refine(
  (m) => m.unit === "count" && Number.isInteger(m.value) && m.value >= 0,
  { message: "a count is a whole number from 0", path: ["value"] });

/** Who answers a message: the handler words of the response matrix. */
export const MarketingReplyHandler = z.enum([
  "machine",
  "machine-drafts-and-i-send",
  "me",
  "client-contact",
  "account-manager",
]);

/** A row whose first key is a log id; the id is the join key. */
export const MarketingLogId = text(1, 60);

/** Whether a string holds Arabic script. */
export const marketingHasArabic = (s: string) => /[؀-ۿ]/.test(s);
