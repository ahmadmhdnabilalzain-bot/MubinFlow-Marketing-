// A contact filed as private is looked for harder than a look-alike
// (LEDGER 5dq): a phone by its last nine digits however they are parted,
// an e-mail however its marks are spelt.
import { marketingTextReadings } from "./marketing-public-text";

export type MarketingKnownContact = { way: string;
  kind: "phone number" | "e-mail address" | "postal address" };

const squashed = (s: string) => s.toLowerCase()
  .replace(/[^\p{L}\p{N}@]+/gu, "");

// "name (at) host dot ae" squashed is "name@hostae"
const AT = /\s*[[({<]\s*(?:a|at|@)\s*[\])}>]\s*|\s+at\s+/gi;
const DOT = /\s*[[({<]\s*dot\s*[\])}>]\s*|\s+dot\s+/gi;
const folded = (s: string) => squashed(s.replace(AT, "@").replace(DOT, "."));

// the letter O typed for a zero
const zeroed = (s: string) => s.replace(/(?<=\d)o|o(?=\d)/gi, "0");

/** The digits in order, parted by at most a few other characters: a
 * whole file's digits run together would match by chance. */
function parted(way: string): RegExp {
  const last = way.replace(/\D/g, "").replace(/^971/, "").slice(-9);
  return new RegExp(last.split("").join("\\D{0,12}?"));
}

function finder(c: MarketingKnownContact): (reading: string) => boolean {
  if (c.kind === "phone number") {
    const digits = parted(c.way);
    return (t) => digits.test(zeroed(t));
  }
  const want = squashed(c.way);
  return (t) => squashed(t).includes(want)
    || (c.kind === "e-mail address" && folded(t).includes(want));
}

/** The first known private contact anywhere in these texts, code too;
 * each text is decoded once, however many are known. */
export function marketingKnownHeld(texts: string[],
  secret: MarketingKnownContact[]): MarketingKnownContact | undefined {
  if (!secret.length) return undefined;
  const wants = secret.map((c) => ({ c, in: finder(c) }));
  for (const text of texts) {
    const seen = marketingTextReadings(text);
    const hit = wants.find((w) => seen.some(w.in));
    if (hit) return hit.c;
  }
  return undefined;
}
