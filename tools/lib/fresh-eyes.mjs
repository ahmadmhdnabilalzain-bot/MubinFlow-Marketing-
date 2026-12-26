// The fresh-eyes check (LEDGER 4xt) and the sector-pattern check. A
// reader that has not seen the brief reads each concept's first-screen
// description and names the sector and the offer; a concept it cannot
// read as the client's business goes back. Pure but for the seam that
// asks the reader.
import { judgingObject } from './judging-object.mjs';
const list = (v) => (Array.isArray(v) ? v : []);

/** The first screen of a concept in words, and nothing of the brief. */
export const firstScreenOf = (c) => [`Headline: ${c.headline}`,
  c.message ? `Line: ${c.message}` : '',
  c.heroTreatment ? `Hero: ${c.heroTreatment}` : '',
  c.shows ? `Notes: ${c.shows}` : '',
  `Page order: ${list(c.layout).slice(0, 4).join(' > ')}`]
  .filter(Boolean).join('\n');

export const FRESH_SYSTEM = 'You are a visitor who has never heard of the '
  + 'company. You know nothing but what is written below.';

/** The reader's task: descriptions only, no brief, no client facts. */
export const freshTask = (concepts) => 'Below are the first screens of '
  + `${concepts.length} company web pages, each described in words. For `
  + 'each, say in a few words what sector the company is in and what it '
  + 'offers, judged only from the description. Answer JSON only: '
  + '{"<id>": {"sector": "...", "offer": "..."}}.\n\n'
  + concepts.map((c) => `[${c.id}]\n${firstScreenOf(c)}`).join('\n\n');

/** The answers out of the reader's text; throws when it is not JSON. */
export function freshAnswers(text) {
  const got = judgingObject(String(text));
  if (!got) throw new Error('the fresh-eyes reader did not answer in JSON');
  return got;
}

const hit = (said, terms) => list(terms).some((t) => new RegExp(t, 'i')
  .test(String(said ?? '')));

/** The concepts the reader could not read as the client's business.
 * `expect`: { sector: [patterns], offer: [patterns] }. */
export function freshFaults(answers, concepts, expect) {
  return concepts.flatMap((c) => {
    const a = answers?.[c.id];
    if (!a) return [`concept ${c.id}: the fresh-eyes reader gave no answer`];
    const bad = [];
    if (!hit(a.sector, expect.sector)) bad.push('sector');
    if (!hit(a.offer, expect.offer)) bad.push('offer');
    return bad.length === 0 ? [] : [`concept ${c.id}: a reader who had `
      + `not seen the brief took it for "${a.sector}" offering "${
        a.offer}", so the ${bad.join(' and ')} is not clear at first `
      + 'glance; make the first screen read as the client\'s own '
      + 'business (4xt)'];
  });
}

/** Why a concept does not name a sector pattern of the order's list. */
export function patternFaults(c, names) {
  if (list(names).length === 0) return [];
  if (!c.sectorPattern) return [`concept ${c.id}: it names no sector `
    + `pattern (one of: ${names.join(', ')}) (4xt)`];
  return names.includes(c.sectorPattern) ? [] : [`concept ${c.id}: `
    + `"${c.sectorPattern}" is not one of the sector patterns: ${
      names.join(', ')} (4xt)`];
}
