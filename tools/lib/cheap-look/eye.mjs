// The [eye] half: a reviewer that did not make the work gets the
// pictures, the whole list and two or three case sheets, and answers
// every line: clear, broken (where), or unseen (no picture for it).
// A skipped line, or "clear" without the picture for it, is refused and
// asked again. One broken line stops the piece, whatever its score.
import fs from 'node:fs';
import path from 'node:path';
import { LIST, readList } from './list.mjs';

export const REVIEWER_SYSTEM = 'You are the design reviewer of a UAE '
  + 'marketing agency. You did not make this work and you owe it nothing. '
  + 'You answer every line of the blacklist from what you see, never from '
  + 'what the maker meant. One broken line stops the work. Answer in JSON '
  + 'only.';
export const EYE_TRIES = 2;
const SHEETS = path.join(path.dirname(LIST), 'sheets');

/** The view a line needs: a clear answer without it is not accepted. */
export function viewOf(id) {
  const n = Number(id.slice(1));
  if (n >= 95 && n <= 100) return 'phone';
  if (n >= 101 && n <= 107) return 'arabic';
  if (n >= 72 && n <= 82 || [61, 100, 118, 119].includes(n)) return 'movement';
  return 'desktop';
}

/** A full built page must be shown in all views; a picture shows one. */
export const PAGE_VIEWS = ['desktop', 'phone', 'movement'];

export function sheetsFor(names) {
  const all = fs.readdirSync(SHEETS).filter((f) => f.endsWith('.json'))
    .sort();
  const picked = names?.length ? names.map((n) => `${n}.json`)
    : all.slice(0, 3);
  return picked.slice(0, 3).map((f) => ({ name: f.replace('.json', ''),
    text: fs.readFileSync(path.join(SHEETS, f), 'utf8').slice(0, 2500) }));
}

/** Names the lines no attached picture can show, so none is called clear. */
function unseenNote(pictures, list) {
  const views = new Set(pictures.map((p) => p.view));
  const ids = [...list.matchAll(/^(C\d+)\. /gm)].map((m) => m[1])
    .filter((id) => !views.has(viewOf(id)));
  return ids.length ? `No attached picture can show ${ids.join(', ')}: `
    + 'answer each of them "unseen".' : '';
}

export function reviewTask({ pictures, sheets, list, faults = [] }) {
  const shown = pictures.map((p, i) => `picture ${i + 1}: ${p.view}${
    p.label ? `, ${p.label}` : ''} (file ${p.name})`);
  return [`Review the work in the attached pictures:\n${shown.join('\n')}`,
    'For comparison, these are sheets of sites that are good. Judge against '
    + 'the list, not against these; a thing a master does well is not a '
    + `break.\n${sheets.map((s) => `## ${s.name}\n${s.text}`).join('\n')}`,
    `The whole list:\n${list}`,
    'Answer with JSON: {"lines":{"C1":{"verdict":"clear"},"C2":{"verdict":'
    + '"broken","where":"the place on the picture"},"C95":{"verdict":'
    + '"unseen"},...}}. EVERY id from C1 to the last must appear. Use '
    + '"unseen" only when no attached picture can show that line (no phone, '
    + 'no Arabic or no movement picture); never "clear" for what you cannot '
    + 'see. "where" is required with "broken".',
    ...[unseenNote(pictures, list)].filter(Boolean),
    ...faults.length ? [`Your last answer was refused: ${faults.join('; ')}.`]
      : []].join('\n\n');
}

export function parseAnswer(text) {
  const from = String(text).indexOf('{');
  const to = String(text).lastIndexOf('}');
  if (from < 0 || to < from) return null;
  try { return JSON.parse(text.slice(from, to + 1)).lines ?? null; } catch {
    return null;
  }
}

/** Why an answer is not accepted; [] when it is complete and honest. */
export function answerFaults(lines, views, list = readList()) {
  if (!lines) return ['the answer is not JSON with "lines"'];
  const skipped = list.filter((l) => !lines[l.id]).map((l) => l.id);
  const out = skipped.length ? [`${skipped.length} lines skipped (${skipped
    .slice(0, 8).join(', ')})`] : [];
  for (const l of list) {
    const a = lines[l.id];
    if (!a) continue;
    const seen = views.includes(viewOf(l.id));
    if (!['clear', 'broken', 'unseen'].includes(a.verdict)) {
      out.push(`${l.id} has verdict "${a.verdict}"`);
    } else if (a.verdict === 'clear' && !seen) {
      out.push(`${l.id} is "clear" with no ${viewOf(l.id)} picture`);
    } else if (a.verdict === 'unseen' && seen) {
      out.push(`${l.id} is "unseen" though its picture was given`);
    } else if (a.verdict === 'broken' && !String(a.where ?? '').trim()) {
      out.push(`${l.id} is broken with no place`);
    }
  }
  return out;
}

export const brokenOf = (lines, list = readList()) => list
  .filter((l) => lines[l.id]?.verdict === 'broken').map((l) => ({ id: l.id,
    where: lines[l.id].where, instead: l.instead }));

export const faultText = (b) => `cheap look ${b.id}: ${b.where}; instead ${
  b.instead}`;

/** `ask({ system, task, files })` -> { text, costUsd }. `pictures`:
 * [{ view, name, bytes, label }]. `kind`: 'concept' (one picture is
 * enough) or 'page' (every view, or it is not asked).
 * Returns { ok, broken, faults, costUsd, calls }. */
export async function eyeReview({ ask, pictures, kind = 'concept',
  sheets, model = 'claude-sonnet-5-6' }) {
  const views = [...new Set(pictures.map((p) => p.view))];
  const missing = kind === 'page' ? PAGE_VIEWS.filter((v) => !views
    .includes(v)) : [];
  if (!pictures.length || missing.length) {
    return { ok: false, broken: [], costUsd: 0, calls: 0, faults: [
      `cheap look: no ${missing.join(' and ') || 'picture'} to review`] };
  }
  const list = readList();
  const md = fs.readFileSync(LIST, 'utf8');
  let faults = [];
  let costUsd = 0;
  for (let n = 1; n <= EYE_TRIES; n += 1) {
    const r = await ask({ step: 'review', model, system: REVIEWER_SYSTEM,
      task: reviewTask({ pictures, sheets: sheetsFor(sheets), list: md,
        faults }), files: pictures.map(({ name, bytes }) => ({ name,
        bytes })) });
    costUsd += r.costUsd ?? 0;
    const lines = parseAnswer(r.text);
    faults = answerFaults(lines, views, list);
    if (!faults.length) {
      const broken = brokenOf(lines, list);
      return { ok: broken.length === 0, broken, lines, costUsd, calls: n,
        faults: broken.map(faultText) };
    }
  }
  return { ok: false, broken: [], costUsd, calls: EYE_TRIES,
    faults: faults.map((f) => `cheap look review refused: ${f}`) };
}
