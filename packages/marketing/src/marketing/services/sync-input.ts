// The shapes of what each Sync method takes. Nothing is read from an
// input before it has passed its schema; there is no free text here:
// every string is an id, a slug, a day or a member of a list.
import {
  MarketingClientId, MarketingPlatformId, marketingLooksLikeCardNumber,
} from "@payroll/contract";
import { z } from "zod";
import { MARKETING_CARD_ISSUE } from "./input";

const client = MarketingClientId;
const userId = z.string().regex(/^[A-Za-z0-9][A-Za-z0-9_.@:-]{0,79}$/)
  .refine((v) => !marketingLooksLikeCardNumber(v),
    { message: MARKETING_CARD_ISSUE });
const period = z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/);
const day = z.iso.date();

/** A refresh of a client's tokens. */
export const MarketingSyncTokensIn = z.strictObject({
  client, ownerUserId: userId.optional() });
/** A read of results for a span of days. */
export const MarketingSyncResultsIn = z.strictObject({
  client, platform: MarketingPlatformId, from: day, to: day });
/** A read of a period's actual spend. */
export const MarketingSyncSpendIn = z.strictObject({
  client, period, ownerUserId: userId.optional() });
/** A refresh of account state and capabilities. */
export const MarketingSyncAccountIn = z.strictObject({
  client, ownerUserId: userId.optional() });
/** A sweep of the library and of retention; `leftOn` is given for a
 * client who has left (contract: missing: no record says so). */
export const MarketingSyncFilesIn = z.strictObject({
  client, leftOn: day.optional() });
