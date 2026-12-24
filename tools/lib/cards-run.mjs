// The card path's run (LEDGER 4yg), stage 1, steps 1 to 4 of the
// review: the sheet, three writers, the gates, the reader and the blind
// ranking, down to six cards. Fewer than five left drafts once more;
// still fewer holds with the reasons: no short or weak set is shown.
// The model, the network and the spend context come in as `d`:
// { ask, models, job, jobsRoot }. Nothing here reads a network.
import { cardsForOrder } from './concept-card-lines.mjs';
import { draftCards, gateCards, seatsOf, writerSystem, writerTask,
} from './concept-cards.mjs';
import { conceptSheet } from './concept-sheet.mjs';
import { KEEP, rankCards, rankSystem, rankTask, readFresh, SHOW,
} from './concept-select.mjs';
import { fillCard, slotTable } from './concept-slots.mjs';
import { EXPECTED_OUT_TOKENS, estimateSeatUsd } from './seat-cost.mjs';
import { FRESH_SYSTEM, freshTask } from './fresh-eyes.mjs';

/** The price class of a model name (the table of seat-cost.mjs). */
const aliasOf = (m) => (/opus/.test(m) ? 'opus' : /haiku/.test(m)
  ? 'haiku' : 'sonnet');
const OUT_USD_PER_M = { sonnet: 15, opus: 25, haiku: 5 };
/** Four cards come to about this many output tokens. */
const CARDS_OUT_TOKENS = 1300;
/** The first writing and at most two remakes (LEDGER 4uc). */
const MAX_ROUNDS = 3;

/** What one run is expected to cost, before any call: each call's
 * cold-cache estimate (seat-cost.mjs) plus the longer reply of the
 * writers; a second round is the worst case. Not a limit (4ui). */
export function preflight(order, models) {
  const sheet = conceptSheet(order);
  const t = slotTable(order);
  const writers = seatsOf(models).map((s) => ({ call: `writer ${s.lens}`,
    model: s.model, usd: estimateSeatUsd(aliasOf(s.model),
      writerSystem(s), writerTask(sheet.text, s))
      + (CARDS_OUT_TOKENS - EXPECTED_OUT_TOKENS) / 1e6
      * OUT_USD_PER_M[aliasOf(s.model)] }));
  const stub = Array.from({ length: 9 }, (_, i) => ({ id: `card-${i}`,
    idea: 'x'.repeat(100), firstScreen: 'x'.repeat(300),
    headline: 'x'.repeat(60), lead: 'x'.repeat(150),
    look: 'x'.repeat(200), motion: 'x'.repeat(100),
    sectorPattern: 'x'.repeat(100) }));
  const fresh = estimateSeatUsd(aliasOf(models.sonnet), FRESH_SYSTEM,
    freshTask(stub.map((c) => ({ id: c.id, headline: c.headline,
      message: c.lead, heroTreatment: c.firstScreen, layout: [] }))));
  const rank = estimateSeatUsd(aliasOf(models.cd), rankSystem, rankTask(
    stub.slice(0, 8), t, sheet.text));
  const calls = [...writers, { call: 'reader (text)', model: models.sonnet,
    usd: fresh }, { call: 'blind ranking', model: models.cd, usd: rank }];
  const one = calls.reduce((n, c) => n + c.usd, 0);
  return { sheetBytes: sheet.bytes, calls, oneRoundUsd: round(one),
    worstCaseUsd: round(round(one) * MAX_ROUNDS) };
}
const round = (n) => Math.round(n * 1e4) / 1e4;

/** One selection over the cards that stand: the reader, then the
 * ranking. { stands, dropped, ranked, below, costUsd }. */
async function choose(order, cards, sheet, d, prior) {
  const fresh = await readFresh(order, cards, d);
  if (fresh.stands.length === 0) return { ...fresh, ranked: [], below: [],
    costUsd: fresh.costUsd };
  const rank = await rankCards(order, fresh.stands, sheet.text, d, prior);
  return { ...fresh, ranked: rank.kept, below: rank.below,
    costUsd: fresh.costUsd + rank.costUsd };
}

