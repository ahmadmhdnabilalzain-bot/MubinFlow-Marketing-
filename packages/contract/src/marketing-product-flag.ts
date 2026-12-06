// A flag: a thing that is never automatic, raised on an action or on
// something that came in.
import { z } from "zod";
import { Timestamp } from "./primitives";
import { MarketingId, marketingIsId } from "./marketing-id";
import { MarketingNeverId } from "./marketing-policy";
import { MarketingClientId } from "./marketing-product-ids";
import { marketingSha256 } from "./marketing-product-hash";

/** What a flag is raised on: an action, or an incoming comment or
 * message, each by id. */
export const MarketingFlagSubject = z.strictObject({
  type: z.enum(["action", "incoming"]),
  id: MarketingId,
});

/** The id of a flag: the same client, subject and never id always give
 * the same id, so a flag raised twice is one flag. */
export function marketingFlagId(
  client: string, subject: { type: string; id: string }, never: string,
): string {
  if (!marketingIsId(subject.id)) {
    throw new Error("a flag subject id is a lower-case UUID");
  }
  return marketingSha256(
    `${client}\n${subject.type}\n${subject.id}\n${never}`);
}

/** A short lower-case word naming what was seen. No free text can be
 * written as one, so no outside words enter a flag. */
export const MarketingEvidenceSlug = z.string()
  .regex(/^[a-z0-9][a-z0-9-]{0,39}$/);

/** A flag. It is never changed after it is made: a later look raises a
 * new flag or none. Key: the client, the subject and the never id. */
export const MarketingFlag = z.strictObject({
  id: z.string().regex(/^[0-9a-f]{64}$/),
  client: MarketingClientId,
  subject: MarketingFlagSubject,
  never: MarketingNeverId,
  raisedAt: Timestamp,
  route: z.enum(["rule", "classification", "host"]),
  evidence: z.array(MarketingEvidenceSlug).min(1).max(10),
}).superRefine((f, ctx) => {
  if (!marketingIsId(f.subject.id)) return;
  if (f.id !== marketingFlagId(f.client, f.subject, f.never)) {
    ctx.addIssue({ code: "custom", path: ["id"],
      message: "the id follows from client, subject and never id" });
  }
});
export type MarketingFlag = z.infer<typeof MarketingFlag>;
