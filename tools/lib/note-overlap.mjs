// LEDGER 4pk: the notes of reference films teach an agent how to think
// about motion; they are never templates. A candidate video spec,
// script or prompt is compared with every note the job could read, by
// word 6-grams: the share of the candidate's 6-grams that a note also
// holds, and the matching passages. Above 10% against any one note the
// candidate is refused. The contract's marketingNoteOverlap is the
// twin; a test holds the two together.
import fs from 'node:fs';
import path from 'node:path';
import { SECTIONS } from './motion-notes.mjs';

export const GRAM = 6;
export const MAX_SHARE = 0.1;
const ROOT = path.resolve(import.meta.dirname, '..', '..');
const LETTERS = /[^\p{L}\p{N}]+/gu;

/** The words of a text: lower case, letters and digits only. */
export const wordsOf = (text) => String(text).toLowerCase()
  .replace(LETTERS, ' ').trim().split(' ').filter(Boolean);

const join = (v) => (Array.isArray(v) ? v.join(' ') : String(v ?? ''));

/** Everything a note says in prose: the timeline, the sections and the
 * sheet (never its figures). */
export function noteText(note) {
  const t = (note.timeline ?? []).flatMap((e) => ['what', 'direction',
    'speed', 'easing'].map((k) => join(e[k])));
  const s = SECTIONS.map((k) => join(note.sections?.[k]));
  const sh = Object.values(note.sheet ?? {}).map(join);
  return [...t, ...s, ...sh].join(' ');
}

const grams = (w) => Array.from({ length: Math.max(0, w.length - GRAM
  + 1) }, (_, i) => w.slice(i, i + GRAM).join(' '));

/** Runs of the candidate's words that a note also holds. */
function passages(w, held) {
  const out = [];
  let run = null;
  for (let i = 0; i + GRAM <= w.length; i++) {
    if (held.has(w.slice(i, i + GRAM).join(' '))) {
      if (run && i <= run.end - GRAM + 1) run.end = i + GRAM;
      else { run = { start: i, end: i + GRAM }; out.push(run); }
    }
  }
  return out.map((r) => w.slice(r.start, r.end).join(' '));
}

/** The overlap of a candidate with each note: { share (the highest),
 * by: [{ sha256, share, passages }] } in order of share, highest
 * first. A candidate under 6 words has none. */
export function noteOverlap(text, notes) {
  const w = wordsOf(text);
  const mine = grams(w);
  const by = notes.map((n) => {
    const held = new Set(grams(wordsOf(noteText(n))));
    const hit = mine.filter((g) => held.has(g));
    return { sha256: n.sha256, share: mine.length === 0 ? 0
      : hit.length / mine.length, passages: passages(w, held) };
  }).sort((a, b) => b.share - a.share);
  return { share: by[0]?.share ?? 0, by };
}

/** Throws when the candidate copies a note: more than MAX_SHARE of it
 * is held by one note. `own` lists the hashes of notes that are of the
 * same client's own film (those alone are exempt). */
export function refuseCopiedNote(text, notes, own = []) {
  const o = noteOverlap(text, notes);
  const bad = o.by.filter((b) => b.share > MAX_SHARE
    && !own.includes(b.sha256));
  if (bad.length > 0) {
    throw new Error('refused (LEDGER 4pk): the text copies a reference '
      + `note, ${(bad[0].share * 100).toFixed(0)}% of it (note `
      + `${bad[0].sha256.slice(0, 12)}): "${bad[0].passages[0] ?? ''}"; `
      + 'notes teach, they are not templates');
  }
  return o;
}

/** Every stored note (the reference notes a job could read). */
export function allNotes(root = ROOT) {
  const dir = path.join(root, 'org/motion-notes');
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir).filter((f) => f.endsWith('.json'))
    .map((f) => JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8')))
    .map((n) => ({ ...n, timeline: n.timeline.map((e) => ({ ...e,
      what: join(e.what), direction: join(e.direction),
      speed: join(e.speed), easing: join(e.easing) })) }));
}
