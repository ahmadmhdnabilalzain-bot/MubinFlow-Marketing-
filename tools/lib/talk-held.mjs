// When a ruled talk is held and by whose silence, what releases it, and
// how many tries the ruled work has had.
import { askerOwes } from './talk-asker.mjs';
import { askManagerAgain, managerOwes, sinceRelease }
  from './talk-manager.mjs';
import { askerNo, waits } from './talk-state.mjs';

export const TRIED = 'A try at the ruled work begins.';
export const FREE_TRIED = 'A try at the ruled work, which costs no make, '
  + 'begins.';

/** Heads the event of a try that left the ruled work as it was. */
export const NOTHING_NEW = 'No new work came on the ruling.';
/** Why a try brought nothing back: it threw, or could not be read. */
export const LOST = 'nothing came back: ';
const MAKER_AGAIN = 'The maker is asked again.';

const refusals = (t) => {
  const now = sinceRelease(t);
  return now.slice(now.findLastIndex((x) => x.reasked) + 1)
    .filter((x) => x.refusal && !askerNo(t, x));
};

/** The talk with what is missing to be asked afresh by a later run: the
 * confirmation of a side, the silent manager's word (talk-manager) or the
 * maker's work on the ruling. The tries at it stay used. */
export function reasked(t, at) {
  if (managerOwes(t)) return askManagerAgain(t, at);
  const text = makerOwes(t) ? MAKER_AGAIN : 'The confirmation is asked again.';
  return { ...t, asks: {}, turns: [...t.turns, { by: t.to, kind: 'event',
    text, at, reasked: true }] };
}

/** A counted try's mark, either kind. */
export const isTry = (x) => x.text === TRIED || x.text === FREE_TRIED;

/** A turn that records no real answer to a try: somebody's silence, or a
 * make that brought nothing back. */
const empty = (y) => y.silent === true
  || y.text.startsWith(`${NOTHING_NEW} ${LOST}`);

/** The try marks that count, over the whole talk. A release takes away the
 * silences alone: an earlier try that ended in one is forgotten, and so is
 * one a run died in; a real refusal stays counted. */
function tries(t) {
  const freed = t.turns.length - sinceRelease(t).length;
  return t.turns.filter((x, i) => {
    if (!isTry(x)) return false;
    if (i >= freed) return true;
    const after = t.turns.slice(i + 1, freed);
    const end = after.findIndex(isTry);
    const own = after.slice(0, end < 0 ? after.length : end);
    // a real answer is filed after its try; a run that died filed none
    return own.some((y) => y.refusal === true
      || y.text.startsWith(NOTHING_NEW)) && !own.some(empty);
  });
}

/** True where nothing more is bought on the ruled work: a side gave no
 * answer, or its makes are used. Two in all; free work the asker has
 * refused twice has one more, on the manager's answer. */
export function spent(t) {
  const starts = tries(t);
  const more = starts.at(-1)?.text === FREE_TRIED
    && t.turns.filter((x) => askerNo(t, x)).length >= 2;
  return refusals(t).length > 0 || starts.length >= (more ? 3 : 2);
}

/** The turn of the last try that came to nothing, where the clock may
 * still have the maker make one; undefined where not. */
export function makerOwes(t) {
  if (!waits(t) || spent(t) || askerOwes(t)) return undefined;
  const last = sinceRelease(t).findLast((x) => x.kind === 'ruling'
    || x.reasked || x.text.startsWith(NOTHING_NEW));
  return last?.text.startsWith(NOTHING_NEW) ? last : undefined;
}

/** True where a seat refused or confirmed nothing, and the talk is held. */
export const silentHeld = (t) => t.state !== 'confirmed'
  && refusals(t).length > 0;

/** Held because somebody said nothing: a side gave no confirmation, or
 * the manager no ruling or answer. The clock asks these again; no other
 * hold. */
export const silent = (t) => (silentHeld(t)
  && refusals(t).every((x) => x.silent)) || managerOwes(t)
  || askerOwes(t) || makerOwes(t) !== undefined;

/** True where nothing more is asked or bought on the talk by itself. */
export const held = (t) => silentHeld(t) || managerOwes(t)
  || (waits(t) && spent(t));

/** The talk with its hold released: fresh tries under the same limits,
 * `words` filed as `by`'s own turn. Called by the answer to the talk-held
 * alarm and nothing else; the caller saves what it gets. */
export function reopen(t, words, by = 'person') {
  // a run that died while asking again left the row and no refusal yet
  if (!held(t) && !t.turns.at(-1)?.reasked) {
    throw new Error(`talk ${t.id} is not held: nothing to reopen`);
  }
  const text = String(words ?? '').trim();
  if (!text) throw new Error(`talk ${t.id}: reopening needs the words`);
  return { ...t, asks: {}, turns: [...t.turns, { by, kind: 'event', text,
    at: new Date().toISOString(), released: true }] };
}
