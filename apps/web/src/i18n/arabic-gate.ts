// LEDGER 4me: the Arabic of the checkout and the client job page is
// shown only while its review record passes for the text as it is
// (records in src/messages/arabic-records/, made by
// tools/arabic-gate.mjs run messages:ar:<key>). Otherwise those parts
// show their English.
import {
  marketingGateMessages,
} from "@payroll/marketing-arabic-gate/messages";
import checkout from
  "../messages/arabic-records/messages_ar_signup.checkout.json";
import hosted from
  "../messages/arabic-records/messages_ar_signup.hosted.json";
import job from "../messages/arabic-records/messages_ar_me.job.json";

export const GATED_ARABIC = ["signup.checkout", "signup.hosted",
  "me.job"] as const;
export const ARABIC_RECORDS: Readonly<Record<string, unknown>> = {
  "signup.checkout": checkout, "signup.hosted": hosted, "me.job": job };

type Messages = Parameters<typeof marketingGateMessages>[0];

/** The Arabic messages, each gated part English where it has no
 * passing record. */
export const gatedArabic = (ar: Messages, en: Messages,
  records = ARABIC_RECORDS) =>
  marketingGateMessages(ar, en, GATED_ARABIC, records);
