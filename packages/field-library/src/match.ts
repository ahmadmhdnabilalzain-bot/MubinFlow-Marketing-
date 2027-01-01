import { CITIES, CITY_WORDS } from "./cities";
import { LEAVES } from "./map";
import type { CityId, Leaf } from "./types";

export interface Match {
  leafId: string | null;
  cityId: CityId | null;
  confidence: number;
  reasons: string[];
  alternatives: string[];
}

const NONE = { leafId: null, confidence: 0, alternatives: [] };

function norm(s: string): string {
  return s.toLowerCase().replace(/\s+/g, " ");
}

const GENERIC = ["clinic", "restaurant", "centre", "center", "services",
  "trading", "company", "studio", "shop", "store"];

/** Never a stem: "hospitality" is no hospital. */
const WHOLE = ["hospital"];

/** Latin words match at the start of a word (stems such as "orthodont"
 * stay); one of three letters or fewer must be the whole word. Arabic
 * carries its article on the word, so it matches anywhere. */
function has(text: string, word: string): boolean {
  const w = norm(word);
  if (!/^[\x20-\x7eé]+$/.test(w)) return text.includes(w);
  const safe = w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const end = w.length <= 3 || WHOLE.includes(w) ? "s?(?![a-z])" : "";
  return new RegExp(`(^|[^a-z])${safe}${end}`).test(text);
}

function weight(word: string): number {
  if (GENERIC.includes(word)) return 1;
  return word.length >= 6 ? 2 : 1;
}

/** Each leaf's score. A field with no phrase of its own does not count
 * a word inside another field's phrase ("real estate brokerage"). */
function scored(text: string): { l: Leaf; r: [number, string[]] }[] {
  const all = LEAVES.map((l) => ({ l,
    hits: l.activities.filter((w) => has(text, w)) }));
  const phrases = all.flatMap((x) => x.hits).filter((w) => w.includes(" "));
  return all.map(({ l, hits }) => {
    const own = hits.some((w) => w.includes(" ")) ? hits
      : hits.filter((w) => !phrases.some((p) => p.includes(w)));
    return { l, r: [own.reduce((n, w) => n + weight(w), 0), own] };
  });
}

function findCity(place: string): [CityId | null, string[]] {
  const text = norm(place);
  for (const c of CITIES) {
    const word = CITY_WORDS[c.id].find((w) => has(text, w));
    if (word) return [c.id, [`place text carries "${word}"`]];
  }
  return [null, ["no city found in the place text"]];
}

/** A licence's activities and place -> a leaf and a city, or no match. */
export function matchLicence(activities: string[], place: string): Match {
  const [cityId, cityWhy] = findCity(place);
  const text = norm(activities.join(" ; "));
  const ranked = scored(text)
    .filter((x) => x.r[0] > 0).sort((a, b) => b.r[0] - a.r[0]);
  const top = ranked[0];
  if (!top) {
    return { ...NONE, cityId, reasons: ["no activity word matches a " +
      "field", ...cityWhy] };
  }
  const second = ranked[1]?.r[0] ?? 0;
  const confidence = round((top.r[0] - second) / (top.r[0] + second) *
    Math.min(1, top.r[0] / 3) * (cityId ? 1 : 0.8));
  const reasons = [`matched ${top.r[1].map((h) => `"${h}"`).join(", ")}`,
    ...cityWhy];
  if (confidence < 0.2) {
    return { ...NONE, cityId, reasons: ["too close to call", ...reasons],
      alternatives: ranked.slice(0, 3).map((x) => x.l.id) };
  }
  return { leafId: top.l.id, cityId, confidence, reasons,
    alternatives: ranked.slice(1, 4).map((x) => x.l.id) };
}

function round(n: number): number {
  return Math.round(n * 100) / 100;
}
