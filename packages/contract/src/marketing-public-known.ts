// The comparison of a text with contacts known to be private (LEDGER
// 5dq): a phone by its last nine digits, whatever parts them; an e-mail
// with spaces out and "at" and "dot" read in either language.
import { marketingTextReadings } from "./marketing-public-text";

export type MarketingKnownContact = { way: string;
  kind: "phone number" | "e-mail address" | "postal address" };

const squashed = (s: string) => s.toLowerCase()
  .replace(/[^\p{L}\p{N}@]+/gu, "");

// "name (at) host dot ae" squashed is "name@hostae"
const AT = /[[({<]\s*(?:a|at|@|آت)\s*[\])}>]|\sat\s|\sآت\s/gi;
const DOT = /[[({<]\s*(?:dot|نقطة)\s*[\])}>]|\s(?:dot|نقطة)\s/gi;
const folded = (s: string) => squashed(s.replace(AT, "@").replace(DOT, "."));

// digits only, the letter O typed for a zero read as one
const digitsOf = (s: string) => s.replace(/(?<=\d)o|o(?=\d)/gi, "0")
  .replace(/\D/g, "");

type Seen = { digits: string; flat: string; mail: string };

function finder(c: MarketingKnownContact):
  (t: Seen) => boolean {
  if (c.kind === "phone number") {
    const last = c.way.replace(/^971/, "").slice(-9);
    return (t) => t.digits.includes(last);
  }
  const want = squashed(c.way);
  return c.kind === "e-mail address" ? (t) => t.mail.includes(want)
    || t.flat.includes(want) : (t) => t.flat.includes(want);
}

/** The first known private contact anywhere in these texts; each text is
 * decoded once, however many are known. */
export function marketingKnownHeld(texts: string[],
  secret: MarketingKnownContact[]): MarketingKnownContact | undefined {
  if (!secret.length) return undefined;
  const wants = secret.map((c) => ({ c, in: finder(c) }));
  for (const text of texts) {
    const seen = marketingTextReadings(text).map((raw) => ({
      digits: digitsOf(raw), flat: squashed(raw), mail: folded(raw) }));
    const hit = wants.find((w) => seen.some(w.in));
    if (hit) return hit.c;
  }
  return undefined;
}
