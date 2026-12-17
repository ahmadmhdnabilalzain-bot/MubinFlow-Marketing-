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
import terms from
  "../messages/arabic-records/messages_ar_signup.terms.json";
import help from "../messages/arabic-records/messages_ar_me.help.json";
import assisted from
  "../messages/arabic-records/messages_ar_me.assisted.json";

export const GATED_ARABIC = ["signup.checkout", "signup.hosted",
  "me.job", "signup.terms", "me.help", "me.assisted"] as const;
/** Gated parts with no passing record yet: they show their English
 * until `tools/arabic-gate.mjs run messages:ar:<part>` files one. A
 * part whose Arabic words change needs its record again. Empty now:
 * every gated part has a record. */
export const ARABIC_PENDING: readonly string[] = [];
/** Parts written but not yet gated; none now. A part moves up to
 * `GATED_ARABIC` and `ARABIC_RECORDS` once its record is filed. */
export const PENDING_ARABIC: readonly string[] = [];
export const ARABIC_RECORDS: Readonly<Record<string, unknown>> = {
  "signup.checkout": checkout, "signup.hosted": hosted, "me.job": job,
  "signup.terms": terms, "me.help": help, "me.assisted": assisted };

type Messages = Parameters<typeof marketingGateMessages>[0];

/** The Arabic messages, each gated part English where it has no
 * passing record. */
export const gatedArabic = (ar: Messages, en: Messages,
  records = ARABIC_RECORDS) =>
  marketingGateMessages(ar, en, GATED_ARABIC, records);

/** What the pages serve: the gated parts, and the pending parts, which
 * show English until they have a record (LEDGER 4np, 4me). */
export const servedArabic = (ar: Messages, en: Messages,
  records = ARABIC_RECORDS) => marketingGateMessages(
  gatedArabic(ar, en, records), en, PENDING_ARABIC, records);
