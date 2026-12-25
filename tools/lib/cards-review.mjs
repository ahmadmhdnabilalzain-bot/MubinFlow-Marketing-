// After the first ranking (LEDGER 4ty, 4uc, 5br): a twin goes back to its
// writer; each ranked card is adjusted on the ranking's notes and scored
// again, so 90 holds for what is shown; a card below goes back once more,
// then the next ranked card takes its place; and the five are read whole
// once more before any picture.
import { adjustCards, meaningRead } from './card-meaning.mjs';
import { seatsOf, writerSystem } from './concept-cards.mjs';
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

const score = async (order, cards, sheet, d, rec) => {
  if (!cards.length) return { kept: [], below: [] };
  const got = await rankCards(order, cards, sheet.text, d);
  rec.costUsd += got.costUsd;
  return got;
};

async function adjusted(order, cards, notes, d, rec) {
  const got = await adjustCards(order, cards.filter((c) => notes.has(c.id)),
    notes, d, seatOf(d.models));
  filed(rec, got, cards);
  return swap(cards, got);
}

/** Adjust, score again; what falls goes back once more. */
async function rescored(order, ranked, sheet, d, rec) {
  const cards = ranked.map((x) => x.card);
  const why = new Map(ranked.filter((x) => x.scores?.why)
    .map((x) => [x.card.id, x.scores.why]));
  let now = await adjusted(order, cards, why, d, rec);
  let got = await score(order, now, sheet, d, rec);
  if (!got.below.length) return got.kept;
  now = await adjusted(order, now, new Map(got.below.map((x) => [x.id,
    x.faults.join('; ')])), d, rec);
  got = await score(order, now, sheet, d, rec);
  rec.judgeDropped.push(...got.below.map((x) => ({ ...x,
    draft: now.find((c) => c.id === x.id) })));
  return got.kept;
}

/** The whole last read, mending nothing: a card with an open finding
 * falls and the next ranked card is read in its place. */
async function lastRead(order, ranked, d, rec) {
  const passed = [];
  let rest = ranked;
  while (passed.length < SHOW && rest.length) {
    const take = rest.slice(0, SHOW - passed.length);
    rest = rest.slice(take.length);
    const got = await meaningRead(order, take.map((x) => x.card), d,
      seatOf(d.models), { rounds: 0 });
    filed(rec, got, take.map((x) => x.card));
    passed.push(...take.filter((x) => got.kept.some((c) => c.id
      === x.card.id)));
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
