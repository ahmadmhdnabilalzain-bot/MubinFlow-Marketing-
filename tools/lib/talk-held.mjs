// When a ruled talk is held and by whose silence, what releases it, and
// how many tries the ruled work has had.
import { askerOwes } from './talk-asker.mjs';
import { askManagerAgain, managerOwes, sinceRelease }
  from './talk-manager.mjs';
import { askerNo, waits } from './talk-state.mjs';

export const TRIED = 'A try at the ruled work begins.';
export const FREE_TRIED = 'A try at the ruled work, which costs no make, '
  + 'begins.';

const refusals = (t) => {
  const now = sinceRelease(t);
  return now.slice(now.findLastIndex((x) => x.reasked) + 1)
    .filter((x) => x.refusal && !askerNo(t, x));
};

/** The talk with what is missing to be asked afresh by a later run: the
 * confirmation of a side, or the silent manager's word (talk-manager).
 * The tries at the ruled work stay used. */
export const reasked = (t, at) => (managerOwes(t) ? askManagerAgain(t, at)
  : { ...t, asks: {}, turns: [...t.turns, { by: t.to, kind: 'event',
    text: 'The confirmation is asked again.', at, reasked: true }] });

/** A counted try's mark, either kind. */
export const isTry = (x) => x.text === TRIED || x.text === FREE_TRIED;

/** True where nothing more is bought on the ruled work: a side gave no
 * answer, or its makes are used. Two over all runs; free work the asker
 * has refused twice has one more, on the manager's answer. */
export function spent(t) {
  const now = sinceRelease(t);
  const starts = now.filter(isTry);
  const more = starts.at(-1)?.text === FREE_TRIED
    && now.filter((x) => askerNo(t, x)).length >= 2;
  return refusals(t).length > 0 || starts.length >= (more ? 3 : 2);
}

/** True where a seat refused or confirmed nothing, and the talk is held. */
export const silentHeld = (t) => t.state !== 'confirmed'
  && refusals(t).length > 0;

/** Held because somebody said nothing: a side gave no confirmation, or
 * the manager no ruling or answer. The clock asks these again; no other
 * hold. */
export const silent = (t) => (silentHeld(t)
  && refusals(t).every((x) => x.silent)) || managerOwes(t)
  || askerOwes(t);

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
