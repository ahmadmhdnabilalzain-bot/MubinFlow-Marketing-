// How a run of the contact check holds an order: a held talk is told at
// once, a silent seat or ruler holds on a talk and its one row, and one
// run at a time checks an order.
import { holdAsk, isAsk } from './contact-ask.mjs';
import { changeTalk, talksIn } from './contact-talks-file.mjs';
import { lockRun, unlockRun } from './run-lock.mjs';
import { homed } from './talk-home.mjs';
import { held as holds } from './talk-ruling.mjs';
import { noteTalk } from './talk-unfinished.mjs';

export const stop = (message) => ({ ok: false, code: 'failed', told: true,
  message });

/** A held talk is told at the stop that finds it, not one run later. */
export function tellHeld({ file, jobNumber }) {
  const mine = talksIn(file).filter((t) => !isAsk(t) && holds(t));
  for (const t of mine) {
    noteTalk(homed(t, file, jobNumber), { file, order: jobNumber }, t.id);
  }
  return mine.length;
}

/** A silent ruler holds the talk they rule, for the one clock and row;
 * true where there is such a talk. */
function heldRuling(ctx, e) {
  const t = talksIn(ctx.file).findLast((x) => !isAsk(x) && x.ruler
    && x.state !== 'confirmed' && !x.turns.some((y) => y.kind === 'ruling'));
  if (e.kind !== 'rule' || !t) return false;
  changeTalk(ctx.file, t.id, (was) => ({ ...was, turns: [...was.turns,
    { by: was.ruler, kind: 'event', text: e.message,
      at: new Date().toISOString(), refusal: true, silent: true }] }));
  tellHeld(ctx);
  return true;
}

/** A seat that gave nothing holds the order on a talk and its row. */
export async function heldBy(ctx, e) {
  if (e.name !== 'Unread') throw e;
  if (!heldRuling(ctx, e)) {
    await holdAsk(ctx, { kind: e.kind, seat: e.seat, message: e.message });
  }
  return stop(e.message);
}

/** One run at a time on an order: two at once would each pay, and file
 * a row each. */
export async function alone(ctx, run) {
  const lock = `${ctx.file}.contact-run`;
  if (!lockRun(lock)) return stop('another run is checking this order now');
  try { return await run(); } finally { unlockRun(lock); }
}
