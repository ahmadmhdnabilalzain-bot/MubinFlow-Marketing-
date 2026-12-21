// The novelty gate as the concept gates call it (client memory): the
// approved concepts of an order against the record of its client. An
// order with no client record has nothing to repeat, so nothing to
// refuse.
import { readRecord } from './client-record.mjs';
import { freshProblems, noveltyProblems } from './client-novelty.mjs';

const today = () => new Date().toISOString().slice(0, 10);

/** Why the approved concepts repeat the client's earlier work or take
 * no fresh route; [] when the order holds no client record or they do
 * not. */
export function clientNoveltyFaults(order, approved) {
  const c = order?.clientRecord;
  if (!c?.dir) return [];
  const record = readRecord(c.dir);
  return [...noveltyProblems(approved, record, c.asOf ?? today()),
    ...freshProblems(approved, record)];
}
