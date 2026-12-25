// How one order step is run by the flow and what its exit means to the
// job. A council that could not finish is not a refusal: its exit code
// says whether it comes back by itself or waits for a person.

import fs from 'node:fs';
import path from 'node:path';

/** Exit codes of a held council (the flow's own use 1 and 2). */
export const HELD_EXIT = { technical: 75, seat: 76 };

export const councilExit = (run) => HELD_EXIT[run.heldFor] ?? 1;

const ARGV = {
  // the council's answers are filed beside the order, so a run that
  // comes back asks only for what is missing
  'council-record': (f) => ['council', f, '--run-dir', `${f}.council`],
  'website-concept': (f, n) => ['make', f, 'website-concept',
    '--job-number', n],
  'concept-preview': (f, n) => ['make', f, 'concept-preview',
    '--job-number', n],
};

export const stepArgv = (step, file, jobNumber) =>
  ARGV[step]?.(file, jobNumber);

/** Where a held council says why, for the port to read. */
const wordsFile = (file) => path.join(`${file}.council`, 'held.txt');

/** Keeps what the director wrote, and what the matter is to say. */
export function keepHeld(dir, run) {
  if (!dir) return;
  fs.mkdirSync(dir, { recursive: true });
  const drafts = (run.heldDrafts ?? []).map((text, n) => {
    const file = path.join(dir, `director-draft-${n + 1}.json`);
    fs.writeFileSync(file, text);
    return file;
  });
  fs.writeFileSync(path.join(dir, 'held.txt'), `${run.refusedWhy}`
    + (drafts.length ? `. Drafts: ${drafts.join(' and ')}` : ''));
}

export function heldWords(file) {
  try { return fs.readFileSync(wordsFile(file), 'utf8'); } catch { return ''; }
}

export function stepResult(step, exit, words = '') {
  if (!exit) return { ok: true };
  if (exit === HELD_EXIT.technical) {
    return { ok: false, code: 'technical', message: `${step}: ${words
      || 'the council could not finish'}; it comes back, drafts kept` };
  }
  if (exit === HELD_EXIT.seat) {
    return { ok: false, code: 'held', message: `${step}: ${words
      || 'a seat has not confirmed after two asks'}; the order waits` };
  }
  return { ok: false, code: 'failed',
    message: `${step} was refused by the flow` };
}
