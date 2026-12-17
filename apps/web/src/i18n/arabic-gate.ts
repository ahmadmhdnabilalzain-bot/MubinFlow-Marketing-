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
  "me.job", "signup.terms"] as const;
/** Gated parts with no passing record yet: they show their English
 * until `tools/arabic-gate.mjs run messages:ar:signup.terms` files one
 * (the checkers it needs were not on the machine that wrote them).
 * `signup.checkout` waits too: its Arabic words changed for 4nr (a
 * package, not a month) and its old record no longer fits. */
export const ARABIC_PENDING: readonly string[] = ["signup.terms",
  "signup.checkout"];
export const ARABIC_RECORDS: Readonly<Record<string, unknown>> = {
  "signup.checkout": checkout, "signup.hosted": hosted, "me.job": job };

type Messages = Parameters<typeof marketingGateMessages>[0];

/** The Arabic messages, each gated part English where it has no
 * passing record. */
export const gatedArabic = (ar: Messages, en: Messages,
  records = ARABIC_RECORDS) =>
  marketingGateMessages(ar, en, GATED_ARABIC, records);
