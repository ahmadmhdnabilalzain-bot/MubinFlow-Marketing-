// The shapes intake methods take. Ids, refs, slugs are contract
// shapes; the one free text (the notes box) gets the card rule.
import {
  MarketingClientId, MarketingClientIntake, MarketingFilePurpose,
  MarketingFileRef, marketingLooksLikeCardNumber,
} from "@payroll/contract";
import { z } from "zod";
import { MARKETING_CARD_ISSUE } from "./input";

const session = z.string().regex(/^[A-Za-z0-9][A-Za-z0-9_.:-]{0,119}$/);
const client = MarketingClientId;

/** Files to read in. Free: none. */
export const MarketingIntakeAttachIn = z.strictObject({
  session, client,
  files: z.array(z.strictObject({
    purpose: MarketingFilePurpose, ref: MarketingFileRef,
  })).min(1).max(20),
});

/** A licence to read. Free: none. */
export const MarketingIntakeLicenceIn = z.strictObject({
  session, client, ref: MarketingFileRef,
  confirmSession: session.optional(),
});

/** What the set-up screens collect. Free: notes. */
export const MarketingIntakeDetailsIn = z.strictObject({
  session, client,
  website: MarketingClientIntake.shape.website.optional(),
  socialLinks: MarketingClientIntake.shape.socialLinks.optional(),
  notesData: MarketingClientIntake.shape.notesData.refine(
    (v) => !marketingLooksLikeCardNumber(v),
    { message: MARKETING_CARD_ISSUE }).optional(),
}).refine((d) => d.website !== undefined || d.socialLinks !== undefined
  || d.notesData !== undefined, { message: "nothing to store" });

/** A client to look at. Free: none. */
export const MarketingIntakeGapsIn = z.strictObject({ session, client });
