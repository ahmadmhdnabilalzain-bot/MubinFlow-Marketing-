// Does each picture show the business named in its copy? (LEDGER 4og)
// Every judge of pictures uses this before it scores anything: the
// Claude seat is shown one picture with the business and the copy it sits
// with and answers yes or no with a reason. A "no" fails the piece, and
// no other score can outweigh it.
import { withActions } from './actions.mjs';
import path from 'node:path';
import { assertJudgingOpen } from './judging-hold.mjs';

/** The question for one picture. */
export function fitTask(business, copy) {
  return [`This picture sits on a social post for the business `
    + `"${business}". The copy of the post reads: "${copy}".`,
  'Does the picture show that business and its subject (what it sells or '
    + 'does), as a customer of that business would expect to see it?',
  'Answer with exactly two lines. Line 1: FIT: yes or FIT: no. '
    + 'Line 2: REASON: one short sentence saying what the picture shows.']
    .join('\n');
}

/** { fits, reason } from the seat's answer; throws on any other shape. */
export function parseFit(text) {
  const m = /^\s*FIT:\s*(yes|no)\b/im.exec(text);
  const r = /^\s*REASON:\s*(.+)$/im.exec(text);
  if (!m || !r) throw new Error(`picture fit: unreadable answer: ${text}`);
  return { fits: m[1].toLowerCase() === 'yes', reason: r[1].trim() };
}

/** Asks the seat about each picture, with the copy of its own slide
 * (`copies`, one per picture) or one copy for all. `ask(task, file)`
 * returns the
 * answer text; the gate passes its metered Claude call. Returns one
 * { file, fits, reason } per picture. */
export async function pictureFit({ business, copy, copies, files, ask }) {
  assertJudgingOpen('picture fit');
  const own = (i) => copies?.length === files.length ? copies[i]
    : copies?.[0] ?? copy;
  if (!business || !own(0)) throw new Error('picture fit needs the business '
    + 'and the copy');
  const out = [];
  for (const [i, f] of files.entries()) {
    const v = parseFit(await withActions({ pieceId: path.basename(f) },
      () => ask(fitTask(business, own(i)), f)));
    out.push({ file: f.split(path.sep).slice(-4).join('/'), ...v });
  }
  return out;
}

/** The pictures that do not fit, as lines for a report. */
export const misfits = (rows) => rows.filter((r) => !r.fits)
  .map((r) => `${r.file}: ${r.reason}`);
