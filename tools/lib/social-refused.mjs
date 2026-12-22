// What the client questioned stays out for good (LEDGER 4zd): a thing
// they asked about is read from every comment of the order, and a later
// piece may not list it or ask a photographer for it.

// a client who doubts a thing: "what's the point of the keys?", "why the
// lamp?", "remove the cup". Asking for a thing to be bigger is no doubt.
export const DOUBT = new RegExp(`\\b(${['why', 'point of', 'relevant',
  'relevance', 'remove', 'take out', 'get rid', 'without',
  "don'?t (like|want|need)", 'do not (like|want|need)', 'no more',
  'unrelated', 'not relate', "(doesn'?t|don'?t|make no) (make )?sense"]
  .join('|')})\\b`, 'i');

// words of a doubting sentence that name no thing in a photograph
const PLAIN = new Set(('a all am an and any are at be been but by can could '
  + 'did do does doesn don for from get had has have he her here him his '
  + 'how i in is it its just like make me more my need no not of on one or '
  + 'our out point relate relevance relevant remove rid she should so some '
  + 'take than that the their them there these they thing this those to too '
  + 'unrelated us very want was we were what whats when where which who why '
  + 'will with without would you your sense picture photo image slide cover '
  + 'post piece caption text word headline line title colour color font '
  + 'background design idea').split(' '));

const singular = (x) => x.replace(/s$/, '');
const wordsOf = (t) => String(t ?? '').toLowerCase().match(/[a-z]+/g) ?? [];

/** The things the client has doubted, in every comment so far. */
export function doubtedWords(said = []) {
  const doubted = [said].flat().flatMap((t) => String(t ?? '')
    .split(/[.!?;\n]|\bbut\b/i).filter((s) => DOUBT.test(s)));
  return [...new Set(doubted.flatMap(wordsOf)
    .filter((w) => w.length > 2 && !PLAIN.has(w)
      && !PLAIN.has(singular(w)))
    .map(singular))];
}

// moments of a kind: once an idea built on one is refused, no other is
const MOMENTS = [['an incoming call from a client', new RegExp(
  ['\\b(the|a) (phone )?call\\b', '\\bon the (line|phone)\\b', '\\bringing\\b',
    '\\b(client|customer|phone)s?\\b[^.]{0,30}\\b(calls|calling|rings)\\b']
    .join('|'), 'i')]];

function momentFaults(w, passed) {
  const opening = [w.campaign?.idea, w.campaign?.scene?.moment,
    w.design?.copy?.en?.headline].join(' . ');
  return MOMENTS.filter(([, re]) => passed.some((x) => re.test(x))
    && re.test(opening)).map(([what, re]) => `the client refused an idea `
    + `built on ${what}: open on another kind of moment, and do not write `
    + `"${opening.match(re)[0]}"`);
}

/** A doubted thing listed again or asked of the photographer, and a kind
 * of moment the client refused. */
export function refusedFaults(said, w, passed = []) {
  const places = { things: (w.campaign?.things ?? []).map((x) => x?.thing)
    .join(' '), picture: [w.picture, ...(w.design?.slides ?? [])
    .map((s) => s.picture)].join(' ') };
  const things = doubtedWords(said).flatMap((thing) => Object.entries(places)
    .filter(([, t]) => wordsOf(t).map(singular).includes(thing))
    .map(([where]) => `the client questioned the ${thing}: it may not be `
      + `in \`${where}\` again, in any form`)).slice(0, 6);
  return [...things, ...momentFaults(w, passed)];
}
