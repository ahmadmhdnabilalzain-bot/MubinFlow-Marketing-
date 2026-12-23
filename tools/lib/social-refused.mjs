// What the client refused stays out for good (LEDGER 4zd): a thing is
// refused only when the client refuses that thing, as the reader of their
// comment says in a fixed shape; never a word picked out of their
// sentence, and never their own product, trade or offer.
import { wordsOfPiece } from './social-positioning.mjs';

const singular = (x) => x.replace(/(?<=.{3})s$/, '');
const wordsOf = (t) => (String(t ?? '').toLowerCase()
  .match(/\p{L}+/gu) ?? []).map(singular);

/** Every word that says what this client is and sells. */
export function ownWords(brief = {}) {
  const facts = (brief.clientFacts ?? []).filter((f) => ['business',
    'product', 'difference'].includes(f.about)).map((f) => f.say);
  return new Set(wordsOf([brief.business, brief.sector, brief.offer,
    ...brief.productNames ?? [], ...facts,
    ...(brief.facts?.offers ?? []).map((f) => f.say),
    ...[brief.positioning?.difference ?? []].flat().map((x) => x.say)]
    .join(' ')));
}

/** The refused things that are not the client's own: the thing named last
 * ("reception bell" is a bell) may not be what the client sells. */
export function notOwn(things, brief) {
  const own = ownWords(brief);
  return [...new Set(things.map((t) => wordsOf(t).join(' '))
    .filter((t) => t && !own.has(t.split(' ').at(-1))))];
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

/** A refused thing listed again or asked of the photographer, and a kind
 * of moment the client refused. */
export function refusedFaults(things, w, passed = []) {
  const places = { things: (w.campaign?.things ?? []).map((x) => x?.thing)
    .join(' '), picture: [w.picture, ...(w.design?.slides ?? [])
    .map((s) => s.picture), JSON.stringify([w.adScript, w.film] ?? '')]
    .join(' '),
  words: wordsOfPiece(w).join(' . ') };
  const found = [things ?? []].flat().filter(Boolean)
    .flatMap((thing) => Object.entries(places)
      .filter(([, t]) => ` ${wordsOf(t).join(' ')} `.includes(
        ` ${wordsOf(thing).join(' ')} `))
      .map(([where]) => `the client refused the ${thing}: it may not be `
        + `in \`${where}\` again, in any form`)).slice(0, 6);
  return [...found, ...momentFaults(w, passed)];
}
