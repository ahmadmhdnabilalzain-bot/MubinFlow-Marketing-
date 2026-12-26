// The one rework of a ruled record (LEDGER 5dp): the seat that wrote it
// gets its record, the ruling's words whole and what the one who asked
// asked, and gives the record again. The new version is filed on the talk;
// the old ones stay in its history. It goes on only changed and taken
// (talk-maker realWork), within the talk's own count of tries.
import { realWork } from './talk-maker.mjs';
import { whole } from './talks.mjs';

const REWORK = 'A manager ruled that what you wrote cannot stay as it is. '
  + 'Give the whole of it again, changed so that it does what the ruling '
  + 'says and nothing else. Answer with the new text only.';
const FILED = 'A new version of the record:\n';

/** The record as last filed on `t`, else `record`. */
export const latest = (t, record) => t.turns.findLast((x) => x.kind === 'event'
  && x.text.startsWith(FILED))?.text.slice(FILED.length) ?? record;

const askedBy = (t) => t.turns
  .findLast((x) => x.kind === 'again' && x.by === t.asker)?.text ?? '';

/** The `act` of a talk about `record`. `write(task, t)`: its writer;
 * `check(task, t)`: the one who asked; `save` counts the asking; `by`:
 * the writer's seat, where it is not the one that answers the talk;
 * `taker`: who takes it, where the asker is the writer. */
export function rework({ record, write, check, save, by, taker }) {
  let now = record;
  return realWork(() => now, async (order, t) => {
    const task = `${REWORK}\nThe ruling: ${order}\nThe one who asked: ${
      askedBy(t)}\n\nYour record:\n${latest(t, record)}`;
    const made = String(await write(task, t) ?? '').trim();
    if (!made) return undefined;
    // an event turn is held to the same length as a spoken one
    now = whole(made, 'the new version of the record');
    const author = by ?? t.to;
    // the one it replaces stays in the talk's history
    t.turns.push({ by: author, kind: 'event',
      text: `The version before:\n${latest(t, record)}`,
      at: new Date().toISOString() });
    t.turns.push({ by: author, kind: 'event', text: `${FILED}${made}`,
      at: new Date().toISOString() });
    // words returned are filed as the answerer's: only its own are
    return author === t.to ? made : '';
  }, check, save, taker);
}
