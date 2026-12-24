// The rule check of the ideas is by meaning (LEDGER 5br): code refuses
// only exact facts; a word it finds is a note to the shared rule reader
// (rule-reader.mjs), an Opus agent that wrote no card and reads the
// whole website rules. A fault goes back to the card's own writer, and
// the reader reads again. A card is set aside only when the reader says
// it cannot be corrected; a finding still open blocks it.
import { CARD_ART } from './gate-rules-card.mjs';
import { gateFindings } from './gate-rules.mjs';
import { shortOf, slotTable } from './concept-slots.mjs';
import { jsonOf } from './gen-loop-record.mjs';
import { mendRules, ROUNDS } from './rule-reader.mjs';
import { withUsage } from './usage.mjs';

export const STEP_RULES = 'concept-rules';
/** The gates that only find words: notes, never a drop. */
export const NOTE_GATES = new Set(['card-ai-word', 'card-ambition',
  'card-modules', 'card-live-only', 'card-whole-offer', 'card-stock',
  'card-rivals', 'card-copy']);
const TEXT = ['idea', 'firstScreen', 'headline', 'lead', 'look', 'motion',
  'sectorPattern', 'reaches', 'phone'];

const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const spaced = (n) => new RegExp(`(?<![\\w-])${n.split(/[\s\-\u2013\u2014]+/)
  .filter(Boolean).map(esc).join('[\\s\\-\u2013\u2014]*')}(?![\\w-])`, 'gi');

/** A product, action or client name typed in words, made its slot. */
export function fillTyped(card, t) {
  const pairs = [...t.products.flatMap((p, i) => [p.name, shortOf(p.name)]
    .filter((n) => n.includes(' ') || n === p.name)
    .map((n) => [n, `{product:${i + 1}}`])),
  ...Object.entries(t.actions).map(([k, v]) => [v, `{action:${k}}`]),
  [t.brand, '{brand}']]
    .filter(([n]) => n).sort((a, b) => b[0].length - a[0].length);
  // the odd pieces are slots already written: left as they are
  const fix = (v) => pairs.reduce((s, [n, slot]) => s.split(/(\{[^{}]*\})/)
    .map((x, i) => (i % 2 ? x : x.replace(spaced(n), slot))).join(''), v);
  return { ...card, ...Object.fromEntries(TEXT.filter((f) => typeof card[f]
    === 'string').map((f) => [f, fix(card[f])])) };
}

/** { exact: [fault], notes: [{ word, why }] } of one card. */
export function cardFindings(order, card) {
  const all = gateFindings(CARD_ART, { order, body: { cards: [card] } })
    .filter((f) => f.gate !== 'card-distinct');
  return { exact: all.filter((f) => !NOTE_GATES.has(f.gate))
    .map((f) => f.fault), notes: all.filter((f) => NOTE_GATES.has(f.gate))
    .map((f) => ({ word: f.fault, why: f.gate })) };
}

/** The card as the reader reads it, one field a line. */
export const cardText = (card) => TEXT.concat('studyLines', 'carries',
  'headlineAr', 'leadAr').filter((f) => card[f])
  .map((f) => `${f}: ${card[f]}`).join('\n');

/** How a correction call is told apart from a writing. */
export const MEND = /^## One card to correct/;
const mendTask = (card, faults) => '## One card to correct\nYou wrote this '
  + `card. Correct only what is named; keep the rest.\n\n${JSON.stringify(
    card)}\n\n## What to correct\n${faults.map((f) => `- ${f}`).join('\n')}`
  + '\n\nAnswer JSON only: {"card": {...the same keys...}}';
const told = (f) => (typeof f === 'string' ? f : f.file ? `${f.file} line ${
  f.line}: "${f.words}": ${f.why}; ${f.fix}` : `${f.word}: ${f.answer}`);

