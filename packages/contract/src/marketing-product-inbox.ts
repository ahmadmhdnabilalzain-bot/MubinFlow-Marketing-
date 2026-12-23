// An item in a person's inbox: what the screens and the release queue
// put there so that a person is told.
import { z } from "zod";
import { Timestamp, text } from "./primitives";
import { MarketingId, marketingLowerIdsOnly } from "./marketing-id";
import {
  MarketingClientId,
  MarketingRole,
} from "./marketing-product-ids";
import { boundedText } from "./marketing-bounds";

/** What an inbox item asks of its reader. */
export const MarketingInboxKind = z.enum([
  "to-release", "to-approve", "to-read", "failure-notice",
  "operator-advice",
]);
export type MarketingInboxKind = z.infer<typeof MarketingInboxKind>;

/** Who an item is for: a client's user, by role, or the operator. */
export const MarketingInboxRecipient = z.discriminatedUnion("kind", [
  z.strictObject({
    kind: z.literal("user"),
    userId: boundedText(1, 80, "id"),
    role: MarketingRole.refine((r) => r !== "operator",
      { message: "a client's user is not the operator" }),
  }),
  z.strictObject({ kind: z.literal("operator") }),
]);

/** One inbox item. It holds ids and a kind, never text from outside.
 * Key: its id. */
export const MarketingInboxItem = z.strictObject({
  id: MarketingId,
  client: MarketingClientId,
  to: MarketingInboxRecipient,
  kind: MarketingInboxKind,
  refersTo: z.array(text(1, 120).refine(marketingLowerIdsOnly,
    { message: "an id in a reference is in lower case" })).min(1),
  at: Timestamp,
  read: z.boolean(),
}).superRefine((i, ctx) => {
  if (i.kind === "operator-advice" && i.to.kind !== "operator") {
    ctx.addIssue({ code: "custom", path: ["to", "kind"],
      message: "an advice is for the operator" });
  }
  if (i.kind === "to-approve" && i.to.kind === "user"
    && i.to.role !== "client-owner") {
    ctx.addIssue({ code: "custom", path: ["to", "role"],
      message: "the client owner approves" });
  }
});
export type MarketingInboxItem = z.infer<typeof MarketingInboxItem>;
