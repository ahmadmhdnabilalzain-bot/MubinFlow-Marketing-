// Field kinds shared by the results artifacts of unit b7a.
import { z } from "zod";

/** The words a status light takes. */
export const MarketingLight = z.enum(["green", "amber", "red"]);

/** The six layers a diagnosis can name, in the packs' order. */
export const MarketingLayer = z.enum([
  "tracking", "traffic", "creative", "offer", "landing-page", "follow-up",
]);
