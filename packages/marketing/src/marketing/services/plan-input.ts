// What the plan approval takes: the approval of the screen, naming
// each document by the version shown.
import { MarketingArtifactId, MarketingClientId } from "@payroll/contract";
import { z } from "zod";

/** A plan approval: the card, and every document as shown. */
export const MarketingPlanApproveIn = z.strictObject({
  session: z.string().regex(/^[A-Za-z0-9][A-Za-z0-9_.:-]{0,119}$/),
  client: MarketingClientId, id: z.uuid(),
  period: z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/),
  cardRef: z.string().regex(/^[A-Za-z][A-Za-z0-9_-]{3,79}$/),
  documents: z.array(z.strictObject({ artifact: MarketingArtifactId,
    version: z.number().int().min(1) })).min(1).max(50),
});
