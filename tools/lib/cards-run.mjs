// The card path's run (LEDGER 4yg), stage 1, steps 1 to 4 of the
// review: the sheet, three writers, the gates, the reader and the blind
// ranking, down to six cards. Fewer than five left drafts once more;
// still fewer holds with the reasons: no short or weak set is shown.
// The model, the network and the spend context come in as `d`:
// { ask, models, job, jobsRoot }. Nothing here reads a network.
import { cardsForOrder } from './concept-card-lines.mjs';
import { draftCards, gateCards, seatsOf, STEP_CARDS, writerSystem, writerTask,
} from './concept-cards.mjs';
import { conceptSheet } from './concept-sheet.mjs';
import { KEEP, rankCards, rankSystem, rankTask, readFresh, SHOW,
  STEP_SELECT,
} from './concept-select.mjs';
import { fillCard, slotTable } from './concept-slots.mjs';
import { EXPECTED_OUT_TOKENS, estimateSeatCalls } from './seat-cost.mjs';
import { sentText } from './call-size.mjs';
import { FRESH_SYSTEM, freshTask } from './fresh-eyes.mjs';

/** The price class of a model name (the table of seat-cost.mjs). */
const aliasOf = (m) => (/opus/.test(m) ? 'opus' : /haiku/.test(m)
  ? 'haiku' : 'sonnet');
const OUT_USD_PER_M = { sonnet: 15, opus: 25, haiku: 5 };
/** Four cards come to about this many output tokens. */
const CARDS_OUT_TOKENS = 1300;
const MAX_ROUNDS = 2;

/** What one run is expected to cost, before any call: each call's
 * cold-cache estimate (seat-cost.mjs) plus the longer reply of the
 * writers; a second round is the worst case. Not a limit (4ui). */
export function preflight(order, models) {
  const sheet = conceptSheet(order);
  const t = slotTable(order);
  // each call is sized as it will be sent: the door's rules and guides
  // with the caller's words, the first call and a cached one apart
  const sized = (call, model, role, step, system, task) => {
    const sent = sentText({ role, service: 'website', step, order, system,
      task });
    const got = estimateSeatCalls(aliasOf(model), sent.system, sent.message);
    return { call, model, tokens: got.tokens, usd: got.firstUsd,
      cachedUsd: got.cachedUsd };
  };
  const writers = seatsOf(models).map((s) => {
    const c = sized(`writer ${s.lens}`, s.model, s.role, STEP_CARDS,
      writerSystem(s), writerTask(sheet.text, s));
    const extra = (CARDS_OUT_TOKENS - EXPECTED_OUT_TOKENS) / 1e6
      * OUT_USD_PER_M[aliasOf(s.model)];
    return { ...c, usd: c.usd + extra, cachedUsd: c.cachedUsd + extra };
  });
  const stub = Array.from({ length: 9 }, (_, i) => ({ id: `card-${i}`,
    idea: 'x'.repeat(100), firstScreen: 'x'.repeat(300),
    headline: 'x'.repeat(60), lead: 'x'.repeat(150),
    look: 'x'.repeat(200), motion: 'x'.repeat(100),
    sectorPattern: 'x'.repeat(100) }));
  const fresh = sized('reader (text)', models.sonnet, 'creative-director',
    STEP_SELECT, FRESH_SYSTEM, freshTask(stub.map((c) => ({ id: c.id,
      headline: c.headline, message: c.lead,
      heroTreatment: c.firstScreen, layout: [] }))));
  const rank = sized('blind ranking', models.cd, 'creative-director',
    STEP_SELECT,
    rankSystem, rankTask(stub.slice(0, 8), t, sheet.text));
  const calls = [...writers, fresh, rank];
  const one = calls.reduce((n, c) => n + c.usd, 0);
  return { sheetBytes: sheet.bytes, calls, oneRoundUsd: round(one),
    worstCaseUsd: round(round(one) * MAX_ROUNDS) };
}
const round = (n) => Math.round(n * 1e4) / 1e4;

/** One selection over the cards that stand: the reader, then the
 * ranking. { stands, dropped, ranked, costUsd }. */
async function choose(order, cards, sheet, d) {
  const fresh = await readFresh(order, cards, d);
  if (fresh.stands.length === 0) return { ...fresh, ranked: [],
    costUsd: fresh.costUsd };
  const rank = await rankCards(order, fresh.stands, sheet.text, d);
  return { ...fresh, ranked: rank.kept, costUsd: fresh.costUsd
    + rank.costUsd };
}

/** The whole run. Resolves with the record to file: { status: 'ready' |
 * 'held', reasons, rounds, sheetBytes, seats, drafted, gateDropped,
 * readerDropped, kept: [{ id, lens, total, scores, filled }], shown,
 * spare, costUsd }. */
export async function runCards(order, d) {
  const rec = { rounds: 0, seats: [], drafted: 0, gateDropped: [],
    readerDropped: [], costUsd: 0 };
  let cards = [];
  let ch = { ranked: [] };
  let sheet;
  while (rec.rounds < MAX_ROUNDS && ch.ranked.length < SHOW) {
    rec.rounds += 1;
    const r = await draftCards(order, d, rec.rounds);
    sheet = r.sheet;
    rec.sheetBytes ??= r.sheet.bytes;
    rec.seats.push(...r.seats.map(({ cards: c, ...s }) => ({ ...s,
      round: rec.rounds, cards: c.length })));
    rec.drafted += r.cards.length;
    cards = [...cards, ...cardsForOrder(order, r.cards)];
    const g = gateCards(order, cards);
    rec.gateDropped = g.dropped;
    ch = await choose(order, g.kept, sheet, d);
    rec.readerDropped = ch.dropped;
    rec.costUsd += ch.costUsd;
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
  ...rec.gateDropped.map((x) => `${x.id}: ${x.faults[0]}`),
  ...rec.readerDropped.map((x) => `${x.id}: ${x.faults[0]}`)];
  return { ...rec, status: held ? 'held' : 'ready',
    reasons: held ? [`${kept.length} of ${cards.length} cards survived; `
      + `${SHOW} are needed; no set is shown`, ...why] : [],
    kept: kept.slice(0, KEEP),
    shown: held ? [] : kept.slice(0, SHOW).map((k) => k.id),
    spare: kept[SHOW]?.id ?? null, costUsd: Math.round(rec.costUsd * 1e4)
      / 1e4 };
}
