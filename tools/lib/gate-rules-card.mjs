// The gates a concept card meets (LEDGER 4yg, 4lc): the subset of the
// concept gate list (gate-rules-concept.mjs) that applies to a card, as
// data, registered as the step `concept-card` so `artifact_check`
// serves a writer's draft and the host drops a failing card. No gate is
// loosened: a card is the concept's fields cut down, the gates read the
// same functions on the card with its slots filled. The fact gates have
// nothing to refuse on a card but a typed fact: those are slots.
import { sizeFaults } from './ambition-gate.mjs';
import { aiFaults } from './ai-word.mjs';
import { briefItemsOf, coverageFaults } from './brief-coverage.mjs';
import { overlap } from './concept-breadth.mjs';
import { conceptCopyFaults } from './concept-copy.mjs';
import { IDEA_SAME } from './concept-distinct.mjs';
import { wholeOfferFaults } from './concept-whole-offer.mjs';
import { stockOf } from './card-effects.mjs';
import { arabicFaults, buildFaults, headlineTwin, moduleFaults,
  reachFaults } from './card-text-rules.mjs';
import { fillCard, slotFaults, slotTable } from './concept-slots.mjs';
import { patternFaults } from './fresh-eyes.mjs';
import { liveOnly, liveOnlyFaults } from './live-only.mjs';
import { AA, contrastProblems } from './make-concept-design.mjs';
import { CARD_WORDS_AIM } from './aims.mjs';
import { rivalNames } from './concept-rivals.mjs';
import { withInkAndGround } from './brand-pair.mjs';
import { brandKept } from './brand-source.mjs';
import { suiteRecordOf } from './visual-flow-council.mjs';
import fs from 'node:fs';

const list = (v) => (Array.isArray(v) ? v : []);
export const CARD_ART = 'concept-card';
const FIELDS = ['idea', 'firstScreen', 'headline', 'lead', 'look', 'motion',
  'sectorPattern'];
const words = (c) => FIELDS.map((f) => String(c[f] ?? '')).join(' ')
  .split(/\s+/).filter(Boolean).length;
const cardsOf = (body) => list(body?.cards);
const idOf = (c, i) => c.id ?? `#${i + 1}`;
const patternOf = (c) => String(c.sectorPattern ?? '').split(':')[0].trim();

/** A card as the concept gates read a concept: its fields on theirs,
 * the slots filled, `at` naming it. */
export const asConcept = (card, t, id) => {
  const f = fillCard(card, t);
  return { id, headline: f.headline, message: f.lead, centralIdea: f.idea,
    heroTreatment: f.firstScreen, shows: '', lookAndFeel: f.look,
    motion: f.motion, sectorPattern: patternOf(f) };
};

const withCtx = (c) => ({ t: slotTable(c.order), order: c.order,
  suite: suiteRecordOf(c.order) });
const each = (c, fn) => {
  const x = withCtx(c);
  return cardsOf(c.body).flatMap((card, i) => fn(card, idOf(card, i), x));
};
const featuresOf = (order) => {
  try { return JSON.parse(fs.readFileSync(order.productFeatures?.file,
    'utf8')).features ?? {}; } catch { return {}; }
};
const namedRivals = (order, text) => rivalNames(order).filter((n) =>
  new RegExp(`(?<![\\w-])${n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`
    + '(?![\\w-])', 'i').test(text));
const textOf = (card) => FIELDS.map((f) => card[f]).join('\n');

