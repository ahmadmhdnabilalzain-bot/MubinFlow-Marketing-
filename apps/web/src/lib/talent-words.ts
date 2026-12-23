// The English words of the talent sign-up (LEDGER 4wc, 4wa: English
// only at launch). Kept here, one place, so a later translation has
// one file to take.
import type { Code } from "./talent";

export const PAGE = {
  creator: { title: "Join as a UGC creator",
    lead: "Register to make user-generated content for UAE businesses. "
      + "This is a sign-up only: we will be in touch." },
  shooter: { title: "Join as a photographer or videographer",
    lead: "Register to shoot for UAE businesses. This is a sign-up "
      + "only: we will be in touch." },
} as const;

export const ERRORS: Record<Code | "email" | "too-many" | "other"
  | "card" | "code" | "proof", string> = {
  "bad-name": "Give your full name.",
  "bad-age": "Give your age as a whole number.",
  "under-age": "You must be 18 or over to sign up.",
  "bad-nationality": "Give your nationality.",
  "no-language": "Give at least one language you work in.",
  "bad-availability": "Tell us when you are available.",
  "bad-address": "Give your full postal address in the UAE.",
  "no-account": "Give at least one social account.",
  "bad-account": "Check your social accounts: followers must be a whole "
    + "number and engagement a percentage from 0 to 100.",
  "bad-price": "Prices are amounts in AED above zero, such as 250 or "
    + "250.50.",
  "missing-price": "Give a price in AED for every option we ask about "
    + "(photographers: at least one).",
  "bad-iban": "That is not a valid UAE IBAN (it starts with AE and has "
    + "23 characters).",
  "no-permit": "We cannot sign you up without your UAE advertiser "
    + "permit. Upload it.",
  "bad-permit": "The permit must be a PDF, PNG or JPG file under 8 MB.",
  "no-sample": "Upload at least one sample photo or video.",
  "bad-sample": "Samples must be JPG, PNG or WebP photos under 8 MB, or "
    + "MP4 videos under 40 MB, each with a category (12 files at most).",
  card: "We saw a card number; it was not kept. Remove it.",
  "no-consent": "Please agree to us keeping your details.",
  email: "That is not an e-mail address.",
  "too-many": "Too many tries. Wait a few minutes and try again.",
  code: "That code is not right, or it has expired.",
  proof: "Prove your e-mail address first.",
  other: "Something went wrong. Please try again.",
};
export const errorWords = (c: string | undefined) =>
  c ? (ERRORS as Record<string, string>)[c] ?? ERRORS.other : null;
