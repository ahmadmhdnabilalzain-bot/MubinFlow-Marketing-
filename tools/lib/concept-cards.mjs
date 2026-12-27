// The card writers (LEDGER 4yg): three seats, one call each, in
// parallel, four cards each. A writer reads the concept sheet and
// nothing else: no packs, no lessons, no rival libraries, no ban lists,
// no earlier versions, no other writer's work. The model, the network
// (`ask`) and the spend context are passed in; nothing here reaches a
// network itself. A card's word hits are notes to the rule reader
// (card-meaning.mjs, 5br); only an exact fact is refused by code.
import { isSilence } from './seat-silence.mjs';
import { NOTE_GATES } from './card-meaning.mjs';
import { withUsage } from './usage.mjs';
import { CARD_ART, distinctCardFaults } from './gate-rules-card.mjs';
import { gateFindings } from './gate-rules.mjs';
import { conceptSheet, SHEET_MAX_BYTES } from './concept-sheet.mjs';
import { estimateSeatTokens } from './seat-cost.mjs';
import { writerSystem } from './card-write.mjs';
import { warnOver } from './size-warn.mjs';
import { CARD_ASK, cardExactFaults } from './opening-moments.mjs';
import { studyIndex } from './study-lines.mjs';
import { ARABIC_FIELDS, CARRIES, EXTRA, hasArabic,
} from './card-text-rules.mjs';

/** The spend step of the writers (its own line on the job's usage). */
export const STEP_CARDS = 'concept-cards';
/** A draft call's input may not pass this many tokens (a test fails). */
export const DRAFT_TOKENS_MAX = 20_000;
export const FIELDS = ['idea', 'firstScreen', 'headline', 'lead', 'look',
  'motion', 'suits', 'sectorPattern'];
/** How the page's movement is made: the client's pick chooses it. */
export const SUITS = ['live-3d', 'film', 'made-3d'];
const SUITS_ASK = '`motion` says in plain words how the page moves and '
  + 'what the visitor sees or does. `suits` is exactly one of: live-3d '
  + '(a 3D scene the visitor can act on), film (a filmed clip), made-3d '
  + '(3D rendered in advance, where realism matters most). Picking the '
  + 'card is the client choosing it, so never ask them again.';
/** `carries` (5bb) is read from `suits`, in the same order: one answer. */
const ASKED = EXTRA.filter((f) => f !== 'carries');
export const PER_WRITER = 4;

/** The three seats: a lens each, a model each (`m.cd` the creative
 * director's, `m.sonnet` the other two), a role for the spend line. */
export const seatsOf = (m) => [
  { lens: 'product-led', tag: 'p', model: m.cd, role: 'creative-director',
    angle: 'The working product screen is the picture: start from the '
      + 'real screens on file and what they let a visitor see at once.' },
  { lens: 'sector-led', tag: 's', model: m.sonnet,
    role: 'marketing-strategist',
    angle: 'Start from one sector pattern of the list: what a visitor '
      + 'of this sector expects to see first, done freshly.' },
  { lens: 'brand-led', tag: 'b', model: m.sonnet, role: 'copywriter',
    angle: 'Start from the client\'s own words and taste: the feeling '
      + 'the brand asks for, carried by the first screen.' }];
export { writerSystem };

/** What is asked beside the seven fields (5af, 5ag, 5bb, 4qg). */
const beside = (arabic) => 'reaches: how it reaches the reference sites of '
  + 'its sector; studyLines: the words you took from the studied sites '
  + `listed below, as written there, parted by ||; phone: what the `
  + `phone does.${arabic
    ? ' headlineAr, leadAr: the headline and lead in Arabic.' : ''}`;

/** A seat's cards that were turned away, with why: written again. */
const remade = (turned) => (turned?.length ? '\n\n## Turned away, with the '
  + `reasons; write new cards that answer them\n${turned.map((x) => `- "${
    x.headline}": ${x.faults.join('; ')}`).join('\n')}` : '');

/** The task of one writer: the sheet, the lens and the answer shape. */
export const writerTask = (sheet, seat, { arabic, turned } = {}) =>
  `${sheet}\n\n## Your lens: ${seat.lens}\n${seat.angle}${remade(turned)}`
  + `\n\nAnswer JSON only: {"cards": [ ${PER_WRITER} objects, each with `
  + `exactly the keys ${[...FIELDS, ...ASKED, ...(arabic ? ARABIC_FIELDS
    : [])].join(', ')}, every value a string ]}. ${beside(arabic)} `
  + `${SUITS_ASK}${CARD_ASK}`;

