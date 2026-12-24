// The checks every ad's words pass before a client sees them, whether
// our copywriter wrote them or the client changed them: both languages
// there, the lengths the platforms take, no claim we would not make and
// nothing the client said never to say. A reader of claims looks at the
// same words after this (`ads-preflight`).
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
const ARABIC = /[\u0600-\u06FF]/;
const LISTS = [["headlines", 3, 15, 30], ["descriptions", 2, 4, 90],
  ["keywords", 1, 50, 80]] as const;

/** Why these words may not be shown or run, or null. */
export function adWordsWhy(w: AdWords, never: readonly string[] = [],
  arabic = true): string | null {
  // Arabic only when the brief asks for it (4yz)
  if (!w.en.trim() || (arabic && !w.ar.trim())) {
    return "both languages are needed";
  }
  if (w.en.length > 200 || w.ar.length > 200) return "the ad is too long";
  if (w.ar.trim() && !ARABIC.test(w.ar)) return "the Arabic holds no Arabic";
  for (const [name, lo, hi, chars] of w.search ? LISTS : []) {
    const xs = w.search![name];
    if (xs.length < lo || xs.length > hi || xs.some((x) => !x.trim()
      || [...x].length > chars)) {
      return `${name}: ${lo} to ${hi}, at most ${chars} letters each`;
    }
  }
  const all = [w.en, w.ar, ...Object.values(w.search ?? {}).flat()];
  const claim = all.find((x) => CLAIM.test(x));
  if (claim) return `a claim we do not make: "${claim}"`;
  const said = never.find((n) => n.trim() && all.some((x) =>
    x.toLowerCase().includes(n.trim().toLowerCase())));
  return said ? `you asked us never to say "${said}"` : null;
}
