// Which parts of a returned website copy each open point is about
// (W-SITE-DOCS). One routing call; every point is placed or says why it
// cannot be. A part with no point is kept as it was, at no cost.
import { isDeepStrictEqual } from 'node:util';
import { asksOf } from './site-remake.mjs';
import { seatRepaired } from './site-seat.mjs';

const list = (v) => (Array.isArray(v) ? v : []);
export const NONE = 'none';

/** Every open point of the returned version, and the client's asks. */
export const pointsOf = (envelope) => [
  ...list(envelope.ledger).filter((p) => p.state === 'open')
    .map((p) => ({ id: p.id, section: p.section, text: p.text })),
  ...asksOf(envelope).map((text, i) => ({ id: `client-${i + 1}`,
    text: `The client asks: ${text}` }))];

const RULES = 'A reviewer returned website copy. For each point, name every '
  + 'part whose words must change to answer it: a point about several pages '
  + 'names each of them. Where no listed part can answer it, name only '
  + '"none" and say why in one sentence. Code itself makes or adds: a '
  + 'product page\'s questions and answers, the home page\'s company, '
  + 'product and closing sections, the footer lines, the contact form\'s '
  + 'words, the legal pages\' names and search text, the claims list and '
  + 'the language switch. A point about one of these is answered: name its '
  + 'page or listed part, never "none"; for a legal page name '
  + '"legalChanges". Answer one JSON object '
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
export async function routed(ctx, facts, points, parts, version) {
  const a = await seatRepaired(ctx, { role: 'copywriter',
    step: `route-v${version}`, system: RULES, facts,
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

const partOf = (body, key) => (key.startsWith('/')
  ? body.pages.find((p) => p.path === key) : body[key]);

/** The points whose every part came back as it was: told as such, never
 * passed off as answered. */
export function ignored(points, of, was, now) {
  return points.filter(({ id }) => {
    const parts = [...of].filter(([, its]) => its.some((p) => p.id === id))
      .map(([key]) => key);
    return parts.length > 0 && parts.every((key) =>
      isDeepStrictEqual(partOf(was, key), partOf(now, key)));
  }).map(({ id }) => ({ id, why: 'the writer left its parts as they were.' }));
}
