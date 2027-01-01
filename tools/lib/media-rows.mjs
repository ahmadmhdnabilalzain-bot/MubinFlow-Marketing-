// The rows a media review puts on the order's file for the account manager.
import fs from 'node:fs';
import path from 'node:path';
import { writeAtomic } from './atomic-write.mjs';
import { withFile } from './file-lock.mjs';
import { byCommand, commandNow, handInWhy, releaseThenHandInWhy }
  from './hand-in.mjs';
import { rowGone, rowOn } from './held-file.mjs';
import { ruledStop } from './judge-talk.mjs';
import { talksFile } from './media-piece.mjs';
import { silent } from './talk-held.mjs';
import { held } from './talk-ruling.mjs';
import { atHome } from './talk-home.mjs';
import { rowClosed } from './talk-row.mjs';
import { ruledText } from './talk-state.mjs';
import { readKept } from './talks.mjs';
import { fileSaid, onFile } from './work-print.mjs';

/** The ruling the next take must meet, whole, for its maker; else ''. */
export const owed = (talk) => (ruledStop(talk) && !talk.acted
  ? `\nThe manager's ruling, to be met by the next take:\n${
    ruledText(talk)}\n` : '');

/** One row for a matter, saying what holds it now. */
export function fileRow(a, matter, why, clock) {
  if (!a.order || !fs.existsSync(a.order)) return;
  withFile(a.order, () => {
    const order = JSON.parse(fs.readFileSync(a.order, 'utf8'));
    const had = JSON.stringify(order.approvals);
    // one row for the talk, its words what is true now (held-join)
    rowOn(order, { order: a.job, matter, talk: matter, seat: a.maker, why,
      clock });
    if (JSON.stringify(order.approvals) === had) return;
    writeAtomic(a.order, `${JSON.stringify(order, null, 2)}\n`);
  });
}

/** The command of this review, run again: its order is named for the
 * model's door too. */
const command = (a) => commandNow(a.order
  ? { MF_ORDER_FILE: path.resolve(a.order) } : {});

/** What the row of a ruled talk waiting for its take says. */
function takeWhy(a, talk) {
  if (onFile(talk)) {
    return `${talk.id} is held: ${fileSaid(talk)} ${byCommand(command(a))}`;
  }
  // a silence is the clock's to ask again, and needs no release
  return held(talk) && !silent(talk)
    ? releaseThenHandInWhy(talk, talksFile(a), command(a))
    : handInWhy(talk, a.maker, command(a));
}

/** A talk that holds delivery always has its row, which names it: while
 * it is not confirmed, while no take has met the ruling (the take itself
 * is made by the step's worker), or while the ruling could not lift what
 * was found. */
export function holdFor(a, talk, unlifted) {
  if (unlifted) {
    // who makes the new piece, and how it comes in; its talk then passes
    fileRow(a, talk.id, `${talk.id} is held: ${unlifted}. ${a.maker} makes `
      + `it. ${byCommand(command(a))}`, false);
  } else if (owed(talk)) {
    fileRow(a, talk.id, takeWhy(a, talk), true);
  } else if (talk && talk.state !== 'confirmed' && held(talk)) {
    fileRow(a, talk.id, `${talk.id} holds delivery: not yet confirmed`);
  }
}

/** A closed talk keeps no row, whichever run closed it: asked of the
 * talks as filed. A run killed between the save and the door's closing
 * leaves the door's row, so it is closed here too. */
export function dropRows(a, file, own) {
  const last = new Map(readKept(file, []).filter((t) => t.id.startsWith(own))
    .map((t) => [t.id, t]));
  for (const t of last.values()) {
    if (t.state !== 'confirmed' || owed(t)) continue;
    rowClosed(atHome(t, { file: a.order ?? path.resolve(a.out), job: a.job }));
    rowGone(a.order, t.id);
  }
}