const paid = async (d, role, q, spend) => {
  const r = await withUsage({ job: d.job, step: STEP_RULES, role,
    service: 'website', root: d.jobsRoot }, () => d.ask({ ...q,
    step: 'review' }));
  spend.usd += r.costUsd ?? 0;
  return r;
};

/** One card through the loop: { card, record, faults }. `faults` is
 * empty only when the card may be ranked. */
async function mendCard(order, card, d, seat, spend, first = []) {
  const t = slotTable(order);
  let now = fillTyped(card, t);
  const write = async (faults) => {
    const r = await paid(d, seat.role, { model: seat.model,
      system: seat.system, task: mendTask(now, faults.map(told)) }, spend);
    const next = jsonOf(r.text, 'the card correction').card;
    if (!next) throw new Error('the writer gave no corrected card');
    now = fillTyped({ ...now, ...next, id: card.id, lens: card.lens }, t);
  };
  if (first.length) await write(first);
  for (let n = 0; n < ROUNDS && cardFindings(order, now).exact.length;
    n += 1) await write(cardFindings(order, now).exact);
  if (cardFindings(order, now).exact.length) return { card: now,
    faults: cardFindings(order, now).exact };
  const out = await mendRules({ draft: cardText(now), services: 'website',
    notes: cardFindings(order, now).notes, role: seat.role,
    ask: (q) => paid(d, 'rule-reader', { ...q, model: d.models.cd }, spend),
    write: async (_, findings) => { await write(findings);
      return cardText(now); } });
  const { record } = out;
  const exact = cardFindings(order, now).exact;
  const faults = record.status === 'set-aside'
    ? [`the rule reader set it aside: ${record.reason}`]
    : record.status === 'blocked' ? record.findings.map(told)
      .concat('still open after the corrections: a matter for the team')
      : exact;
  return { card: now, record, faults };
}

/** Every card read and mended: { kept, dropped: [{ id, faults }],
 * records: { id: record }, costUsd }. A card whose read fails is held
 * with the reason, never passed. */
export async function meaningRead(order, cards, d, seatOf, firstOf) {
  const spend = { usd: 0 };
  const rows = [];
  for (const c of cards) {
    try {
      rows.push(await mendCard(order, c, d, seatOf(c), spend,
        firstOf?.(c)));
    } catch (e) {
      rows.push({ card: c, faults: [`not read: ${e.message}`] });
    }
  }
  return { kept: rows.filter((r) => !r.faults.length).map((r) => r.card),
    dropped: rows.filter((r) => r.faults.length).map((r) => ({
      id: r.card.id, faults: r.faults })),
    records: Object.fromEntries(rows.filter((r) => r.record)
      .map((r) => [r.card.id, r.record])),
    costUsd: spend.usd };
}

/** The ranking's notes on each ranked card go back to its own writer,
 * who adjusts it once; the gates and the rule reader run again (4ty).
 * { ranked, dropped, records, adjusted: [{ id, notes, before, after }],
 * costUsd }. */
export async function adjustRanked(order, ranked, d, seatOf) {
  const notes = new Map(ranked.filter((x) => x.scores?.why)
    .map((x) => [x.card.id, x.scores.why]));
  const cards = ranked.filter((x) => notes.has(x.card.id))
    .map((x) => x.card);
  const got = await meaningRead(order, cards, d, seatOf, (c) => [
    `the reviewer's notes: ${notes.get(c.id)}. Fix each fault they name; `
      + 'change nothing else']);
  const after = new Map(got.kept.map((c) => [c.id, c]));
  const out = new Set(got.dropped.map((x) => x.id));
  return { ...got, ranked: ranked.filter((x) => !out.has(x.card.id))
    .map((x) => ({ ...x, card: after.get(x.card.id) ?? x.card })),
  adjusted: cards.filter((c) => after.has(c.id)).map((c) => ({ id: c.id,
    notes: notes.get(c.id), before: cardText(c),
    after: cardText(after.get(c.id)) })) };
}
