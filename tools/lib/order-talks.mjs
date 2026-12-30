// The talks a road keeps on an order, read once and saved as it goes: the
// save lays only this road's changes on what is filed (order-rows.mjs).
// Nothing is asked twice and nothing is thrown: a change that no longer
// fits the filed talk is held in one row that keeps its words.
import { withFile } from './file-lock.mjs';
import { readOrderFile, writeOrderFile } from './hand-edit.mjs';
import { readEarlier } from './order-rows.mjs';

/** `{ talks, save }`: the talks as filed now, under `field`. A save puts
 * them on the order as it is then: the rest of it is never an old copy. */
export function talksOn(file, field = 'talks') {
  // homed as any read of an order is: a held talk knows its job's file
  const talks = readOrderFile(file)[field] ?? [];
  let was = JSON.stringify(talks);
  const save = () => withFile(file, () => {
    const order = readOrderFile(file);
    order[field] = talks;
    readEarlier(order, field, JSON.parse(was));
    writeOrderFile(file, order);
    was = JSON.stringify(talks);
  });
  return { talks, save };
}