/** The dropped cards with their whole drafts, kept on file. */
const whole = (dropped, cards) => dropped.map((x) => ({ ...x,
  draft: cards.find((c) => c.id === x.id) }));

/** What the seats that lost cards in this round are told. */
function turnedOf(rec, round) {
  const fresh = new Set(round.cards.map((c) => c.id));
  const lost = [...rec.gateDropped, ...rec.readerDropped,
    ...rec.judgeDropped].filter((x) => fresh.has(x.id))
    .map((x) => ({ lens: x.draft.lens, headline: x.draft.headline,
      faults: x.faults }));
  return [...lost, ...round.seats.filter((s) => s.error)
    .map((s) => ({ lens: s.lens, headline: '', faults: [s.error] }))];
}

/** The whole run. Resolves with the record to file: { status: 'ready' |
 * 'held', reasons, rounds, sheetBytes, seats, drafted, gateDropped,
 * readerDropped, judgeDropped, kept: [{ id, lens, total, scores,
 * filled }], shown, spare, costUsd }. */
export async function runCards(order, d) {
  const rec = { rounds: 0, seats: [], drafted: 0, gateDropped: [],
    readerDropped: [], judgeDropped: [], costUsd: 0 };
  let cards = [];
  let ch = { ranked: [] };
  let turned;
  // every seat that lost a card writes once more; a third writing only
  // while the set is short
  while (rec.rounds === 0 || (rec.rounds < MAX_ROUNDS && turned.length
    && (rec.rounds < 2 || ch.ranked.length < SHOW))) {
    rec.rounds += 1;
    const r = await draftCards(order, d, rec.rounds, turned);
    rec.sheetBytes ??= r.sheet.bytes;
    rec.seats.push(...r.seats.map(({ cards: c, ...s }) => ({ ...s,
      round: rec.rounds, cards: c.length })));
    rec.drafted += r.cards.length;
    cards = [...cards, ...cardsForOrder(order, r.cards)];
    const out = new Set(rec.judgeDropped.map((x) => x.id));
    const g = gateCards(order, cards.filter((c) => !out.has(c.id)));
    rec.gateDropped = whole(g.dropped, cards);
    const prior = new Map(ch.ranked.map((x) => [x.card.id,
      { total: x.total, scores: x.scores }]));
    ch = await choose(order, g.kept, r.sheet, d, prior);
    rec.readerDropped = whole(ch.dropped, cards);
    rec.judgeDropped.push(...whole(ch.below, cards));
    rec.costUsd += ch.costUsd;
    turned = turnedOf(rec, r);
  }
  rec.costUsd += rec.seats.reduce((n, s) => n + s.costUsd, 0);
  return finish(order, rec, ch, cards);
}

function finish(order, rec, ch, cards) {
  const t = slotTable(order);
  const kept = ch.ranked.map(({ card, total, scores }) => {
    const { planCallId, ...words } = card;
    return { id: card.id, lens: card.lens, planCallId, total, scores,
      filled: fillCard(words, t) };
  });
  const held = kept.length < SHOW;
  const why = [...rec.seats.filter((s) => s.error).map((s) => `writer ${
    s.lens} (round ${s.round}): ${s.error}`),
  ...[...rec.gateDropped, ...rec.readerDropped, ...rec.judgeDropped]
    .map((x) => `${x.id}: ${x.faults[0]}`)];
  return { ...rec, status: held ? 'held' : 'ready',
    reasons: held ? [`${kept.length} of ${cards.length} cards survived; `
      + `${SHOW} are needed; no set is shown; after two remakes this is a `
      + 'matter for the team', ...why].map((x) => x.slice(0, 2000)) : [],
    kept: kept.slice(0, KEEP),
    shown: held ? [] : kept.slice(0, SHOW).map((k) => k.id),
    spare: kept[SHOW]?.id ?? null, costUsd: Math.round(rec.costUsd * 1e4)
      / 1e4 };
}
