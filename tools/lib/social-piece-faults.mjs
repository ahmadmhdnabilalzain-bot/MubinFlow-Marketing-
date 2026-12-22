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

// "orders, stock and drivers": three or more named one after another,
// found by splitting at the commas: no pattern that backtracks over text
const short = (t) => t.split(' ').length <= 2;
const lastWord = (t) => t.trim().split(' ').at(-1);

// the list that ends where `parts[i]` holds the joining word
function listAt(parts, i, join) {
  const [last, after] = parts[i].split(join);
  if (after === undefined || !short(last.trim())) return [];
  let from = i - 1;
  while (from > 0 && short(parts[from])) from--;
  if (from < 0) return [];
  return [...parts.slice(from, i), last, after.trim().split(' ')[0]]
    .map(lastWord);
}

const itemsIn = (sentence, comma, join) => {
  const parts = sentence.split(comma).map((x) => x.trim());
  return parts.flatMap((_, i) => (i ? listAt(parts, i, join) : []));
};

const itemsOf = (t) => t.split(/[.!?؟;:\n]+/).flatMap((s) => [
  ...itemsIn(s, ',', ' and '),
  ...itemsIn(s, '،', ' و').map((x) => x.replace(/^ال/, ''))]);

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
