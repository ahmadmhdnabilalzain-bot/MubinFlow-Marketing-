// A fixed line the client is owed is kept on the order until it is
// written: the clock's job tells it on every pass, whatever step the order
// is at, and the same key is one message.
import { readOrderFile, writeOrderFile } from './hand-edit.mjs';

/** `line`: 'asItWas' or 'askInChat' (order-texts.ts). */
export function owe(file, key, line) {
  writeOrderFile(file, owing(readOrderFile(file), key, line));
}

/** `order` with the line owed, for a caller's own write. */
export function owing(order, key, line) {
  const had = order.changeOwed ?? [];
  return had.some((x) => x.key === key) ? order
    : { ...order, changeOwed: [...had, { key, line }] };
}
