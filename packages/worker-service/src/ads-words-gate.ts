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

/** A line of the order's claims record: the claim and what proves it. */
export type ClaimProof = { words: string; source: string };

// Claim words we look for, never shown to anyone. These are refused
// whatever is on file: guaranteed, cheapest.
const NEVER_AR = ["\\u0645\\u0636\\u0645\\u0648\\u0646",
  "\\u0623\\u0631\\u062E\\u0635"].join("|");
const NEVER = new RegExp("\\b(guaranteed?|cheapest)\\b|" + NEVER_AR, "i");
// These pass with a proof: best, first as a rank, leading, number one.
const PROVABLE_AR = ["\\u0623\\u0641\\u0636\\u0644",
  "\\u0627\\u0644\\u0623\\u0648\\u0644"].join("|");
const RANK = "(?<!\\bbe )\\b(the|uae's|dubai's|gulf's) first\\b(?! (order|visit"
  + "|month|week|day|time|step|session|class|booking|purchase))"
  + "|\\bfirst in\\b|\\branked first\\b";
const PROVABLE = new RegExp("\\b(best|number one)\\b|#\\s?1\\b|" + RANK
  + "|\\b(a|the|uae's|dubai's) leading\\b|" + PROVABLE_AR, "i");

/** Whether the text makes a claim the record does not carry. */
function claimIn(text: string, claims: readonly ClaimProof[]): boolean {
  if (NEVER.test(text)) return true;
  let rest = text.toLowerCase();
  for (const c of claims) {
    const words = c.words.trim().toLowerCase();
    if (words && c.source.trim()) rest = rest.split(words).join(" ");
  }
  return PROVABLE.test(rest);
}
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
  chosen: readonly MarketingLang[],
  claims: readonly ClaimProof[] = []): string | null {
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
  return wordsWhy([w.en, w.ar,
    ...Object.values(w.search ?? {}).flat()], never, claims);
}

/** A claim we would not make, or a phrase the client said never to
 * say, in any of these words; or null. */
export function wordsWhy(all: readonly string[], never: readonly string[],
  claims: readonly ClaimProof[] = []): string | null {
  const claim = all.find((x) => claimIn(x, claims));
  if (claim) return `a claim we do not make: "${claim}"`;
  const said = never.find((n) => n.trim() && all.some((x) =>
    x.toLowerCase().includes(n.trim().toLowerCase())));
  return said ? `you asked us never to say "${said}"` : null;
}
