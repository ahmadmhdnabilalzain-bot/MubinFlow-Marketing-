// What the host keeps of the chain (round 69, C3): the whole record of
// a month (the documents carry what a person signs and point here), the
// client's approval of one exact file, and the job of making a piece.
import { z } from "zod";
import { Timestamp } from "./primitives";
import { MarketingPeriod } from "./marketing-fields";
import { MarketingClientId, marketingData } from "./marketing-product-ids";
import { MarketingChainPackage } from "./marketing-tools-chain";

const sha = z.string().regex(/^[0-9a-f]{64}$/);

/** One run of steps 1 to 10. Key: the client and the month. `summary`
 * is what an agent is told; `record` is every step's output, whole. A
 * stopped run keeps the steps that ran and says where it stopped. */
export const MarketingChainRecord = z.strictObject({
  client: MarketingClientId,
  month: MarketingPeriod,
  package: MarketingChainPackage,
  at: Timestamp,
  state: z.enum(["complete", "stopped"]),
  stop: z.strictObject({ step: marketingData(20),
    reason: marketingData(500) }).nullable(),
  summary: z.json(),
  record: z.json(),
});
export type MarketingChainRecord = z.infer<typeof MarketingChainRecord>;

/** The key a chain record is kept under. */
export const marketingChainKey = (r: { client: string; month: string }) =>
  `${r.client}/${r.month}`;

/** What the client's authorised user approved: the sha-256 of the exact
 * file shown (and of the cover). Written where the client approves.
 * Key: the month and the piece. */
export const MarketingPieceApproval = z.strictObject({
  client: MarketingClientId,
  month: MarketingPeriod,
  piece: marketingData(80),
  fingerprint: sha,
  coverFingerprint: sha.optional(),
  by: marketingData(120),
  at: Timestamp,
});
export type MarketingPieceApproval = z.infer<typeof MarketingPieceApproval>;

/** One attempt to make a piece. Key: its id. The file, the gate result
 * and the spend are kept with it. */
export const MarketingPieceJob = z.strictObject({
  id: marketingData(80),
  client: MarketingClientId,
  month: MarketingPeriod,
  piece: marketingData(80),
  key: marketingData(80),
  state: z.enum(["running", "done", "stopped", "refused"]),
  at: Timestamp,
  files: z.array(z.strictObject({ ref: marketingData(160),
    sha256: sha })).max(40),
  cover: z.strictObject({ ref: marketingData(160), sha256: sha })
    .nullable(),
  gate: z.json().nullable(),
  spendMicros: z.number().int().min(0),
  sheetMicros: z.number().int().min(0),
  stage: marketingData(20, 0).optional(),
  reason: marketingData(500, 0).optional(),
  fixes: z.array(marketingData(300)).max(20),
});
export type MarketingPieceJob = z.infer<typeof MarketingPieceJob>;
