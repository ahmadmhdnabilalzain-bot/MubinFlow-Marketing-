// A phone number judged by libphonenumber-js (MIT): valid for its
// country, and for UAE numbers, what kind of line it is.
import { parsePhoneNumberFromString } from "libphonenumber-js/max";

export type PhoneFinding = { points: number; reason: string };

/** Findings for one E.164 number. `country` is the ISO code the form
 * or the ad's market says the lead is in, when the host knows it. */
export function phoneFindings(phone: string | undefined,
  country?: string): PhoneFinding[] {
  if (!phone) return [];
  const p = parsePhoneNumberFromString(phone);
  if (!p || !p.isValid()) {
    return [{ points: 40, reason: "phone is not a valid number" }];
  }
  const out: PhoneFinding[] = [];
  if (country && p.country && p.country !== country.toUpperCase()) {
    out.push({ points: 20, reason: `phone is from ${p.country}, `
      + `the lead says ${country.toUpperCase()}` });
  }
  if (p.country === "AE") out.push(...uaeType(p.getType()));
  return out;
}

function uaeType(t: string | undefined): PhoneFinding[] {
  if (t === "MOBILE" || t === "FIXED_LINE"
    || t === "FIXED_LINE_OR_MOBILE") return [];
  if (t === "VOIP") return [{ points: 25,
    reason: "UAE number is internet-calling (VoIP)" }];
  if (t === "PREMIUM_RATE" || t === "TOLL_FREE" || t === "SHARED_COST") {
    return [{ points: 40, reason: `UAE number is a ${
      t.toLowerCase().replace("_", " ")} line, not a person's` }];
  }
  return [{ points: 15, reason: "UAE number type is not known" }];
}
