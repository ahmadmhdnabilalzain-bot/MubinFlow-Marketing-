// The checks every ad's words pass before a client sees them, whether
// our copywriter wrote them or the client changed them: both languages
// there, the lengths the platforms take, no claim we would not make and
// nothing the client said never to say. A reader of claims looks at the
// same words after this (`ads-preflight`).
import type { AdsSearchWords } from "./ads-ports";

export type AdWords = { en: string; ar: string; search?: AdsSearchWords };

const CLAIM = new RegExp("\\b(best|first|guaranteed?|number one|cheapest)"
  + "\\b|#\\s?1\\b|أفضل|الأفضل|مضمون|الأول|أرخص", "i");
const ARABIC = /[\u0600-\u06FF]/;
const LISTS = [["headlines", 3, 15, 30], ["descriptions", 2, 4, 90],
  ["keywords", 1, 50, 80]] as const;

/** Why these words may not be shown or run, or null. */
export function adWordsWhy(w: AdWords, never: readonly string[] = []):
string | null {
  if (!w.en.trim() || !w.ar.trim()) return "both languages are needed";
  if (w.en.length > 200 || w.ar.length > 200) return "the ad is too long";
  if (!ARABIC.test(w.ar)) return "the Arabic holds no Arabic";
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
