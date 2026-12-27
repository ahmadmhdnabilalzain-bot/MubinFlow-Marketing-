// The print of what a seat was handed is taken from those very bytes,
// before the ask. A file that moved during the ask takes no approval and is
// judged anew at the next run; one row only if that repeats.
import { rowOn, rowsOff } from './held-file.mjs';

/** True where the piece moved under `seat`. Counted on the order. */
export function movedUnderAsk(order, subject, { seat, before, after,
  id = order.jobNumber ?? order.orderId }) {
  const matter = `moved:${subject}`;
  const moved = before !== after;
  const times = moved ? (order.moved?.[subject] ?? 0) + 1 : 0;
  if (times || order.moved) {
    order.moved = { ...order.moved, [subject]: times };
  }
  if (!moved) rowsOff(order, [matter]);
  else if (times > 1) {
    rowOn(order, { order: id, matter, seat,
      why: `${movedWhy(subject, seat)} It has happened more than once: `
        + 'leave the file still and run the same command again' });
  }
  return moved;
}

export const movedWhy = (subject, seat) => `${subject}: the file changed `
  + `while ${seat} was reading it, so nothing is approved; it is judged `
  + 'anew.';
