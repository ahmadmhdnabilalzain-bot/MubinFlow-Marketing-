// The written concepts for the owner (LEDGER 4xu): rendered from the
// filed website-concept record, never by hand. Pure: text in, text out.
// Per approved concept: name, idea, sector pattern, first screen, page
// order, how every product appears, motion and 3D in words.
import { aiFaults } from './ai-word.mjs';

const list = (v) => (Array.isArray(v) ? v : []);
const plain = (v) => String(v ?? '').replace(/\s+/g, ' ').trim();
const bullets = (items) => items.map((i) => `- ${plain(i)}`).join('\n');

/** Why this record cannot be written up; [] when it can. */
export function writtenProblems(body) {
  const five = approvedOf(body);
  if (five.length === 0) return ['the record holds no approved concept'];
  return [...aiFaults({ theIdea: body.theIdea }, 'the record'),
    ...five.flatMap((c) => [
    ...(c.sectorPattern ? [] : [`concept ${c.id}: no sector pattern`]),
    ...(c.suite ? [] : [`concept ${c.id}: no suite (products)`]),
    ...(list(c.layout).length > 0 ? [] : [`concept ${c.id}: no layout`]),
    ...aiFaults(c, `concept ${c.id}`)])];
}

export const approvedOf = (body) => list(body?.landingConcepts)
  .filter((c) => c.status === 'approved');

/** A sector pattern in plain words; the id `ai-front-door` never shows
 * (our copy never says "AI"). */
const PATTERN_WORDS = { 'ai-front-door': 'assistant-first front page' };
export const patternWords = (id) => PATTERN_WORDS[id]
  ?? String(id).replace(/-/g, ' ');

const nameOf = (c) => plain(c.name ?? c.angle ?? c.headline ?? c.id);

/** How each product of the signed brief appears in one concept. */
function productsOf(s) {
  const out = [];
  if (list(s.live).length) out.push(`Live: ${list(s.live).join('; ')}.`);
  if (list(s.next).length) out.push(`Next: ${list(s.next).join('; ')}.`);
  if (list(s.coming).length) {
    out.push(`Coming soon: ${list(s.coming).join('; ')}.`);
  }
  if (s.how) out.push(plain(s.how));
  return out.join(' ');
}

function conceptText(c, n) {
  const first = [c.headline && `Headline: ${plain(c.headline)}`,
    c.message && `Line: ${plain(c.message)}`,
    c.heroTreatment && `Hero: ${plain(c.heroTreatment)}`,
    c.shows && `Shows: ${plain(c.shows)}`].filter(Boolean);
  return [`## ${n}. ${nameOf(c)}`, '',
    `**Idea.** ${plain(c.centralIdea)}`, '',
    `**Sector pattern.** ${patternWords(c.sectorPattern)}`, '',
    '**First screen.**', bullets(first), '',
    '**Page order.**',
    list(c.layout).map((l, i) => `${i + 1}. ${plain(l)}`).join('\n'), '',
    `**Products.** ${productsOf(c.suite)}`, '',
    `**Motion and 3D.** ${plain(c.motion)} Hero in words: ${
      plain(c.heroTreatment)}`, ''].join('\n');
}

const BAD = [[/certif|complian|regulator|accredit/i, 'a compliance claim']];

/** The markdown of the written concepts, or throws with the reasons. */
export function renderConceptsWritten(record, client = 'our site') {
  const body = record?.body ?? record;
  const bad = writtenProblems(body);
  if (bad.length > 0) throw new Error(`cannot write up: ${bad.join('; ')}`);
  const five = approvedOf(body);
  const text = [`# Website concepts for ${client}`, '',
    plain(body.theIdea) ? `${plain(body.theIdea)}\n` : '',
    `${five.length} concepts, in words only: no picture, preview or 3D `
      + 'is made until you name which to make.', '',
    ...five.map((c, i) => conceptText(c, i + 1))].join('\n');
  const hit = BAD.filter(([re]) => re.test(text)).map(([, w]) => w);
  if (hit.length > 0) throw new Error(`the record's words carry ${hit
    .join(' and ')}; the creative director must change them`);
  return `${text.trimEnd()}\n`;
}
