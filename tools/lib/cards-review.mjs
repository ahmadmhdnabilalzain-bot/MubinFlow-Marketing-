// After the first ranking (LEDGER 4ty, 4uc, 5br): a twin goes back to its
// writer; each ranked card is adjusted on the ranking's notes and scored
// again, so 90 holds for what is shown; a card below goes back as a talk
// (cards-talk.mjs), then the next ranked card takes its place; and the
// five are read whole once more before any picture.
import { adjustCards, meaningRead } from './card-meaning.mjs';
import { talkCards } from './cards-talk.mjs';
import { seatsOf, writerSystem } from './concept-cards.mjs';
import { conceptSheet } from './concept-sheet.mjs';
import { rankCards, SHOW } from './concept-select.mjs';
import { distinctCardFaults } from './gate-rules-card.mjs';

/** The card's own writer, who corrects it. */
export const seatOf = (models) => (c) => {
  const s = seatsOf(models).find((x) => x.lens === c.lens);
  return { model: s.model, role: s.role, system: writerSystem(s) };
};

/** What one adjustment leaves on the record. */
function filed(rec, got, cards) {
  rec.adjusted = [...rec.adjusted ?? [], ...got.adjusted ?? []];
  rec.gateDropped.push(...got.dropped.map((x) => ({ ...x,
    draft: cards.find((c) => c.id === x.id) })));
  Object.assign(rec.ruleReads, got.records);
  rec.costUsd += got.costUsd;
}

const swap = (cards, got) => cards.filter((c) => !got.dropped
  .some((x) => x.id === c.id)).map((c) => got.kept
  .find((x) => x.id === c.id) ?? c);

/** The later of two cards with one headline is sent back with the note.
 * It stays either way: the judge answers for every pair. */
export async function sendTwinsBack(order, cards, d, rec) {
  const notes = new Map();
  cards.forEach((b, j) => {
    const a = cards.slice(0, j).find((x) => distinctCardFaults([x, b])
      .length > 0);
    if (a) notes.set(b.id, distinctCardFaults([a, b]).join('; '));
  });
  if (!notes.size) return cards;
  const got = await adjustCards(order, cards.filter((c) => notes.has(c.id)),
    notes, d, seatOf(d.models));
  filed(rec, got, cards);
  return swap(cards, got);
}

const score = async (order, cards, sheet, d, rec, prior, notes) => {
  if (!cards.length) return { kept: [], below: [] };
  const got = await rankCards(order, cards, sheet.text, d, prior, notes);
  rec.costUsd += got.costUsd;
  return got;
};

async function adjusted(order, cards, notes, d, rec) {
  const got = await adjustCards(order, cards.filter((c) => notes.has(c.id)),
    notes, d, seatOf(d.models));
  filed(rec, got, cards);
  return swap(cards, got);
}

/** Adjust on the ranking's notes, score again; each note is a talk that
 * ends on the ranker's own score, or a ruling after three rounds. */
async function rescored(order, ranked, sheet, d, rec) {
  const why = new Map(ranked.filter((x) => x.scores?.why)
    .map((x) => [x.card.id, x.scores.why]));
  const cards = await adjusted(order, ranked.map((x) => x.card), why, d,
    rec);
  const got = await score(order, cards, sheet, d, rec, undefined, why);
  const out = await talkCards(ranked, why, { cards, got },
    mends(order, sheet, d, rec, why), { ...d, writerOf: seatOf(d.models) },
    rec.talks ??= []);
  rec.judgeDropped.push(...out.dropped);
  return out.kept;
}

/** The seats `talkCards` mends and scores with. */
const mends = (order, sheet, d, rec, why) => ({
  adjust: (now, notes) => adjusted(order, now, notes, d, rec),
  score: (now, prior) => score(order, now, sheet, d, rec, prior, why),
});

/** Cards a ruling went against, confirmed since: each writer reworks its
 * card once under the ruling and it is scored, as in the run. */
export function reworkRuled(order, dropped, d, rec) {
  const ranked = dropped.map((x) => ({ card: x.draft }));
  const talkOf = (id) => rec.talks.find((t) => t.id
    === `${d.job}/card-${id}`);
  const why = new Map(ranked.map((x) => [x.card.id,
    talkOf(x.card.id).question]));
  const first = { cards: ranked.map((x) => x.card),
    got: { kept: [], below: dropped.map(({ id, faults }) => ({ id,
      faults })) } };
  return talkCards(ranked, why, first,
    mends(order, conceptSheet(order), d, rec, why),
    { ...d, writerOf: seatOf(d.models) }, rec.talks);
}

/** The whole last read: a fault is a talk with the card's writer like any
 * other; a card still faulted at its end falls and the next ranked card
 * is read in its place. */
export async function lastRead(order, ranked, d, rec) {
  const passed = [];
  let rest = ranked;
  while (passed.length < SHOW && rest.length) {
    const take = rest.slice(0, SHOW - passed.length);
    rest = rest.slice(take.length);
    const got = await meaningRead(order, take.map((x) => x.card), d,
      seatOf(d.models));
    filed(rec, got, take.map((x) => x.card));
    const kept = new Map(got.kept.map((c) => [c.id, c]));
    passed.push(...take.filter((x) => kept.has(x.card.id))
      .map((x) => ({ ...x, card: kept.get(x.card.id) })));
  }
  return [...passed, ...rest];
}

/** The ranked cards as they may be pictured, best first. */
export async function reviewRanked(order, ranked, sheet, d, rec) {
  const scoredAgain = await rescored(order, ranked, sheet, d, rec);
  const final = await lastRead(order, scoredAgain, d, rec);
  const now = new Set(final.slice(0, SHOW).map((x) => x.card.id));
  const before = ranked.slice(0, SHOW).map((x) => x.card.id);
  const came = [...now].filter((id) => !before.includes(id));
  rec.replaced = before.filter((id) => !now.has(id)).map((id, i) => ({
    out: id, in: came[i] ?? null }));
  return final;
}
