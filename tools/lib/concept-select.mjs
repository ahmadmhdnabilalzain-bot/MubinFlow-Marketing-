// The choice (LEDGER 4yg): from the cards that stand the gates, a
// reader who has not seen the brief names what each company sells, and
// the creative director's seat ranks the rest blind to their writer on
// a fixed rubric. Six are kept. Fewer than five left is no set: the
// caller drafts once more, then holds with the reasons. The network
// (`ask`) is passed in. The reader's task and verdict are the 4xt
// ones of fresh-eyes.mjs, unchanged.
import { judgingObject } from './judging-object.mjs';
import fs from 'node:fs';
import { fillCard, slotTable } from './concept-slots.mjs';
import {
  FRESH_SYSTEM, freshAnswers, freshFaults, freshTask,
} from './fresh-eyes.mjs';
import { withUsage } from './usage.mjs';
import { holds } from './talk-content.mjs';

/** The spend step of the reader and the ranking. */
export const STEP_SELECT = 'concept-select';
export const KEEP = 6;
export const SHOW = 5;
/** The one pass mark, out of 100 (LEDGER 4uc). */
export const PASS = JSON.parse(fs.readFileSync(new URL(
  '../../org/cd-rubric.json', import.meta.url), 'utf8')).pass;
/** The rubric: five criteria, each scored 1 to 5 (the order of the
 * owner's list: 4xt, hero, 4xr and 4xs, 4rf, buildable). */
export const RUBRIC = [
  ['reads', 'reads as this business in three seconds'],
  ['hero', 'the product or the work is the hero of the first screen'],
  ['whole', 'the whole offer is there'],
  ['differs', 'differs from the other cards on the first screen'],
  ['builds', 'can be built as a real web page']];

const text = (c, t) => fillCard(c, t);

/** A card as the fresh reader is shown it: first screen in words. */
export const freshView = (c, t) => { const f = text(c, t); return {
  id: c.id, headline: f.headline, message: f.lead,
  heroTreatment: f.firstScreen, layout: [] }; };

