// The one rework of a ruled record (LEDGER 5dp): the seat that wrote it
// gets its record, the ruling's words whole and what the one who asked
// asked, and gives the record again. The new version is filed on the talk;
// the old ones stay in its history. It goes on only changed and taken
// (talk-maker realWork), within the talk's own count of tries.
import { realWork } from './talk-maker.mjs';
import { NOTHING_NEW } from './talk-ruling.mjs';
import { askerCheck, heard } from './talk-seat.mjs';
import { LATER, whole } from './talks.mjs';

const REWORK = 'A manager ruled that what you wrote cannot stay as it is. '
  + 'Give the whole of it again, changed so that it does what the ruling '
  + 'says and nothing else. Answer with the new text only.';
const FILED = 'A new version of the record:\n';

/** The record as last filed on `t`, else `record`. */
export const latest = (t, record) => t.turns.findLast((x) => x.kind === 'event'
  && x.text.startsWith(FILED))?.text.slice(FILED.length) ?? record;

const askedBy = (t) => t.turns
  .findLast((x) => x.kind === 'again' && x.by === t.asker)?.text ?? '';

const after = (t) => t.turns
  .slice(t.turns.findLastIndex((x) => x.kind === 'ruling') + 1);

/** The paid text on `t` of a try that was never ended: a run that died
 * after it was filed finishes from it. A try that came to nothing, a no
 * or a release asks the maker again. */
function kept(t, record, taker) {
  const turns = after(t);
  const i = turns.findLastIndex((x) => x.kind === 'event'
    && x.text.startsWith(FILED));
  if (i < 0) return undefined;
  // text that changed nothing is not kept: the maker is asked again
  const before = turns.slice(0, i).findLast((x) => x.kind === 'event'
    && x.text.startsWith(FILED))?.text.slice(FILED.length) ?? record;
  if (turns[i].text.slice(FILED.length) === before) return undefined;
  // a no from whoever checks it: that seat is not always the one who asked
  const since = turns.slice(i + 1);
  // a check nobody answered refuses nothing
  if (since.some((x) => x.kind === 'again' || (x.refusal && !x.unchecked)
    || x.released || x.text.startsWith(NOTHING_NEW))) return undefined;
  return { words: turns[i].text.slice(FILED.length),
    taken: since.some((x) => x.kind === 'confirm'
      && x.by === (taker ?? t.asker)) };
}

/** `made` filed on `t` as `author`'s new version of `record`, the one it
 * replaces staying in the talk's history. */
export function filed(t, author, record, made) {
  const at = new Date().toISOString();
  t.turns.push({ by: author, kind: 'event',
    text: `The version before:\n${latest(t, record)}`, at });
  t.turns.push({ by: author, kind: 'event', text: `${FILED}${made}`, at });
}

const isText = (text) => /[\p{L}\p{N}]/u.test(text);

/** The `act` of a talk about `record`. `write(task, t)`: its writer;
 * `check(task, t)`: the one who asked; `save` counts the asking; `by`:
 * the writer's seat, where it is not the one that answers the talk;
 * `taker`: who takes it, where the asker is the writer; `unchecked(t,
 * made)`: given where a silent check is no try, and keeps the text. */
export function rework({ record, write, check, save, by, taker,
  unchecked }) {
  let now = record;
  let made;
  const real = realWork(() => now, async (order, t) => {
    const had = kept(t, record, taker);
    if (had) {
      made = had.words;
      now = made;
      return (by ?? t.to) === t.to ? made : '';
    }
    const task = `${REWORK}\nThe ruling: ${order}\nThe one who asked: ${
      askedBy(t)}\n\nYour record:\n${latest(t, record)}`;
    const written = await write(task, t);
    // LATER: no answer came, so no try was made
    if (written === LATER) return LATER;
    made = String(written ?? '').trim();
    // "{}" or no letter or digit is no document
    if (!isText(made)) return undefined;
    // an event turn is held to the same length as a spoken one
    now = whole(made, 'the new version of the record');
    const author = by ?? t.to;
    filed(t, author, record, made);
    // words returned are filed as the answerer's: only its own are
    return author === t.to ? made : '';
  }, check, save, taker, (t) => kept(t, record, taker)?.taken);
  // a silent asker is asked about the same text on the clock, none made anew
  return Object.assign(async (order, t) => {
    made = undefined;
    const got = await real(order, t);
    // nothing taken: the old shape, or the declared same work
    const none = got?.nothing || got?.outcome === 'same-work';
    if (!(none && t.turns.at(-1)?.silent && made)) return got;
    if (!unchecked) return { ...got, made: { words: made } };
    unchecked(t, made);
    return LATER;
  }, { counted: real.counted, free: real.free,
    // read even where the run that made it used the last try
    unread: (t) => kept(t, record, taker) !== undefined,
    check: heard((t, words) => askerCheck(t, (task) => check(task, t),
      { work: words }, save, taker)) });
}
