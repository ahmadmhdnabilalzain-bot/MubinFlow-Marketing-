// Which counted takes of a film's picture ever left: only a send spends a
// take or can lose one. A run cut before it costs nothing and starts again
// by itself, three times at one place at most.
import { notingSends, onlyKept } from './paid-place.mjs';

/** Cut runs at one take, unsent, before it is held for a person. */
export const CUTS = 3;
const WORDS = 'stopped three times before anything was bought';

/** The takes of `row` whose send left. A row from before takes were
 * noted counts every take it holds. */
export const sentOf = (row) => (row.sent ??= Array.from({ length: row.n },
  (_x, i) => i + 1));

/** `fn`, take `n` of `row` noted and paid for as its send leaves. */
export const sending = (k, row, n, paid, fn) => notingSends(() => {
  if (sentOf(row).includes(n)) return;
  row.sent.push(n);
  k.pay(k.d.parts.price, paid);
  k.keep();
}, fn);

/** Counts a run that was cut at take `n` before it sent. The words to hold
 * the take with, once it has been cut `CUTS` times; a release starts the
 * count again. */
export function cutAt(k, row, n) {
  row.cuts ??= {};
  if (k.d.parts.talk?.gate(row.talk).releases) row.cuts[n] = 0;
  row.cuts[n] = (row.cuts[n] ?? 0) + 1;
  k.keep();
  return row.cuts[n] >= CUTS ? WORDS : null;
}

/** A sent take with no file, as the paid door still has it: saved, or
 * sent and collected, with nothing sent for it. Null where the door has
 * nothing: only then is it lost. */
export async function atDoor(look) {
  const found = {};
  try {
    return await onlyKept(found, look);
  } catch (e) {
    if (!found.none) throw e;
    return null;
  }
}
