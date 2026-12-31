// Which parts of a returned website copy each open point is about
// (W-SITE-DOCS). One routing call; every point is placed or says why it
// cannot be. A part with no point is kept as it was, at no cost.
import { pointWords } from './point-words.mjs';
import { isDeepStrictEqual } from 'node:util';
import { LEGAL } from './site-facts.mjs';
import { askedBy, askItems, asksOf } from './site-remake.mjs';
import { seatRepaired } from './site-seat.mjs';

const list = (v) => (Array.isArray(v) ? v : []);
export const NONE = 'none';
/** Made by code, never by a writer: a point may name one, and is told as
 * open when the part comes back as it was. */
export const CODE_MADE = ['legalChanges', 'claimsList'];

/** An older version's note was answered with that version, and its
 * reader did not raise it again: only a blocking point outlives one. */
const stands = (p, version) => p.state === 'open' && (p.kind !== 'note'
  || p.version === undefined || p.version === version);

/** Every open point of the returned version, and the client's asks. */
export const pointsOf = (envelope, order) => [
  ...list(envelope.ledger).filter((p) => stands(p, envelope.version))
    .map((p) => ({ id: p.id, section: p.section,
      text: pointWords(p) })),
  ...askPoints(envelope, order)];

/** The asks as points, each under the name of who asked. */
const askPoints = (envelope, order) => {
  const from = askItems(envelope);
  return asksOf(envelope, order).map((text, i) => ({ id: `client-${i + 1}`,
    text: `${askedBy(from[i].ours)}${text}` }));
};

export const ROUTE_RULES = 'A reviewer returned website copy. For '
  + 'each point, name every '
  + 'part whose words must change to answer it: a point about several pages '
  + 'names each of them. Where no listed part can answer it, name only '
  + '"none" and say why in full. Code itself makes or adds: a '
  + 'product page\'s questions and answers, the home page\'s company, '
  + 'product and closing sections, the footer lines, the contact form\'s '
  + 'words, the legal pages\' names and search text, the claims list and '
  + 'the language switch. A point about one of these is answered: name its '
  + 'page or listed part, never "none"; for a legal page name '
  + '"legalChanges", for the claims list "claimsList". Answer one JSON '
  + 'object '
  + '{"routes":[{"point","parts":[],"why"}]}, one for each point.';

const routeOf = (a, id) => list(a.routes).find((r) => r.point === id);

const faultsOf = (points, parts) => (a) => points.flatMap(({ id }) => {
  const r = routeOf(a, id);
  const named = list(r?.parts);
  const fault = (named.length === 0 && 'has no part')
    || (named.some((p) => p !== NONE && !parts.includes(p))
      && 'names a part that is not listed')
    || (named.includes(NONE) && !String(r.why ?? '').trim()
      && 'gives no reason');
  return fault ? [{ field: 'routes', fault: `${id}: ${fault}` }] : [];
});

/** { of: Map(part -> points), unplaced: [{ id, why }] }. */
export async function routed(ctx, facts, points, written, version) {
  const parts = [...written, ...CODE_MADE];
  const a = await seatRepaired(ctx, { role: 'copywriter',
    step: `route-v${version}`, system: ROUTE_RULES, facts,
    task: `Parts: ${JSON.stringify(parts)}\n[POINTS]\n${
      JSON.stringify(points)}\n[END POINTS]` }, faultsOf(points, parts));
  const of = new Map(parts.map((part) => [part, points.filter(({ id }) =>
    routeOf(a, id).parts.includes(part))]));
  return { of, unplaced: points
    .filter(({ id }) => routeOf(a, id).parts.includes(NONE))
    .map(({ id }) => ({ id, why: String(routeOf(a, id).why).trim() })) };
}

/** The points as a seat reads them. */
export const listed = (points) => points
  .map((p) => `- ${p.id}: ${p.text}`).join('\n');

const partOf = (body, key) => {
  if (key.startsWith('/')) return body.pages.find((p) => p.path === key);
  if (key !== 'legalChanges') return body[key];
  // the legal pages' names and search text are ours; their text is not
  return [body[key], body.pages.filter((p) => LEGAL.test(p.heading))];
};

/** The points whose every part, written or made by code, came back as it
 * was: told as such, never passed off as answered. */
export function ignored(points, of, was, now) {
  return points.filter(({ id }) => {
    const parts = [...of].filter(([, its]) => its.some((p) => p.id === id))
      .map(([key]) => key);
    return parts.length > 0 && parts.every((key) =>
      isDeepStrictEqual(partOf(was, key), partOf(now, key)));
  }).map(({ id }) => ({ id, why: 'the writer left its parts as they were.' }));
}
