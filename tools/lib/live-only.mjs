// LEDGER 4ya: when the order's suite record holds no coming or next
// product (a site that shows only its live products), no concept
// carries a roadmap, a "coming soon" mark or a "+N more" count. Pure.
const list = (v) => (Array.isArray(v) ? v : []);
const text = (v) => {
  if (typeof v === 'string') return v;
  if (Array.isArray(v)) return v.map(text).join('\n');
  if (v && typeof v === 'object') return Object.values(v).map(text)
    .join('\n');
  return '';
};
// Arabic: "soon" (qariban) and "road map" (kharitat al-tariq).
const AR_LATER = '\u0642\u0631\u064a\u0628\u0627|\u0642\u0631\u064a'
  + '\u0628\u064b\u0627|\u062e\u0627\u0631\u0637\u0629\\s+'
  + '\u0627\u0644\u0637\u0631\u064a\u0642';
export const LATER = new RegExp('(?:coming|launching|arriving)[- ]soon|'
  + 'roadmap|\\bnext up\\b|'
  + `\\+\\s*\\d+\\s+(?:more|further)|${AR_LATER}`, 'i');
// a negation counts only just before the word, inside its own clause
const NOT_SAID = new RegExp('\\b(?:no|not|never|without|nothing|none)\\b'
  + `[^.,:;!?]{0,30}?(?:${LATER.source})`, 'gi');
/** The sentence still shows a later product once negations are out. */
const shows = (s) => LATER.test(s.replace(NOT_SAID, ' '));

/** True when the record shows only live products. */
export const liveOnly = (suite) => !!suite && list(suite.live).length > 0
  && list(suite.next).length === 0 && list(suite.coming).length === 0
  && suite.comingCount === undefined;

/** The sentences of a concept that show a later product, unnegated. */
export function liveOnlyFaults(c, suite) {
  if (!liveOnly(suite)) return [];
  const body = text({ ...c, corrections: undefined, distinct: undefined,
    rejectedWhy: undefined });
  return [...new Set(body.split(/(?<=[.;\n])\s*/)
    .filter(shows)
    .map((s) => `concept ${c.id}: the site shows only its live products `
      + `and this line shows more ("${s.trim().slice(0, 80)}") (4ya)`))];
}