/** The four cards out of a writer's text, or a thrown reason. */
export function parseCards(text) {
  const m = /\{[\s\S]*\}/.exec(String(text));
  let o;
  try { o = JSON.parse(m ? m[0] : text); } catch {
    throw new Error('the writer did not answer in JSON');
  }
  const cards = Array.isArray(o?.cards) ? o.cards : [];
  if (cards.length !== PER_WRITER) {
    throw new Error(`the writer gave ${cards.length} cards, not ${
      PER_WRITER}`);
  }
  return cards.map((c) => {
    const bad = FIELDS.filter((f) => typeof c?.[f] !== 'string'
      || !c[f].trim());
    if (bad.length > 0) throw new Error(`a card lacks ${bad.join(', ')}`);
    const at = SUITS.indexOf(c.suits.trim());
    if (at < 0) {
      throw new Error(`a card suits none of ${SUITS.join(', ')}`);
    }
    // the gates, not the parser, drop a card that lacks one of these
    return { ...Object.fromEntries([...FIELDS, ...EXTRA, ...ARABIC_FIELDS]
      .filter((f) => typeof c[f] === 'string').map((f) => [f, c[f].trim()])),
    carries: CARRIES[at] };
  });
}

/** The input tokens one draft call carries (the command's own too). */
export const draftTokens = (sheet, seat) => estimateSeatTokens(
  writerSystem(seat), writerTask(sheet, seat));

async function writeOne(seat, sheet, round, d, extra) {
  const call = () => d.ask({ work: 'concept-cards',
    model: seat.model, system: writerSystem(seat),
    task: writerTask(sheet, seat, extra), cardWrite: true });
  let costUsd = 0;
  try {
    const r = await withUsage({ job: d.job, step: STEP_CARDS,
      role: seat.role, service: 'website', root: d.jobsRoot }, call);
    costUsd = r.costUsd ?? 0;
    const cards = parseCards(r.text).map((c, i) => ({
      id: `card-${seat.tag}${round > 1 ? round : ''}-${i + 1}`,
      lens: seat.lens, planCallId: r.callId, ...c }));
    return { lens: seat.lens, model: r.model ?? seat.model, cards,
      costUsd };
  } catch (e) {
    // silence ends the step at the first silent writer, waiting for none
    if (isSilence(e)) throw e;
    return { lens: seat.lens, model: seat.model, cards: [], costUsd,
      error: e.message };
  }
}

/** One round of drafting: the sheet (a warning past 8 KB, 4yi), the three
 * writers at once. { sheet, seats: [{ lens, model, cards, costUsd,
 * error? }], cards }. `d`: { ask, models, job, jobsRoot }. */
export async function draftCards(order, d, round = 1, turned) {
  const sheet = conceptSheet(order);
  warnOver('the concept sheet', sheet.bytes, SHEET_MAX_BYTES);
  const arabic = hasArabic(order);
  // one index of the studies, a line each, goes with the sheet (4yg)
  const sent = `${sheet.text}\n\n${studyIndex(order).text}`;
  // a later round asks only the seats that lost cards, with the reasons
  const seats = await Promise.all(seatsOf(d.models)
    .filter((s) => !turned || turned.some((x) => x.lens === s.lens))
    .map((s) => writeOne(s, sent, round, d, { arabic,
      turned: turned?.filter((x) => x.lens === s.lens) })));
  return { sheet, seats, cards: seats.flatMap((s) => s.cards) };
}

/** The cards that stand the gates and the faults of those that do not:
 * { kept, dropped: [{ id, faults }], again }. Each card meets every gate
 * by itself; `again` names the later of two that say one thing. */
export function gateCards(order, cards,
  studies = studyIndex(order).studies) {
  const dropped = [];
  const stands = cards.filter((c) => {
    const faults = gateFindings(CARD_ART, { order, body: { cards: [c] } })
      // a word found is a note for the rule reader, not a drop (5br)
      .filter((f) => f.gate !== 'card-distinct' && !NOTE_GATES.has(f.gate))
      .map((f) => f.fault).concat(cardExactFaults(c, studies));
    if (faults.length > 0) dropped.push({ id: c.id, faults });
    return faults.length === 0;
  });
  // the later of two that say one thing goes back to its writer: a note
  const again = [];
  stands.forEach((b, j) => {
    const a = stands.slice(0, j).find((x) => distinctCardFaults([x, b])
      .length > 0);
    if (a) again.push({ id: b.id, faults: distinctCardFaults([a, b]) });
  });
  return { kept: stands, dropped, again };
}

/** Gives the card gates to an agent's `artifact_check`, the way the
 * concept gates are given (am-40): the host `w` runs them on a draft
 * `{ cards }`. */
export const registerCardGates = (w, order) => w.gates?.set(CARD_ART,
  (body) => gateFindings(CARD_ART, { order, body }).map((f) => f.fault));
