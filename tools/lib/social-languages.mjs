// The one place that decides the languages of a social piece (LEDGER
// 4yz): English alone unless the order's brief asks otherwise. Every
// other file asks here.
const NAMES = { en: 'English', ar: 'Arabic' };
const ALLOWED = ['en', 'ar', 'en,ar'];

/** ['en'], ['ar'] or ['en', 'ar']; the first is the main one. */
export function languagesOf(brief) {
  const v = brief?.languages;
  if (v === undefined) return ['en'];
  if (!Array.isArray(v) || !ALLOWED.includes(v.join(','))) {
    throw new Error(`the brief's languages are ${JSON.stringify(v)}: `
      + 'they must be ["en"], ["ar"] or ["en", "ar"]');
  }
  return [...v];
}

export const namesOf = (langs, by = ' and ') =>
  langs.map((l) => NAMES[l]).join(by);

/** The file name's mark: the main picture has none. */
export const fileTag = (lang, langs) => lang === langs[0] ? '' : `-${lang}`;

const obj = (v) => v && typeof v === 'object' && !Array.isArray(v);
const keep = (o, langs) => {
  if (obj(o)) for (const l of Object.keys(NAMES)) {
    if (!langs.includes(l)) delete o[l];
  }
};

/** Takes out of a written piece, in place, what was not asked for. */
export function onlyAsked(w, langs) {
  const d = w.design;
  for (const x of [w.caption, d?.copy, d?.trend?.reply, d?.trend?.labels,
    ...(d?.slides ?? []), ...(d?.variants?.hooks ?? []),
    ...(d?.variants?.ctas ?? []), d?.loop?.line]) keep(x, langs);
  return w;
}

/** The asked languages a caption does not hold. */
export const lostCaptions = (caption, langs) => langs.filter((l) =>
  typeof caption?.[l] !== 'string' || !caption[l].trim());

/** A spoken or moving word in a language the order did not ask for. */
export function filmLanguageFaults(w, langs) {
  const out = [];
  const walk = (v, key) => {
    if (['lang', 'language', 'dub'].includes(key) && NAMES[v]) {
      if (!langs.includes(v)) out.push(`${key} "${v}" is not a language `
        + `of this order: use ${langs.map((l) => `"${l}"`).join(' or ')}`);
    } else if (v && typeof v === 'object') {
      for (const [k, x] of Object.entries(v)) walk(x, k);
    }
  };
  walk([w.motion, w.film]);
  return out;
}