/** A small deterministic shuffle (the order has no link to a writer). */
export function shuffled(items, seed) {
  let s = [...String(seed)].reduce((a, ch) => (a * 31 + ch.charCodeAt(0))
    % 2147483647, 7) || 7;
  const out = [...items];
  for (let i = out.length - 1; i > 0; i -= 1) {
    s = (s * 48271) % 2147483647;
    const j = s % (i + 1);
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

export const rankSystem = 'You are a senior designer choosing among '
  + 'concept cards you did not write. You do not know who wrote which. '
  + 'Score only what is written. Answer JSON only.';

// the ranker's own word on a note it gave, in the call that scores again
const CONFIRMATION = ' On each card that shows your note, its scores also '
  + 'hold "confirmation": {"confirmed": true or false, "words": "in your '
  + 'own words and in full: what you now accept, or what is still open"}. '
  + holds('approval', 'change');

/** The ranking task: the cards under letters, no writer, no lens. */
export function rankTask(cards, t, sheetText, notes = new Map()) {
  const rows = cards.map((c, i) => { const f = text(c, t);
    return `[${String.fromCharCode(65 + i)}]\nIdea: ${f.idea}\n`
      + `First screen: ${f.firstScreen}\nHeadline: ${f.headline}\n`
      + `Lead: ${f.lead}\nLook: ${f.look}\nMotion: ${f.motion}\n`
      + `Pattern: ${f.sectorPattern}`
      + (notes.has(c.id) ? `\nYour note on it: ${notes.get(c.id)}` : ''); });
  return `${sheetText}\n\n## The cards\n${rows.join('\n\n')}\n\nScore `
    + `each card 1 to 5 on: ${RUBRIC.map(([k, w]) => `${k} (${w})`)
      .join('; ')}. Answer JSON only: {"scores": {"<letter>": {${
      RUBRIC.map(([k]) => `"${k}": n`).join(', ')}, "why": "in full"}}, `
    + '"pairs": [{"a": "A", "b": "B", "same": false, "why": "..."}]}. '
    + '"pairs" holds every pair of cards once: "same" is true when both '
    + 'put the same subject in the same arrangement on the first screen.'
    + (cards.some((c) => notes.has(c.id)) ? CONFIRMATION : '');
}

/** The scores out of the ranker's text: letter to { ...rubric, why }. */
export function parseScores(text) {
  const got = judgingObject(String(text));
  if (!got) throw new Error('the ranker did not answer in JSON');
  return got.scores ?? {};
}

/** The judge's answer for every pair of `n` cards: the pairs it calls
 * the same, each [i, j]. A pair left out is no answer. */
export function samePairs(text, n) {
  const rows = judgingObject(String(text))?.pairs;
  const at = (l) => String(l ?? '').charCodeAt(0) - 65;
  const seen = new Map((Array.isArray(rows) ? rows : [])
    .filter((r) => typeof r?.same === 'boolean')
    .map((r) => [[at(r.a), at(r.b)].sort((x, y) => x - y).join(), r]));
  const out = [];
  for (let j = 1; j < n; j += 1) {
    for (let i = 0; i < j; i += 1) {
      const r = seen.get(`${i},${j}`);
      if (!r) throw new Error('the judge did not answer for every pair');
      if (r.same) out.push([i, j, String(r.why ?? '')]);
    }
  }
  return out;
}

/** A score counts only when every criterion is 1 to 5. */
const scored = (s) => RUBRIC.every(([k]) => Number(s?.[k]) >= 1
  && Number(s?.[k]) <= 5);

const total = (s) => RUBRIC.reduce((n, [k]) => n + (Number(s?.[k]) || 0),
  0);

/** Cards ranked best first, each { card, total, scores }; a card the
 * ranker did not score goes last with 0. `order`: the letters' order. */
export function rankedOf(cards, scores) {
  return cards.map((card, i) => { const s = scores[String.fromCharCode(
    65 + i)]; return { card, total: total(s), scores: s ?? null }; })
    .sort((a, b) => b.total - a.total);
}

// the reader and the ranking judge cards: their notes are review text,
// never client copy (stepKind review)
const call = (d, role, step, q) => withUsage({ job: d.job, step, role,
  service: 'website', root: d.jobsRoot }, () => d.ask({ channel: 'cards-review',
    ...q,
  step: 'review' }));

/** The reader: the cards it could not read as the client's business
 * drop, with its words. Skipped when the order records no expectation
 * (`freshEyes`), as on the old path. { stands, dropped, costUsd }. */
export async function readFresh(order, cards, d) {
  if (!order.freshEyes) return { stands: cards, dropped: [], costUsd: 0,
    note: 'the order records no freshEyes expectation: reader skipped' };
  const t = slotTable(order);
  const views = cards.map((c) => freshView(c, t));
  const r = await call(d, 'quality-reviewer', STEP_SELECT, {
    model: d.models.sonnet, system: FRESH_SYSTEM, task: freshTask(views) });
  const answers = freshAnswers(r.text);
  const faults = freshFaults(answers, views, order.freshEyes);
  const bad = new Set(views.filter((v) => faults.some((f) => f.startsWith(
    `concept ${v.id}:`))).map((v) => v.id));
  return { stands: cards.filter((c) => !bad.has(c.id)),
    dropped: cards.filter((c) => bad.has(c.id)).map((c) => ({ id: c.id,
      faults: faults.filter((f) => f.startsWith(`concept ${c.id}:`)),
      said: JSON.stringify(answers?.[c.id] ?? answers) })),
    costUsd: r.costUsd ?? 0 };
}

/** Why the judged cards are not all shown: below the pass mark, or the
 * same picture as a better one. `ranked` is best first. */
function sift(ranked, blind, same, prior) {
  const twin = new Map();
  for (const [i, j, why] of same) {
    twin.set(`${blind[i].id} ${blind[j].id}`, why);
    twin.set(`${blind[j].id} ${blind[i].id}`, why);
  }
  const kept = [];
  const below = [];
  // cards already passed keep their place ahead of new ones
  const order = [...ranked].sort((a, b) => prior.has(b.card.id)
    - prior.has(a.card.id) || b.total - a.total);
  for (const x of order) {
    const mark = x.total * 100 / (RUBRIC.length * 5);
    const other = kept.find((k) => twin.has(`${k.card.id} ${x.card.id}`));
    const faults = mark < PASS ? [`scored ${mark} of 100, below ${PASS} (4uc)`
      + `: ${x.scores?.why ?? 'not scored'}`]
      : other ? [`the same subject in the same arrangement as ${
        other.card.id} (4rf): ${twin.get(`${other.card.id} ${x.card.id}`)}`]
        : [];
    // the ranker's own words on it, beside what code holds
    const said = mark < PASS || !other ? x.scores?.why
      : twin.get(`${other.card.id} ${x.card.id}`);
    if (faults.length) {
      below.push({ id: x.card.id, faults,
        said: String(said ?? JSON.stringify(x.scores)) });
    }
    else kept.push(x);
  }
  return { kept: kept.sort((a, b) => b.total - a.total), below };
}

/** The blind ranking by a seat that wrote no card (graphic
 * designer); of those at the
 * pass mark, no two the same, the top `KEEP`. `prior`: id to the score a
 * card already passed with; `notes`: id to the ranker's own note on it.
 * { kept: [{ card, total, scores }], below:
 * [{ id, faults }], spare: [passed, past `KEEP`], costUsd }. */
export async function rankCards(order, cards, sheetText, d,
  prior = new Map(), notes = new Map()) {
  const t = slotTable(order);
  const blind = shuffled(cards, order.orderId ?? order.client ?? 'cards');
  const r = await call(d, 'graphic-designer', STEP_SELECT, { model: d.models
    .cd, system: rankSystem,
  task: rankTask(blind, t, sheetText, notes) });
  const ranked = rankedOf(blind, parseScores(r.text)).map((x) => ({ ...x,
    ...prior.get(x.card.id) }));
  // an unscored card was not chosen by anyone: it is never kept
  const got = sift(ranked.filter((x) => scored(x.scores)), blind,
    samePairs(r.text, blind.length), prior);
  return { kept: got.kept.slice(0, KEEP), spare: got.kept.slice(KEEP),
    below: got.below, costUsd: r.costUsd ?? 0,
    unscored: ranked.filter((x) => !scored(x.scores)).map((x) => x.card.id) };
}
