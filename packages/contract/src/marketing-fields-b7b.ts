// Field kinds shared by the artifacts of unit b7b.
import { z } from "zod";
import { text } from "./primitives";

/** A date and time of day, YYYY-MM-DD hh:mm. */
export const MarketingDateTime = z.string()
  .regex(/^\d{4}-\d{2}-\d{2} ([01]\d|2[0-3]):[0-5]\d$/);

/** A green, amber or red status. */
export const MarketingRag = z.enum(["green", "amber", "red"]);
export type MarketingRag = z.infer<typeof MarketingRag>;