/** Palette: every colour a card names is one the client kept. */
export function keptColourFaults(card, id, order) {
  const own = brandKept(order)?.colours;
  if (!own) return [];
  const kept = withInkAndGround(own);
  const full = (h) => (h.length === 3 ? [...h].map((c) => c + c).join('')
    : h).toUpperCase();
  return [...new Set([...String(card.look ?? '')
    .matchAll(/#([0-9a-f]{6}|[0-9a-f]{3})\b/gi)].map((m) => full(m[1])))]
    .filter((h) => !kept.includes(h))
    .map((h) => `card ${id}: look names #${h}, which is not one of the `
      + `kept colours (${kept.map((k) => `#${k}`).join(', ')}) (am-23)`);
}

/** Two cards that say the same thing: the later is the fault. */
export function distinctCardFaults(cards) {
  const out = [];
  cards.forEach((b, j) => cards.slice(0, j).forEach((a, i) => {
    const twin = headlineTwin(a.headline, b.headline);
    if (twin) out.push(`card ${idOf(b, j)} says what card ${idOf(a, i)} `
      + `says: ${twin}`);
    const o = overlap(`${a.idea} ${a.firstScreen}`,
      `${b.idea} ${b.firstScreen}`);
    if (o >= IDEA_SAME) out.push(`card ${idOf(b, j)} says what card ${
      idOf(a, i)} says (${Math.round(o * 100)}% of the same words, `
      + `${Math.round(IDEA_SAME * 100)}% is the limit); a card is a `
      + 'different first screen, not another wording (4rf)');
  }));
  return out;
}

/** Every gate of the card step: { id, ledger, by, checks, run(ctx) },
 * ctx: { order, body: { cards } }. */
export const CARD_GATES = [
  { id: 'card-facts', ledger: '4yg', by: 'code',
    checks: 'Every fact is a slot: product names, marks, the brief\'s '
      + 'actions and the client\'s name are written `{product:N}`, '
      + '`{status:N}` (only where the offer lists one), '
      + '`{action:primary}`, `{action:secondary}`, `{brand}`; a year, a '
      + 'web address, a licence or a copyright line is never typed.',
    run: (c) => each(c, (card, id, x) => slotFaults({ ...card, id },
      x.t)) },
  { id: 'card-size', ledger: '4yg', by: 'code',
    checks: `A card holds every one of its seven fields; aim for about ${
      CARD_WORDS_AIM} words.`,
    run: (c) => each(c, (card, id) => FIELDS.filter((f) => !String(
      card[f] ?? '').trim()).map((f) => `card ${id}: ${f} is empty`)) },
  { id: 'card-reach', ledger: '5ag', by: 'code',
    checks: '`reaches` says how the card reaches the reference sites of its '
      + 'sector; `studyLines` quotes, word for word and parted by ||, the '
      + 'lines of the cases it opened that it used.',
    run: (c) => each(c, (card, id) => reachFaults(card, id)) },
  { id: 'card-build', ledger: '5bb', by: 'code',
    checks: '`phone` says what the phone does; `carries` is one of live '
      + '3D, film, 3D made in advance.',
    run: (c) => each(c, (card, id) => buildFaults(card, id)) },
  { id: 'card-arabic', ledger: '4qg', by: 'code',
    checks: 'When the client\'s site has Arabic, `headlineAr` and `leadAr` '
      + 'give the headline and lead in Arabic, as text beside the picture.',
    run: (c) => each(c, (card, id) => arabicFaults(card, id, c.order)) },
  { id: 'card-modules', ledger: '4zg', by: 'code',
    checks: 'A complete system is never worded as modules.',
    run: (c) => each(c, (card, id) => moduleFaults([textOf(card),
      card.reaches, card.phone].join(' '), id)) },
  { id: 'card-ai-word', ledger: '4yb', by: 'code',
    checks: 'The word "AI" is never the headline idea or the emphasis of '
      + 'a card, and appears only where a sentence says a product '
      + 'integrates with AI tools; "smart" leads.',
    run: (c) => each(c, (card, id, x) => aiFaults(asConcept(card, x.t,
      id), `card ${id}`)) },
  { id: 'card-ambition', ledger: '4rb', by: 'code',
    checks: 'No line frames the client or the work as small, modest, '
      + 'simple, basic or limited, or lowers the bar.',
    run: (c) => each(c, (card, id) => sizeFaults(textOf(card),
      `card ${id}`)) },
  { id: 'card-sector-pattern', ledger: '4xt', by: 'code',
    checks: 'A card\'s `sectorPattern` begins with one of the sheet\'s '
      + 'patterns, word for word, then a colon and why it fits.',
    lists: (c) => ({ 'sector patterns': list(
      c.order.sectorPatterns?.names) }),
    run: (c) => each(c, (card, id) => patternFaults({ id,
      sectorPattern: patternOf(card) },
    c.order.sectorPatterns?.names ?? [])) },
  { id: 'card-live-only', ledger: '4ya', by: 'code',
    checks: 'When the record holds only live products, a card shows those '
      + 'products alone: nothing later, no count of more to come.',
    run: (c) => each(c, (card, id, x) => liveOnlyFaults(asConcept(card,
      x.t, id), x.suite)) },
  { id: 'card-coverage', ledger: '4xs', by: 'code',
    checks: 'Every card carries every product of the brief, and its '
      + '`firstScreen` names every product slot.',
    lists: (c) => ({ 'brief products, as slots': briefItemsOf(c.order,
      suiteRecordOf(c.order)).map((_, i) => `{product:${i + 1}}`) }),
    run: (c) => each(c, (card, id, x) => coverageFaults(asConcept(card,
      x.t, id), briefItemsOf(x.order, x.suite),
      { liveOnly: liveOnly(x.suite) })) },
  { id: 'card-whole-offer', ledger: '4xr', by: 'code',
    checks: 'A card presents the whole offer: its headline and idea speak '
      + 'for the family, and a feature of one product is said of that '
      + 'product by its slot.',
    run: (c) => each(c, (card, id, x) => (x.suite ? wholeOfferFaults(
      asConcept(card, x.t, id), x.suite, featuresOf(x.order))
      : [])) },
  { id: 'card-design', ledger: 'am-23', by: 'code',
    checks: 'Every text colour in `look` is written `#RRGGBB on #RRGGBB`, '
      + 'meets the contrast below, and every colour is one the client '
      + 'kept.',
    limits: { 'contrast, at least': `${AA}:1` },
    run: (c) => each(c, (card, id) => [...contrastProblems(card.look,
      `card ${id}`), ...keptColourFaults(card, id, c.order)]) },
  { id: 'card-copy', ledger: '4qm', by: 'code',
    checks: 'On our own site, the headline and lead read as a first '
      + 'screen: a word for the offer, the audience or the outcome. Aim '
      + 'for a headline of 3 to 12 words and a lead of 12 to 35.',
    run: (c) => (c.order.job !== 'agency-only' ? [] : each(c, (card, id,
      x) => conceptCopyFaults(asConcept(card, x.t, id)))) },
  { id: 'card-stock', ledger: '4rf', by: 'code',
    checks: 'No stock look or word the library keeps on its list.',
    run: (c) => each(c, (card, id, x) => stockOf(textOf(fillCard(card,
      x.t))).map((s) => `card ${id} carries ${s}, a default every `
      + 'site reaches for; choose something of this business (4rf)')) },
  { id: 'card-rivals', ledger: '4yj', by: 'code',
    checks: 'No card names a rival or a craft benchmark of the order\'s '
      + 'sheet: they are read, never named on a page.',
    run: (c) => each(c, (card, id) => namedRivals(c.order, textOf(card))
      .filter((n, _, all) => !all.some((m) => m !== n && n.includes(m)))
      .map((n) => `card ${id} names "${n}"; a rival is never named on `
        + 'a page (4yj)')) },
  { id: 'card-distinct', ledger: '4rf', by: 'code',
    checks: 'No two cards of a batch say the same thing: a card is a '
      + 'different first screen.',
    limits: { 'word overlap, below': `${Math.round(IDEA_SAME * 100)}%` },
    run: (c) => distinctCardFaults(cardsOf(c.body)) },
];
