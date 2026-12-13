// What the client's "no, with a comment" takes. The comment is the
// client's words: data, with the card rule.
import {
  Id, MarketingArtifactId, MarketingClientId, marketingData,
  marketingLooksLikeCardNumber,
} from "@payroll/contract";
import { z } from "zod";
import { MARKETING_CARD_ISSUE } from "./input";

const session = z.string().regex(/^[A-Za-z0-9][A-Za-z0-9_.:-]{0,119}$/);

/** A piece or a document sent back, with what to put right. */
export const MarketingChangesIn = z.strictObject({
  session, client: MarketingClientId, id: Id,
  about: z.discriminatedUnion("type", [
    z.strictObject({ type: z.literal("piece"), action: Id }),
    z.strictObject({ type: z.literal("document"),
      artifact: MarketingArtifactId, version: z.number().int().min(1),
      period: z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/).optional(),
      key: z.string().regex(/^[A-Za-z0-9][A-Za-z0-9-]{0,79}$/).optional() }),
  ]),
  /** The kind of a piece's change; a document's has none. */
  revision: z.enum(["minor", "full"]).optional(),
  wordsData: marketingData(2000).refine(
    (v) => !marketingLooksLikeCardNumber(v),
    { message: MARKETING_CARD_ISSUE }),
});
