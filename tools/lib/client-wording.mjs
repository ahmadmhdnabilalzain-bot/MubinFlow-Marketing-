// A client's own change to words already approved ("remove the word
// see"). It is filed on the order as `wording` and read into every
// document the site is built from, so the approved design stands and is
// not made or paid for again. Each entry: { from, to, by, said, on,
// models }, where `from` and `to` are { en, ar }.
const list = (v) => (Array.isArray(v) ? v : []);

const pairs = (order) => list(order?.wording).flatMap((w) =>
  Object.keys(w.to).map((lang) => [w.from[lang], w.to[lang]]));

const inText = (text, swaps) => swaps.reduce((t, [from, to]) =>
  t.replaceAll(from, () => to), text);

const walk = (v, swaps) => {
  if (typeof v === 'string') return inText(v, swaps);
  if (Array.isArray(v)) return v.map((x) => walk(x, swaps));
  if (v === null || typeof v !== 'object') return v;
  return Object.fromEntries(Object.entries(v)
    .map(([k, x]) => [k, walk(x, swaps)]));
};

/** `doc` as it reads with the client's later wording in it. */
export function withWording(doc, order) {
  const swaps = pairs(order);
  return swaps.length ? walk(doc, swaps) : doc;
}

const holds = (doc, words) => JSON.stringify(doc).includes(
  JSON.stringify(words).slice(1, -1));

const texts = (v) => (typeof v === 'string' ? [v]
  : v && typeof v === 'object' ? Object.values(v).flatMap(texts) : []);

const END = /(?<=[.!?؟])\s+|\n+/;
const holding = (text, words) => {
  const own = text.split(END).filter((s) => s.includes(words));
  // words that run over a sentence's end are read in their whole text
  return own.length ? own : [text];
};

/** The whole sentences of `doc` that hold `words`: a reader judges a
 * phrase where it stands, not alone. */
export const sentencesWith = (doc, words) => [...new Set(texts(doc)
  .filter((t) => t.includes(words)).flatMap((t) => holding(t, words)))];

/** Why a change cannot be filed; [] when it can. `doc`: the filed copy
 * as it reads now. */
export function wordingFaults(change, doc) {
  const { from = {}, to = {}, by, said } = change;
  const faults = ['en', 'ar'].flatMap((lang) => {
    if (!from[lang] || !to[lang]) return [`${lang}: give the words as they `
      + 'stand and as they should read, in both languages'];
    return holds(doc, from[lang]) ? []
      : [`${lang}: the approved text does not hold "${from[lang]}"`];
  });
  if (from.en === to.en && from.ar === to.ar) faults.push('nothing changes');
  return by && said ? faults
    : [...faults, 'say who asked for it and in which words'];
}
