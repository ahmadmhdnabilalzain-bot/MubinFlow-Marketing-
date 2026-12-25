// The card path's run (LEDGER 4yg), stage 1, steps 1 to 4 of the
// review: the sheet, three writers, the gates, the reader and the blind
// ranking, down to six cards. Fewer than five left drafts once more;
// still fewer holds with the reasons: no short or weak set is shown.
// The model, the network and the spend context come in as `d`:
// { ask, models, job, jobsRoot }. Nothing here reads a network.
import { waitedCards } from './cards-waiting.mjs';
import { talkProblems } from './talks.mjs';
import { answerDrops, RANKER, READER } from './cards-drop-talk.mjs';
import { cardsForOrder } from './concept-card-lines.mjs';
import { meaningRead } from './card-meaning.mjs';
import { reviewRanked, seatOf, sendTwinsBack } from './cards-review.mjs';
import { reviewCalls } from './cards-review-cost.mjs';
import { draftCards, seatsOf, STEP_CARDS, writerSystem, writerTask,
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
/** The first writing and at most two remakes (LEDGER 4uc). */
const MAX_ROUNDS = 3;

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
  const fresh = sized('reader (text)', models.sonnet, 'quality-reviewer',
    STEP_SELECT, FRESH_SYSTEM, freshTask(stub.map((c) => ({ id: c.id,
      headline: c.headline, message: c.lead,
      heroTreatment: c.firstScreen, layout: [] }))));
  const rank = sized('blind ranking', models.cd, 'creative-director',
    STEP_SELECT,
    rankSystem, rankTask(stub.slice(0, 8), t, sheet.text));
  const calls = [...writers, fresh, rank,
    ...reviewCalls(order, models, writers, rank)];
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

/** The writers of the dropped cards among `ids` answer their droppers;
 * resolves with the ids whose drop was taken back. */
function talkDrops(rec, ids, key, d) {
  const now = (list) => list.filter((x) => ids.has(x.id));
  return answerDrops([[READER, now(rec.readerDropped)],
    [RANKER, now(rec.judgeDropped)]], key, d, seatOf(d.models),
  rec.talks ??= []);
}

const droppedIds = (rec) => new Set([...rec.readerDropped,
  ...rec.judgeDropped].map((x) => x.id));

/** A drop taken back is judged again as any card is; it buys no writing.
 * One talk each is held on what this second reading drops: a drop taken
 * back twice stays out, named among the reasons. */
async function judgedAgain(order, rec, at, d) {
  const { back, round, stood, sheet, cards, prior, ids } = at;
  const without = (list) => list.filter((x) => !back.has(x.id));
  rec.readerDropped = without(rec.readerDropped);
  rec.judgeDropped = without(rec.judgeDropped);
  const held = droppedIds(rec);
  const ch = await choose(order, stood.filter((c) => !held.has(c.id)), sheet,
    d, prior);
  rec.readerDropped = [...rec.readerDropped, ...whole(ch.dropped, cards)];
  rec.judgeDropped.push(...whole(ch.below, cards));
  rec.costUsd += ch.costUsd;
  const fresh = new Set([...droppedIds(rec)].filter((id) => !held.has(id)
    && ids.has(id)));
  await talkDrops(rec, fresh, `${round}-again`, d);
  return ch;
}

/** The whole run. Resolves with the record to file: { status: 'ready' |
 * 'held', reasons, rounds, sheetBytes, seats, drafted, gateDropped,
 * readerDropped, judgeDropped, kept: [{ id, lens, total, scores,
 * filled }], shown, spare, costUsd }. */
export async function runCards(order, d) {
  const waited = await waitedCards(order, d.filed, d, filledBy(order));
  if (waited) return waited;
  const rec = { rounds: 0, seats: [], drafted: 0, gateDropped: [],
    readerDropped: [], judgeDropped: [], ruleReads: {}, costUsd: 0 };
  let cards = [];
  let stood = [];
  let ch = { ranked: [] };
  let sheet;
  let turned;
  // every seat that lost a card writes once more; a third writing only
  // while the set is short
  while (rec.rounds === 0 || (rec.rounds < MAX_ROUNDS && turned.length
    && (rec.rounds < 2 || ch.ranked.length < SHOW))) {
    rec.rounds += 1;
    const r = await draftCards(order, d, rec.rounds, turned);
    sheet = r.sheet;
    rec.sheetBytes ??= r.sheet.bytes;
    rec.seats.push(...r.seats.map(({ cards: c, ...s }) => ({ ...s,
      round: rec.rounds, cards: c.length })));
    rec.drafted += r.cards.length;
    cards = [...cards, ...cardsForOrder(order, r.cards)];
    const out = new Set(rec.judgeDropped.map((x) => x.id));
    // each card is read once; a card read before keeps its verdict
    const g = await meaningRead(order, cards.slice(cards.length
      - r.cards.length), d, seatOf(d.models));
    rec.costUsd += g.costUsd;
    Object.assign(rec.ruleReads, g.records);
    stood = [...stood, ...g.kept].filter((c) => !out.has(c.id));
    rec.gateDropped.push(...whole(g.dropped, cards));
    // the same headline sends the later card back; it is not refused
    stood = await sendTwinsBack(order, stood, d, rec);
    const prior = new Map(ch.ranked.map((x) => [x.card.id,
      { total: x.total, scores: x.scores }]));
    ch = await choose(order, stood, r.sheet, d, prior);
    rec.readerDropped = whole(ch.dropped, cards);
    rec.judgeDropped.push(...whole(ch.below, cards));
    rec.costUsd += ch.costUsd;
    const ids = new Set(r.cards.map((c) => c.id));
    const back = await talkDrops(rec, ids, rec.rounds, d);
    if (back.size) {
      ch = await judgedAgain(order, rec, { back, ids, stood, cards,
        round: rec.rounds, sheet: r.sheet, prior: new Map([...prior,
          ...ch.ranked.map((x) => [x.card.id,
            { total: x.total, scores: x.scores }])]) }, d);
    }
    turned = turnedOf(rec, r);
  }
  // draft, review, adjust, score again: only that reaches a picture
  ch = { ...ch, ranked: await reviewRanked(order, ch.ranked, sheet, d,
    rec) };
  rec.costUsd += rec.seats.reduce((n, s) => n + s.costUsd, 0);
  return finish(order, rec, ch, cards);
}

/** A kept card as the record holds it. */
const filledBy = (order) => {
  const t = slotTable(order);
  return ({ card, total, scores }) => {
    const { planCallId, ...words } = card;
    return { id: card.id, lens: card.lens, planCallId, total, scores,
      filled: fillCard(words, t) };
  };
};

export function finish(order, rec, ch, cards) {
  const kept = ch.ranked.map(filledBy(order));
  const open = talkProblems(rec.talks);
  const held = kept.length < SHOW || open.length > 0;
  const why = [...open, ...rec.seats.filter((s) => s.error)
    .map((s) => `writer ${
      s.lens} (round ${s.round}): ${s.error}`),
  ...[...rec.gateDropped, ...rec.readerDropped, ...rec.judgeDropped]
    .map((x) => `${x.id}: ${x.faults[0]}`)];
  return { ...rec, status: held ? 'held' : 'ready',
    reasons: held ? [`${kept.length} of ${cards.length} cards survived; `
      + `${SHOW} are needed; no set is shown; after two remakes this is a `
      + 'matter for the team', ...why] : [],
    kept: kept.slice(0, KEEP),
    shown: held ? [] : kept.slice(0, SHOW).map((k) => k.id),
    spare: kept[SHOW]?.id ?? null, costUsd: Math.round(rec.costUsd * 1e4)
      / 1e4 };
}
