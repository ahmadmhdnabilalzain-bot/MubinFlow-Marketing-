// The concept's Arabic headlines are approved by the Arabic editor
// before any step builds on the pick (LEDGER 4qg, 4mn: Claude only,
// never Gemini). A concept's headline is "English / Arabic"; the Arabic
// part is what the gate reads. The approval is filed on the order as
// `arabicHeadlines` with the hash of the lines it approved, so a
// headline changed afterwards is no longer approved.
import { casedSeat } from './ruling-case.mjs';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { liveSay } from './arabic-say.mjs';
import { writerGate } from './arabic-talk.mjs';
import { writeAtomic } from './atomic-write.mjs';
import { seatsOf } from './concept-cards.mjs';
import { BUILT_ON_PICK } from './order-wiring.mjs';
import { PAIR }
  from './claude-pair.mjs';
import { onGateShelf } from './talk-shelf.mjs';

const list = (v) => (Array.isArray(v) ? v : []);
const ARABIC = /[\u0600-\u06FF]/;
/** The two ways a bilingual headline is written in the app and the
 * flow: "English / Arabic" and "English | Arabic". */
const SEPARATOR = /\s[/|]\s/;

/** Where a makers map carries the gate: a symbol key, so code that
 * walks the steps' makers never meets (and never calls) the gate. */
export const ARABIC_GATE = Symbol.for('mubinflow.arabic-headlines');

/** The steps that wait for the approval: everything built on the pick. */
export const WAITS = [...BUILT_ON_PICK, 'website-build'];

/** The Arabic part of a "English / Arabic" headline; '' when none. */
export function arabicPart(headline) {
  const parts = String(headline ?? '').split(SEPARATOR);
  const ar = parts.filter((p) => ARABIC.test(p)).join(' / ').trim();
  return ar;
}

/** The lines the gate reads for a concept. */
export const headlineLines = (c) => [{ id: `${c.id}.headline`,
  ar: arabicPart(c.headline), en: String(c.headline ?? '')
    .split(SEPARATOR)[0]?.trim() }];

export const hashOf = (lines) => crypto.createHash('sha256')
  .update(JSON.stringify(lines.map((l) => [l.id, l.ar]))).digest('hex');

/** Why the filed words are not the approved ones, or undefined. */
export function rewritten(sent, back) {
  const now = new Map(list(back).map((l) => [l.id, l.ar]));
  const other = sent.filter((l) => now.has(l.id) && now.get(l.id) !== l.ar);
  return other.length === 0 ? undefined : 'the Arabic that stands, '
    + `confirmed by its writer, is ${other.map((l) =>
      `"${now.get(l.id)}"`).join(', ')}: file it and ask again`;
}

export const pickOf = (order) => {
  const last = list(order?.picks).at(-1);
  return last?.pick ?? last?.concept ?? last;
};

/** Why a step may not start: the picked concept's Arabic headlines are
 * not approved by the Arabic editor (two Claude models). `concept` is
 * the picked concept, or undefined when none is filed (other gates
 * refuse that). */
export function arabicHeadlineProblems(step, order, concept) {
  const pick = pickOf(order);
  if (!WAITS.includes(step) || !pick) return [];
  // fail closed: the gate reads the picked concept itself, never the
  // first one a lookup fell back to, and never none at all
  if (!concept || concept.id !== pick) return [`${step}: the picked `
    + `concept ${pick} is not in the filed concepts: its Arabic headline `
    + 'cannot be read, so it is not approved'];
  const lines = headlineLines(concept);
  if (lines.some((l) => l.ar === '')) return [`${step}: the headline of `
    + `${concept.id} has no Arabic: the Arabic editor must approve it first`];
  const a = order.arabicHeadlines;
  const models = list(a?.models);
  const ok = a?.approved === true && a.concept === concept.id
    && a.hash === hashOf(lines) && models.length > 0
    && models.every((m) => /^claude-/.test(m));
  return ok ? [] : [`${step}: the Arabic editor has not approved the `
    + `Arabic headline of ${concept.id} (4qg, 4mn); it is approved before `
    + 'the build starts'];
}

/** Runs the gate on the picked concept's headlines and files the
 * outcome on the order. `gate(lines, concept)` answers
 * { approved, models, heldBecause? }; a test passes a recorded stand-in
 * (4sm), a live run passes `liveGate`. */
export async function approveHeadlines(file, concept, gate, ctx = {}) {
  const lines = headlineLines(concept);
  if (lines.some((l) => l.ar === '')) return { ok: false, why: 'no Arabic' };
  const writer = seatsOf({}).find((s) => s.lens === concept.lens)?.role
    ?? 'creative-director';
  const r = await writerGate(gate, () => ({ writer, order: file,
    job: ctx.jobNumber, piece: 'headlines', whole: true,
    dir: path.join(path.dirname(file), 'docs', 'arabic-talk') }))(lines,
    concept, ctx);
  const kept = r.approved !== true ? undefined : rewritten(lines, r.lines);
  const why = kept ?? r.heldBecause;
  const order = JSON.parse(fs.readFileSync(file, 'utf8'));
  order.arabicHeadlines = { concept: concept.id, hash: hashOf(lines),
    approved: r.approved === true && !kept, models: list(r.models),
    at: new Date().toISOString(), ...(why ? { heldBecause: why } : {}) };
  writeAtomic(file, JSON.stringify(order, null, 2) + '\n');
  return { ok: order.arabicHeadlines.approved, why };
}

/** A recorded stand-in for the gate (LEDGER 4sm): approves with two
 * Claude model names and calls no seat. For a --stub run or a test. */
export const standInGate = async () => ({ approved: true,
  models: PAIR });

/** The real gate: the Arabic editor and a second reviewer, both Claude
 * (a paid call; run under `--import tsx`). */
export function liveGate({ root, jobNumber, jobsRoot }) {
  const gate = async (lines, _concept, ctx = {}) => {
    const job = ctx.jobNumber ?? jobNumber;
    // no job, no metering: refuse before any seat is called
    if (!job) return { approved: false, models: [], heldBecause:
      'no job number to meter the Arabic seats under' };
    const g = await import('../../packages/arabic-gate/src/index.ts');
    const runtime = JSON.parse(fs.readFileSync(
      `${root}/org/runtime.json`, 'utf8'));
    const rt = g.marketingRuntimeSeats(runtime);
    const o = { repo: root, role: 'arabic-editor', job,
      jobsRoot, step: 'arabic-headlines', service: 'website' };
    const seat = (n, role, m) => g.marketingClaudeSeat(n, { ...o, role }, m);
    const r = await onGateShelf(jobsRoot, job, (talks) =>
      g.marketingArabicApproved({ subject: 'headlines',
      lines, known: [], keptBrand: { name: 'MubinFlow' } }, {
      editor: seat('arabic-editor', 'arabic-editor', rt.editor),
      second: seat('arabic-second', 'arabic-editor', rt.second),
      writer: seat('writer', 'copywriter', rt.editor),
      ruler: casedSeat(seat('ruler', 'creative-director',
        g.marketingRulerModel(runtime)), { job: job,
        root: jobsRoot ?? process.env.MF_JOBS_ROOT }),
      talks }));
    const models = [...new Set(r.record.rounds.flatMap((x) => x.reviews
      .map((v) => v.model)))];
    return { approved: r.approved, models, lines: r.lines, heldBecause:
      r.record.heldBecause };
  };
  gate.say = (_concept, ctx = {}) => liveSay({ jobsRoot, service: 'website',
    job: ctx.jobNumber ?? jobNumber, step: 'arabic-talk-headlines' });
  return gate;
}
