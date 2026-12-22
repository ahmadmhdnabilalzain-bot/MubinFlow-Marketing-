// What a piece may not hold, whoever the client (LEDGER 4zd): an object
// that only stands for something, and the same list of features twice.

// objects photographed to mean something else; a trade that deals in one
// names it in its own brief, and then it is no stand-in
const PROPS = ['folders?', 'binders?', 'puzzles?( pieces?)?', 'light ?bulbs?',
  'chess( pieces?)?', 'rockets?', 'compass(es)?', 'mazes?', 'knots?',
  'tangled \\w+', 'jigsaws?', 'dominoe?s?', 'printouts?',
  '(client|paper|customer) files?'];
const MEANS = /\b(stands? for|standing for|symboli[sz]\w+|metaphor\w*)\b/i;

const pictures = (w) => [w.picture,
  ...(w.design?.slides ?? []).map((s) => s.picture)].filter(Boolean)
  .join(' . ');

export function standInFaults(w, brief) {
  const own = JSON.stringify([brief?.business, brief?.sector]).toLowerCase();
  const seen = pictures(w);
  const found = PROPS.map((p) => seen.match(new RegExp(`\\b(${p})\\b`, 'i')))
    .filter((m) => m && !own.includes(m[0].toLowerCase())).map((m) => m[0]);
  const meant = [seen, ...(w.campaign?.things ?? []).map((x) => x?.why)]
    .map((t) => String(t ?? '').match(MEANS)?.[0]).filter(Boolean);
  return [...new Set([...found, ...meant])].map((x) => `the picture brief `
    + `uses a stand-in (${JSON.stringify(x)}): show the real thing that `
    + 'happens, never an object that only stands for something');
}

// "orders, stock and drivers": three or more named one after another
const LIST = /(?:[\w-]+(?: [\w-]+)?, )+[\w-]+(?: [\w-]+)? and [\w-]+/g;
const ARABIC_LIST = /(?:[^،.!؟\n]+، ?)+[^،.!؟\n]+? و\p{L}+/gu;
const itemsOf = (t) => [
  ...(t.match(LIST) ?? []).flatMap((x) => x.toLowerCase()
    .split(/, | and /).map((i) => i.split(' ').at(-1))),
  ...(t.match(ARABIC_LIST) ?? []).flatMap((x) => x.split(/، ?| و/)
    .map((i) => i.trim().split(' ').at(-1).replace(/^ال/, '')))];

const placesOf = (w, lang) => [w.design?.copy,
  ...(w.design?.slides ?? [])]
  .map((f) => Object.values(f?.[lang] ?? {}).join('. '))
  .concat(w.caption?.[lang] ?? '').map((t) => t.toLowerCase());

function listedTwice(places) {
  // two places each holding a list, three of its names the same
  const lists = places.map((t) => new Set(itemsOf(t)));
  return places.filter((_, i) => lists.some((other, j) => i !== j
    && [...lists[i]].filter((x) => other.has(x)).length >= 3));
}

/** The frames' and caption's words: the features are listed once only. */
export function listFaults(w) {
  return ['en', 'ar'].flatMap((lang) => {
    const listing = listedTwice(placesOf(w, lang));
    return listing.length > 1 ? ['the list of features stands '
      + `${listing.length} times (${listing.map((t) => JSON.stringify(
        t.slice(0, 60))).join(', ')}): once in a piece is enough, on one `
      + 'frame or in the caption'] : [];
  });
}
