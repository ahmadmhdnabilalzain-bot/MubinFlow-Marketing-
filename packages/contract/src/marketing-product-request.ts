// What a client's own user asked of the agency, in their words.
import { z } from "zod";
import { Timestamp } from "./primitives";
import { MarketingId } from "./marketing-id";
import { MarketingPeriod } from "./marketing-fields";
import { MarketingArtifactId } from "./marketing-org";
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

/** The client owner says no to a piece or a document, with a comment
 * its maker puts right. Key: its id. Never changed. */
export const MarketingClientChange = z.strictObject({
  id: MarketingId,
  client: MarketingClientId,
  by: MarketingSigner.refine((s) => s.role === "client-owner",
    { message: "the client owner asks for a change" }),
  about: z.discriminatedUnion("type", [
    z.strictObject({ type: z.literal("piece"), post: MarketingId,
      action: MarketingId }),
    z.strictObject({ type: z.literal("document"),
      artifact: MarketingArtifactId, version: z.number().int().min(1),
      period: MarketingPeriod.optional(),
      key: z.string().regex(/^[A-Za-z0-9][A-Za-z0-9-]{0,79}$/).optional() }),
  ]),
  wordsData: marketingData(2000),
  at: Timestamp,
});
export type MarketingClientChange = z.infer<typeof MarketingClientChange>;
