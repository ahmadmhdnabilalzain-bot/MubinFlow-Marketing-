// What the plan screen showed when the owner approved: for each
// document, the hash of its content. Settling releases a document only
// if its content still has that hash.
import {
  MarketingArtifactId, MarketingClientId, MarketingHash, MarketingId,
  MarketingSigner, Timestamp, marketingCanonicalJson, marketingSha256,
  type MarketingStoredDocument,
} from "@payroll/contract";
import { z } from "zod";

// contract: missing. The plan approval names each document by version
// only. This record keeps, for the same approval id, the period, who
// approved and the hash of each document as shown. The field the
// contract needs: `documents[].hash` on MarketingPlanApproval. Written
// once, before the card is charged. Key: the approval id.
/** The documents of a plan approval as they were shown. */
export const MarketingPlanShown = z.strictObject({
  client: MarketingClientId, approval: MarketingId,
  period: z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/),
  by: MarketingSigner, at: Timestamp,
  documents: z.array(z.strictObject({ artifact: MarketingArtifactId,
    version: z.number().int().min(1), hash: MarketingHash })).min(1),
});
/** A plan approval's documents as shown. */
export type MarketingPlanShown = z.infer<typeof MarketingPlanShown>;

/** The hash of a document's content: its body, version, artifact and
 * sign-off, in the contract's canonical form. Its status moves are not
 * part of it. */
export function marketingDocumentHash(d: MarketingStoredDocument): string {
  return marketingSha256(marketingCanonicalJson({ body: d.body,
    artifact: d.envelope.artifact, version: d.envelope.version,
    signOff: d.envelope.signOff ?? null, period: d.period ?? null,
    key: d.key ?? null }));
}
