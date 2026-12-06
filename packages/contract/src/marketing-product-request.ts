// What a client's own user asked of the agency, in their words.
import { z } from "zod";
import { Timestamp } from "./primitives";
import { MarketingId } from "./marketing-id";
import {
  MarketingClientId,
  MarketingSigner,
  marketingData,
} from "./marketing-product-ids";

/** A request typed by a client user. Key: its id. Never changed. */
export const MarketingClientRequest = z.strictObject({
  id: MarketingId,
  client: MarketingClientId,
  by: MarketingSigner.refine((s) => s.role !== "operator",
    { message: "a client user, never the operator" }),
  wordsData: marketingData(2000),
  at: Timestamp,
});
export type MarketingClientRequest = z.infer<typeof MarketingClientRequest>;
