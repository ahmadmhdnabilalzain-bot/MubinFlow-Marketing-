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
import { ROUNDS } from './rule-reader.mjs';
import { readPieces } from './rule-reader-batch.mjs';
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

/** A card on its way: its writer's correction, and the exact facts. */
async function opened(order, card, d, seat, spend, first) {
  const t = slotTable(order);
  const row = { id: card.id, card: fillTyped(card, t), faults: [],
    rounds: 0 };
  row.write = async (faults) => {
    const r = await paid(d, seat.role, { model: seat.model,
      system: seat.system, task: mendTask(row.card, faults.map(told)) },
    spend);
    const next = jsonOf(r.text, 'the card correction').card;
    if (!next) throw new Error('the writer gave no corrected card');
    row.card = fillTyped({ ...row.card, ...next, id: card.id,
      lens: card.lens }, t);
  };
  if (first.length) await row.write(first);
  await exactly(order, row);
  return row;
}

/** Code's exact facts: sent back to the writer, then held. */
async function exactly(order, row) {
  for (let n = 0; n < ROUNDS; n += 1) {
    const { exact } = cardFindings(order, row.card);
    if (!exact.length) return;
    await row.write(exact);
  }
  row.faults = cardFindings(order, row.card).exact;
}

const pieceOf = (order, row) => ({ id: row.id, draft: cardText(row.card),
  notes: cardFindings(order, row.card).notes, earlier: row.findings });

/** A verdict of one read: clear, set aside, blocked, or to be mended. */
function judged(row, got, last) {
  const broken = got.answers.filter((a) => a.breaks);
  row.findings = got.findings;
  const open = got.findings.length + broken.length > 0;
  const status = got.setAside ? 'set-aside' : !open ? 'clear'
    : last ? 'blocked' : null;
  row.record = { reader: 'rule-reader', status: status ?? 'blocked',
    rounds: row.rounds, findings: got.findings, answers: got.answers,
    ...(got.setAside ? { reason: got.setAside } : {}) };
  if (status === 'set-aside') row.faults = [`the rule reader set it aside: ${
    got.setAside}`];
  if (status === 'blocked') row.faults = [...got.findings, ...broken]
    .map(told).concat('still open after the corrections: a matter for the '
    + 'team');
  return status ? null : got.findings.length ? got.findings : broken;
}

/** One read for all the cards of a round, then only the changed cards
 * against the batches that held a finding. */
async function readLoop(order, rows, d, spend, rounds) {
  let todo = rows.filter((r) => !r.faults.length);
  let only;
  for (let round = 0; todo.length; round += 1) {
    const got = await readPieces({ services: 'website', only,
      pieces: todo.map((r) => pieceOf(order, r)),
      ask: (q) => paid(d, 'rule-reader', { ...q, model: d.models.cd },
        spend) });
    const next = [];
    only = new Set();
    for (const row of todo) {
      row.rounds = round;
      const fix = judged(row, got.pieces[row.id], round >= rounds);
      if (!fix) continue;
      await row.write(fix);
      await exactly(order, row);
      if (row.faults.length) continue;
      next.push(row);
      for (const f of fix) if (f.batch !== undefined) only.add(f.batch);
    }
    if (!only.size) only = undefined;
    todo = next;
  }
}

/** Every card read and mended: { kept, dropped: [{ id, faults }],
 * records: { id: record }, costUsd }. A card whose read fails is held
 * with the reason, never passed. `o.first`: a card's faults to mend
 * before the read; `o.rounds`: 0 reads once and mends nothing. */
export async function meaningRead(order, cards, d, seatOf, o = {}) {
  const spend = { usd: 0 };
  const rows = [];
  for (const c of cards) {
    try {
      rows.push(await opened(order, c, d, seatOf(c), spend,
        o.first?.(c) ?? []));
    } catch (e) {
      rows.push({ id: c.id, card: c, faults: [`not read: ${e.message}`] });
    }
  }
  try {
    await readLoop(order, rows, d, spend, o.rounds ?? ROUNDS);
  } catch (e) {
    for (const r of rows.filter((x) => !x.faults.length
      && x.record?.status !== 'clear')) r.faults = [`not read: ${e.message}`];
  }
  return { kept: rows.filter((r) => !r.faults.length).map((r) => r.card),
    dropped: rows.filter((r) => r.faults.length).map((r) => ({
      id: r.id, faults: r.faults })),
    records: Object.fromEntries(rows.filter((r) => r.record)
      .map((r) => [r.id, r.record])),
    costUsd: spend.usd };
}

/** Faults named for some cards go back to each card's own writer, who
 * adjusts it once; the gates and the rule reader run again (4ty).
 * `notes`: id to the faults. { kept, dropped, records, adjusted: [{ id,
 * notes, before, after }], costUsd }. */
export async function adjustCards(order, cards, notes, d, seatOf) {
  const got = await meaningRead(order, cards, d, seatOf, { first: (c) => [
    `the reviewer's notes: ${notes.get(c.id)}. Fix each fault they name; `
      + 'change nothing else'] });
  const after = new Map(got.kept.map((c) => [c.id, c]));
  return { ...got, adjusted: cards.filter((c) => after.has(c.id))
    .map((c) => ({ id: c.id, notes: notes.get(c.id), before: cardText(c),
      after: cardText(after.get(c.id)) })) };
}
