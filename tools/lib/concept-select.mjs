// The choice (LEDGER 4yg): from the cards that stand the gates, a
// reader who has not seen the brief names what each company sells, and
// the creative director's seat ranks the rest blind to their writer on
// a fixed rubric. Six are kept. Fewer than five left is no set: the
// caller drafts once more, then holds with the reasons. The network
// (`ask`) is passed in. The reader's task and verdict are the 4xt
// ones of fresh-eyes.mjs, unchanged.
import { fillCard, slotTable } from './concept-slots.mjs';
import {
  FRESH_SYSTEM, freshAnswers, freshFaults, freshTask,
} from './fresh-eyes.mjs';
import { withUsage } from './usage.mjs';

/** The spend step of the reader and the ranking. */
export const STEP_SELECT = 'concept-select';
export const KEEP = 6;
export const SHOW = 5;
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

export const rankSystem = 'You are the creative director choosing among '
  + 'concept cards. You do not know who wrote which. Score only what is '
  + 'written. Answer JSON only.';

/** The ranking task: the cards under letters, no writer, no lens. */
export function rankTask(cards, t, sheetText) {
  const rows = cards.map((c, i) => { const f = text(c, t);
    return `[${String.fromCharCode(65 + i)}]\nIdea: ${f.idea}\n`
      + `First screen: ${f.firstScreen}\nHeadline: ${f.headline}\n`
      + `Lead: ${f.lead}\nLook: ${f.look}\nMotion: ${f.motion}\n`
      + `Pattern: ${f.sectorPattern}`; });
  return `${sheetText}\n\n## The cards\n${rows.join('\n\n')}\n\nScore `
    + `each card 1 to 5 on: ${RUBRIC.map(([k, w]) => `${k} (${w})`)
      .join('; ')}. Answer JSON only: {"scores": {"<letter>": {${
      RUBRIC.map(([k]) => `"${k}": n`).join(', ')}, "why": "one line"}}}`;
}

/** The scores out of the ranker's text: letter to { ...rubric, why }. */
export function parseScores(text) {
  const m = /\{[\s\S]*\}/.exec(String(text));
  try { return JSON.parse(m ? m[0] : text).scores ?? {}; } catch {
    throw new Error('the ranker did not answer in JSON');
  }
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
  service: 'website', root: d.jobsRoot }, () => d.ask({ ...q,
  step: 'review' }));

/** The reader: the cards it could not read as the client's business
 * drop, with its words. Skipped when the order records no expectation
 * (`freshEyes`), as on the old path. { stands, dropped, costUsd }. */
export async function readFresh(order, cards, d) {
  if (!order.freshEyes) return { stands: cards, dropped: [], costUsd: 0,
    note: 'the order records no freshEyes expectation: reader skipped' };
  const t = slotTable(order);
  const views = cards.map((c) => freshView(c, t));
  const r = await call(d, 'creative-director', STEP_SELECT, {
    model: d.models.sonnet, system: FRESH_SYSTEM, task: freshTask(views) });
  const faults = freshFaults(freshAnswers(r.text), views, order.freshEyes);
  const bad = new Set(views.filter((v) => faults.some((f) => f.startsWith(
    `concept ${v.id}:`))).map((v) => v.id));
  return { stands: cards.filter((c) => !bad.has(c.id)),
    dropped: cards.filter((c) => bad.has(c.id)).map((c) => ({ id: c.id,
      faults: faults.filter((f) => f.startsWith(`concept ${c.id}:`)) })),
    costUsd: r.costUsd ?? 0 };
}

/** The blind ranking by the creative director's seat; the top `KEEP`.
 * { kept: [{ card, total, scores }], costUsd }. */
export async function rankCards(order, cards, sheetText, d) {
  const t = slotTable(order);
  const blind = shuffled(cards, order.orderId ?? order.client ?? 'cards');
  const r = await call(d, 'creative-director', STEP_SELECT, { model: d.models
    .cd, system: rankSystem, task: rankTask(blind, t, sheetText) });
  const ranked = rankedOf(blind, parseScores(r.text));
  // an unscored card was not chosen by anyone: it is never kept
  return { kept: ranked.filter((x) => scored(x.scores)).slice(0, KEEP),
    costUsd: r.costUsd ?? 0 };
}
