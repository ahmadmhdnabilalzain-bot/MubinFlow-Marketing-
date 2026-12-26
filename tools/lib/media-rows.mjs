// The rows a media review puts on the order's file for the account manager.
import fs from 'node:fs';
import path from 'node:path';
import { writeAtomic } from './atomic-write.mjs';
import { withFile } from './file-lock.mjs';
import { byCommand, commandNow, handInWhy } from './hand-in.mjs';
import { rowGone } from './held-file.mjs';
import { heldRow } from './held-row.mjs';
import { ruledStop } from './judge-talk.mjs';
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
    const rows = order.approvals ?? [];
    const mine = (r) => r.kind === 'held' && r.matter === matter;
    const row = heldRow({ order: a.job, matter, seat: a.maker,
      at: new Date().toISOString(), why, clock });
    if (rows.some((r) => mine(r) && r.why === row.why)) return;
    order.approvals = [...rows.filter((r) => !mine(r)), row];
    writeAtomic(a.order, `${JSON.stringify(order, null, 2)}\n`);
  });
}

/** The command of this review, run again: its order is named for the
 * model's door too. */
const command = (a) => commandNow(a.order
  ? { MF_ORDER_FILE: path.resolve(a.order) } : {});

/** A talk that holds delivery always has its row, which names it: while
 * it is not confirmed, while no take has met the ruling (the take itself
 * is made by the step's worker), or while the ruling could not lift what
 * was found. */
export function holdFor(a, talk, unlifted) {
  if (unlifted) {
    fileRow(a, talk.id, `${talk.id} is held: ${unlifted}`, false);
  } else if (owed(talk)) {
    fileRow(a, talk.id, onFile(talk)
      ? `${talk.id} is held: ${fileSaid(talk)} ${byCommand(command(a))}`
      : handInWhy(talk, a.maker, command(a)), true);
  } else if (talk && talk.state !== 'confirmed') {
    fileRow(a, talk.id, `${talk.id} holds delivery: not yet confirmed`);
  }
}

/** A closed talk keeps no row, whichever run closed it: asked of the
 * talks as filed. */
export function dropRows(a, file, own) {
  const last = new Map(readKept(file, []).filter((t) => t.id.startsWith(own))
    .map((t) => [t.id, t]));
  for (const t of last.values()) {
    if (t.state === 'confirmed' && !owed(t)) rowGone(a.order, t.id);
  }
}
