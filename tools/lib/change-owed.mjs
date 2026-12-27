// A fixed line the client is owed is kept on the order until it is
// written: the clock's job tells it on every pass, whatever step the order
// is at, and the same key is one message.
import { readOrderFile, writeOrderFile } from './hand-edit.mjs';

/** `line`: 'asItWas' or 'askInChat' (order-texts.ts). */
export function owe(file, key, line) {
  const order = readOrderFile(file);
  const had = order.changeOwed ?? [];
  if (had.some((x) => x.key === key)) return;
  writeOrderFile(file, { ...order, changeOwed: [...had, { key, line }] });
}
