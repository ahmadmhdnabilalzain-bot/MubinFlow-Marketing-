// What a client's own user asked of the agency, in their words.
import { MarketingEnvelope } from "./marketing-envelope";
import { z } from "zod";
import { MARKETING_ASK_IN_CHAT, marketingClientLine }
  from "./marketing-client-arabic";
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
  /** The order it is on, where the writer knows it (LEDGER 5dp). */
  order: MarketingId.optional(),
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
  /** The order it is on, where the writer knows it (LEDGER 5dp). */
  order: MarketingId.optional(),
  by: MarketingSigner.refine((s) => s.role === "client-owner",
    { message: "the client owner asks for a change" }),
  about: z.discriminatedUnion("type", [
    z.strictObject({ type: z.literal("piece"), post: MarketingId,
      action: MarketingId,
      /** The post's own documents, gone back to their makers with
       * these words. Absent: no maker takes it, and a person is told.
       * `signOff` is what stands again if the maker changes nothing. */
      returned: z.array(z.strictObject({ artifact: MarketingArtifactId,
        version: z.number().int().min(1),
        key: z.string().regex(/^[A-Za-z0-9][A-Za-z0-9-]{0,79}$/)
          .optional(),
        signOff: MarketingEnvelope.shape.signOff,
        /** A released part's standing, kept: it stands again, whole, if
         * the maker changes nothing, and stays as history if it does. */
        stood: z.strictObject({
          status: MarketingEnvelope.shape.status,
          release: MarketingEnvelope.shape.release,
          clientApproval: MarketingEnvelope.shape.clientApproval,
        }).optional() }))
        // bound: rule: the piece and its copy
        .max(2).optional() }),
    z.strictObject({ type: z.literal("document"),
      artifact: MarketingArtifactId, version: z.number().int().min(1),
      period: MarketingPeriod.optional(),
      key: z.string().regex(/^[A-Za-z0-9][A-Za-z0-9-]{0,79}$/).optional(),
      /** How it stood, to stand so again if a held maker's row is
       * settled. */
      was: z.strictObject({ status: MarketingEnvelope.shape.status,
        signOff: MarketingEnvelope.shape.signOff }).optional() }),
  ]),
  /** What kind of revision a piece's change is (LEDGER 4ez, step 12):
   * a minor change, or a full rework. A document change has none. */
  revision: z.enum(["minor", "full"]).optional(),
  wordsData: marketingData(2000),
  at: Timestamp,
}).superRefine((c, ctx) => {
  if (c.about.type === "document" && c.revision !== undefined) {
    ctx.addIssue({ code: "custom", path: ["revision"],
      message: "only a piece has a kind of revision" });
  }
});
export type MarketingClientChange = z.infer<typeof MarketingClientChange>;

/** What the makers of a post's parts answered to a change that left
 * their part as it was. Key: the change's id. `givenBack`: every part
 * said so, and the round is the client's again. */
export const MarketingPostAnswer = z.strictObject({
  client: MarketingClientId,
  id: MarketingId,
  unchanged: z.array(z.strictObject({ artifact: MarketingArtifactId,
    reason: z.string().min(1) }))
    // bound: rule: the piece and its copy
    .max(2),
  givenBack: z.boolean(),
  /** The manager settled it: the post stands, and the client reads why. */
  asItWas: z.strictObject({ at: Timestamp,
    /** Only what the manager wrote for the client to read. */
    reason: z.string().min(1).optional() }).optional(),
});
export type MarketingPostAnswer = z.infer<typeof MarketingPostAnswer>;

const STAYS = marketingClientLine("request-routing.asItWas");
const ASK = marketingClientLine(MARKETING_ASK_IN_CHAT);

/** What a client reads where a change was not made: that it stays, and
 * where to ask. */
export const MARKETING_AS_IT_WAS_LINE = {
  en: `${STAYS.en} ${ASK.en}`, ar: `${STAYS.ar} ${ASK.ar}` };

/** What a client reads when a change is past the allowance: the page
 * shows this line, and the account manager is told they read it. */
export const MARKETING_PAST_ALLOWANCE_LINE =
  marketingClientLine("request-routing.pastAllowance");

/** A request past the allowance, kept as an order for the operator to
 * price (LEDGER 4ez, step 12). Key: its id, the change's id. */
export const MarketingRevisionOrder = z.strictObject({
  id: MarketingId,
  client: MarketingClientId,
  /** The order it is on, where the writer knows it (LEDGER 5dp). */
  order: MarketingId.optional(),
  period: MarketingPeriod,
  piece: MarketingId,
  kind: z.enum(["minor", "full"]),
  reason: z.enum(["revision-used", "minor-used", "rework-used",
    "rework-quota"]),
  reasonData: marketingData(300),
  wordsData: marketingData(2000),
  state: z.enum(["open", "priced", "declined"]),
  at: Timestamp,
});
export type MarketingRevisionOrder =
  z.infer<typeof MarketingRevisionOrder>;
