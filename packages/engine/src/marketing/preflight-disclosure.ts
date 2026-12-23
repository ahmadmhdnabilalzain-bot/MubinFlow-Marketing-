// What a creator post's own words tell a reader about the return. A
// disclosure is a plain statement, in the post's own language, that the
// post is paid for or an advertisement. Anything doubtful goes to the
// blind reader and never passes by itself.
import { marketingPreflightScan, marketingPreflightText }
  from "./preflight-common";
import type { MarketingPreflightHit, MarketingPreflightPlace }
  from "./preflight-common";
import {
  MARKETING_DISCLOSURES, MARKETING_DOUBTFUL_DISCLOSURES,
  MARKETING_GIFTED_WORDS,
} from "./preflight-words-more";

export type MarketingDisclosureRead =
  | { kind: "none" }
  | { kind: "plain" | "doubtful"; place: MarketingPreflightPlace };

const DENIALS = new Set(["not", "no", "never", "isnt", "ليس", "مو", "مش",
  "ما", "غير"]);

/** True when one of the two words before the hit denies it. */
function denied(text: string, hit: MarketingPreflightHit): boolean {
  return text.slice(0, hit.place.start).trim().split(" ").slice(-2)
    .some((w) => DENIALS.has(w));
}

/** The language most of the words are in; null when neither leads. */
function language(text: string): "ar" | "en" | null {
  const words = text.split(" ");
  const ar = words.filter((w) => /\p{Script=Arabic}/u.test(w)).length;
  const en = words.filter((w) => /\p{Script=Latin}/u.test(w)).length;
  return ar > en ? "ar" : en > ar ? "en" : null;
}

/** Reads the post's words; `gift` says the return was a gift. */
export function marketingDisclosureRead(raw: string, gift: boolean):
  MarketingDisclosureRead {
  const text = marketingPreflightText(raw);
  const lang = language(text);
  const clear = marketingPreflightScan(text, [...MARKETING_DISCLOSURES,
    ...(gift ? MARKETING_GIFTED_WORDS : [])]);
  const plain = clear.find((h) => !denied(text, h)
    && (lang === null || h.entry.lang === lang));
  if (plain) return { kind: "plain", place: plain.place };
  const other = clear[0] ?? marketingPreflightScan(text,
    [...MARKETING_DOUBTFUL_DISCLOSURES, ...MARKETING_GIFTED_WORDS])[0];
  return other ? { kind: "doubtful", place: other.place } : { kind: "none" };
}
