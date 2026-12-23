// What the queue and the plan approval take. Nothing is read from an
// input before it passes its schema. An id, a hash, a slug or a
// timestamp is a contract shape; the rest is free text and carries the
// card rule.
import {
  Id, MarketingArtifactId, MarketingClientId, MarketingHash,
  marketingData, marketingLooksLikeCardNumber,
  MarketingPeriod,
} from "@payroll/contract";
import { z } from "zod";
import { MARKETING_CARD_ISSUE } from "./input";

const session = z.string().regex(/^[A-Za-z0-9][A-Za-z0-9_.:-]{0,119}$/);
const client = MarketingClientId;
const free = (max: number) => z.string().min(1).max(max)
  .refine((v) => !marketingLooksLikeCardNumber(v),
    { message: MARKETING_CARD_ISSUE });
const shown = z.array(z.strictObject({ action: Id, hash: MarketingHash }));

/** Whose queue to read; an operator may leave the client out. */
export const MarketingQueueIn = z.strictObject({
  session, client: client.optional() });
/** One or more actions released, each as it was shown (by its hash). */
export const MarketingReleaseIn = z.strictObject({
  session, client, shown: shown.min(1).max(200) });
/** A held send a person says no to. */
export const MarketingDeclineIn = z.strictObject({
  session, client, action: Id });
/** A release withdrawn. */
export const MarketingWithdrawIn = z.strictObject({
  session, client, release: Id, action: Id });
/** A batch opened from the posts due in a window. */
export const MarketingBatchOpenIn = z.strictObject({
  session, client, from: z.iso.date().optional(),
  to: z.iso.date().optional() });
/** A batch released as it was shown. */
export const MarketingBatchReleaseIn = z.strictObject({
  session, client, batch: Id, shown: shown.min(1) });
/** A document approved or released by the client. Free: proof. */
export const MarketingDocumentIn = z.strictObject({
  session, client, artifact: MarketingArtifactId,
  version: z.number().int().min(1),
  proof: marketingData(300).refine((v) => !marketingLooksLikeCardNumber(v),
    { message: MARKETING_CARD_ISSUE }).optional(),
  /** The agency's recommendation only: the tier chosen, or none. */
  tier: z.enum(["lean", "standard", "ambitious", "none"]).optional(),
  period: MarketingPeriod.optional(),
  key: z.string().regex(/^[A-Za-z0-9][A-Za-z0-9-]{0,79}$/).optional() });
/** A request the client makes in the app. Its words are data. */
export const MarketingRequestIn = z.strictObject({
  session, client, id: Id, wordsData: marketingData(2000)
    .refine((v) => !marketingLooksLikeCardNumber(v),
      { message: MARKETING_CARD_ISSUE }) });
