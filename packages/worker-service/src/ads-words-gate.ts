// The checks every ad's words pass before a client sees them, whether
// our copywriter wrote them or the client changed them: the languages
// the client chose and no other (LEDGER 5bf), the lengths the
// platforms take, no claim we would not make and
// nothing the client said never to say. A reader of claims looks at the
// same words after this (`ads-preflight`).
import { marketingLanguageFault, type MarketingLang }
  from "@payroll/contract";
import type { AdsSearchWords } from "./ads-ports";

export type AdWords = { en: string; ar: string; search?: AdsSearchWords };

// best, the best, guaranteed, the first, cheapest (claim words we
// look for, never shown to anyone)
const CLAIMS_AR = [
  "\\u0623\\u0641\\u0636\\u0644",
  "\\u0627\\u0644\\u0623\\u0641\\u0636\\u0644",
  "\\u0645\\u0636\\u0645\\u0648\\u0646",
  "\\u0627\\u0644\\u0623\\u0648\\u0644",
  "\\u0623\\u0631\\u062E\\u0635",
].join("|");
const CLAIM = new RegExp("\\b(best|first|guaranteed?|number one|cheapest)"
  + "\\b|#\\s?1\\b|" + CLAIMS_AR, "i");
const LISTS = [["headlines", 3, 15, 30], ["descriptions", 2, 4, 90],
  ["keywords", 1, 50, 80]] as const;

const ARABIC = /[\u0600-\u06FF]/;

/** The search lists are seen too: no Arabic he did not choose, and,
 * when Arabic is all he chose, Arabic headlines and descriptions. */
function listFault(s: AdsSearchWords,
  chosen: readonly MarketingLang[]): string | null {
  if (!chosen.includes("ar")) {
    return Object.values(s).flat().some((x) => ARABIC.test(x))
      ? "the client did not choose Arabic" : null;
  }
  const bare = !chosen.includes("en")
    && !(s.headlines.some((x) => ARABIC.test(x))
      && s.descriptions.every((x) => ARABIC.test(x)));
  return bare ? "the Arabic is missing from the search lines" : null;
}

/** Why these words may not be shown or run, or null. */
export function adWordsWhy(w: AdWords, never: readonly string[],
  chosen: readonly MarketingLang[]): string | null {
  const wrong = marketingLanguageFault(w, chosen);
  if (wrong) return wrong;
  if (w.en.length > 200 || w.ar.length > 200) return "the ad is too long";
  for (const [name, lo, hi, chars] of w.search ? LISTS : []) {
    const xs = w.search![name];
    if (xs.length < lo || xs.length > hi || xs.some((x) => !x.trim()
      || [...x].length > chars)) {
      return `${name}: ${lo} to ${hi}, at most ${chars} letters each`;
    }
  }
  const lists = w.search && listFault(w.search, chosen);
  if (lists) return lists;
  const all = [w.en, w.ar, ...Object.values(w.search ?? {}).flat()];
  const claim = all.find((x) => CLAIM.test(x));
  if (claim) return `a claim we do not make: "${claim}"`;
  const said = never.find((n) => n.trim() && all.some((x) =>
    x.toLowerCase().includes(n.trim().toLowerCase())));
  return said ? `you asked us never to say "${said}"` : null;
}
