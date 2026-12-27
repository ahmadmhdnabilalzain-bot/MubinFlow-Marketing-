// The refused words handed over again as a new round are the refused words:
// nobody is asked, and one row says so (same-words.mjs). Only new words, or
// a manager's lift where the finding may be lifted, take them further; a
// release asks the maker for new words and passes none.
import fs from 'node:fs';
import path from 'node:path';
import { printOf } from './ask-print.mjs';
import { rowOn, rowsOff } from './held-file.mjs';
import { keptRefused } from './lift-gate.mjs';
import { bare } from './same-words.mjs';
import { sentBack, unlifted } from './talk-state.mjs';

/** The print of what `h`'s files say; the files of `dir` or of the run. */
export const saidPrint = (dir, h) => printOf(bare(h.files.map((f) =>
  fs.readFileSync(fs.existsSync(path.resolve(f)) ? path.resolve(f)
    : path.resolve(dir, f), 'utf8')).join('\n')));

/** The latest round of `artifact` its maker filed. */
export const roundOf = (order, artifact) => Math.max(0, ...(order.records
  ?? []).filter((r) => r.kind === 'make' && r.artifact === artifact)
  .map((r) => r.round ?? 0));

const refused = (t) => sentBack(t) || unlifted(t) || keptRefused(t)
  || Boolean(t.stopped && t.stands === false);

/** The refused talk of `h`'s reader whose words `h` says again, as a round
 * made since. A version that moved with no new round is read anew. */
export function sameRefused(order, dir, h, id) {
  const { talks } = order;
  const round = roundOf(order, h.artifact);
  const own = (t) => t.id !== id && t.id.endsWith(`>${h.reader}`)
    && t.id.startsWith(`hand-over/${h.artifact}@`) && t.said && refused(t)
    && round > t.round;
  const held = talks.filter(own);
  if (!held.length || talks.some((t) => t.id === id)) return undefined;
  const said = saidPrint(dir, h);
  return held.findLast((t) => t.said === said);
}

const WHY = (h, t) => `hand-over: the same words came back as ${h.artifact} `
  + `v${h.version} (refused on talk ${t.id}). Ask for new ones, or lift the `
  + 'finding if it is taste.';

/** One row for each repeat, in the place of its talk's; `before` keeps the
 * time of a row already filed, so it alarms once. */
export function sameRows(order, job, repeats, before) {
  for (const { h, old } of repeats) {
    const why = WHY(h, old);
    const had = before.find((r) => r.matter === old.id && r.why === why);
    rowsOff(order, [old.id]);
    rowOn(order, had ?? { order: job, matter: old.id, talk: old.id,
      seat: old.to, why });
    if (had) order.approvals.splice(-1, 1, had);
  }
}
