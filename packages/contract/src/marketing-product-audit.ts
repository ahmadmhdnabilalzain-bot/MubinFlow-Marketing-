// One line of the audit trail: who did what, to what, and the hash
// of the entry before it, so a change or a removal shows.
import { z } from "zod";
import { Timestamp } from "./primitives";
import { MarketingId } from "./marketing-id";
import { MarketingAgentId } from "./marketing-org";
import {
  MarketingClientId,
  MarketingHash,
  MarketingSigner,
} from "./marketing-product-ids";

/** The kinds of move the trail records. */
export const MarketingAuditKind = z.enum([
  "move", "release", "action", "charge", "link", "switch", "setting",
  "secret", "arabic-confirmation", "arabic-check", "public-read",
]);
export type MarketingAuditKind = z.infer<typeof MarketingAuditKind>;

/** The hash the first entry of a client's trail points back to. */
export const MARKETING_AUDIT_ROOT = "0".repeat(64);

/** Who did it: an agent by id, or a signed-in person with a role. */
export const MarketingAuditWho = z.discriminatedUnion("kind", [
  z.strictObject({ kind: z.literal("agent"), agent: MarketingAgentId }),
  z.strictObject({ kind: z.literal("signer"), signer: MarketingSigner }),
]);

/** One entry of a client's trail. Key: the client and `seq`. */
export const MarketingAuditEntry = z.strictObject({
  client: MarketingClientId,
  seq: z.number().int().min(1),
  who: MarketingAuditWho,
  at: Timestamp,
  kind: MarketingAuditKind,
  refersTo: z.array(MarketingId).min(1),
  previousHash: MarketingHash,
  hash: MarketingHash,
}).superRefine((e, ctx) => {
  if ((e.seq === 1) !== (e.previousHash === MARKETING_AUDIT_ROOT)) {
    ctx.addIssue({ code: "custom", path: ["previousHash"],
      message: "only the first entry points back to the zero hash" });
  }
});
export type MarketingAuditEntry = z.infer<typeof MarketingAuditEntry>;
