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

/** True where an unanswered ask is why `t` waits: the ask's row, which
 * the clock wakes, is the one row of that cause. */
const asleep = (talks, t) => [`fix-${t.to}`, `ruled-${t.to}`,
  `word-${t.asker}`, `word-${t.to}`, `again-${t.to}`]
  .some((kind) => talks.some((x) => isAsk(x) && x.id.endsWith(`:${kind}`)));

/** A held talk is told at the stop that finds it, not one run later. */
export function tellHeld({ file, jobNumber }) {
  const talks = talksIn(file);
  const mine = talks.filter((t) => !isAsk(t) && holds(t)
    && !asleep(talks, t));
  for (const t of mine) {
    noteTalk(homed(t, file, jobNumber), { file, order: jobNumber }, t.id);
  }
  return mine.length;
}

/** Who owes the word of a silent ask on a talk, and that talk: the ruler
 * their ruling, or the specialist their yes on the mended page. */
function owedOn(file, kind) {
  const open = talksIn(file).filter((x) => !isAsk(x)
    && x.state !== 'confirmed');
  const who = /^fix-(.+)$/.exec(kind)?.[1];
  if (who) {
    const t = open.findLast((x) => x.to === who && x.state === 'answered');
    return t && { t, by: t.asker };
  }
  const t = kind === 'rule' && open.findLast((x) => x.ruler
    && !x.turns.some((y) => y.kind === 'ruling'));
  return t ? { t, by: t.ruler } : undefined;
}

/** A silent seat that owes a talk its word holds that talk, for the one
 * clock and row; true where there is such a talk. */
function heldRuling(ctx, e) {
  const owed = owedOn(ctx.file, e.kind);
  if (!owed) return false;
  changeTalk(ctx.file, owed.t.id, (was) => ({ ...was, turns: [...was.turns,
    { by: owed.by, kind: 'event', text: e.message,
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
