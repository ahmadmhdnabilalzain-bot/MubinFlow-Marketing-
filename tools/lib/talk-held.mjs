// When a ruled talk is held and by whose silence, what releases it, and
// how many tries the ruled work has had.
import { answeredBefore, ASKS } from './talk-question.mjs';
import { onFile, TRIED } from './work-print.mjs';
import { askerOwes } from './talk-asker.mjs';
import { askManagerAgain, managerOwes, marked,
  NO_ANSWER, sinceRelease }
  from './talk-manager.mjs';
import { askerNo, waits } from './talk-state.mjs';

export { TRIED };
export const PAID_TRIED = `${TRIED} begins.`;
export const FREE_TRIED = `${TRIED}, which costs no make, begins.`;

/** Heads the event of a try that left the ruled work as it was. */
export const NOTHING_NEW = 'No new work came on the ruling.';
const MAKER_AGAIN = 'The maker is asked again.';

/** The turns since the release, without a refusal a later ruling has
 * answered; a silence stays, and its seat waits on. */
const standing = (t) => {
  const now = sinceRelease(t);
  const ruled = now.findLastIndex((x) => x.kind === 'ruling');
  return now.filter((x, i) => i >= ruled || !x.refusal || x.silent);
};

const refusals = (t) => {
  const now = standing(t);
  return now.slice(now.findLastIndex((x) => x.reasked) + 1)
    .filter((x) => x.refusal && !askerNo(t, x));
};

/** The talk with what is missing to be asked afresh by a later run: the
 * confirmation of the sides `who`, else of every side held, the silent
 * manager's word (talk-manager) or the maker's work on the ruling. The
 * tries at it stay used. */
export function reasked(t, at, who) {
  // the manager is woken only where their own time has come
  if (managerOwes(t) && (!who || who.includes(t.ruler))) {
    return askManagerAgain(t, at);
  }
  const text = makerOwes(t) ? MAKER_AGAIN : 'The confirmation is asked again.';
  const sides = who ?? heldSides(t);
  return { ...t, asks: {}, turns: [...t.turns,
    ...(sides.length ? sides : [t.to]).map((by) => ({ by, kind: 'event',
      text, at, reasked: true }))] };
}

/** A make that failed waits for the clock, so it has its row. The spend
 * gate's refusal counts none here: its row is its own (make-gate). */
export const failing = (t) => !t.acted && t.broke?.n > 0;

/** A counted try's mark, either kind. */
export const isTry = (x) => x.text === PAID_TRIED || x.text === FREE_TRIED;

/** True where nothing more is bought on the ruled work: a side gave no
 * answer, or its makes are used. Two in all; free work the asker has
 * refused twice has one more, on the manager's answer. A person's release
 * wipes the silences, never the tries: it buys exactly one more, and a
 * refusal of that one holds at once. */
export function spent(t) {
  // work returned after a "stands" lifted nothing: one version a release
  if (t.back && sinceRelease(t).some(isTry)) return true;
  const freed = t.turns.length - sinceRelease(t).length;
  // a try that ended in a question made nothing and is none
  const tried = (x, i) => isTry(x) && !t.turns.slice(i + 1)
    .find((y) => isTry(y) || y.kind === 'ruling'
      || y.text.startsWith(ASKS))?.text.startsWith(ASKS);
  const starts = t.turns.filter(tried);
  const before = t.turns.slice(0, freed).filter(tried).length;
  const more = !freed && starts.at(-1)?.text === FREE_TRIED
    && t.turns.filter((x) => askerNo(t, x)).length >= 2;
  return refusals(t).length > 0
    || starts.length >= Math.max(more ? 3 : 2, freed ? before + 1 : 0);
}

/** The turn of the last try that came to nothing, where the clock may
 * still have the maker make one; undefined where not. */
export function makerOwes(t) {
  if (!waits(t) || spent(t) || askerOwes(t)) return undefined;
  const last = sinceRelease(t).findLast((x) => x.kind === 'ruling'
    || x.reasked || x.text.startsWith(NOTHING_NEW));
  return last?.text.startsWith(NOTHING_NEW) ? last : undefined;
}

/** The hold of one side, open until the clock wakes that side. */
export function sideHeld(t, side) {
  const now = standing(t);
  const woken = now.findLastIndex((x) => x.reasked && x.by === side);
  // what waited for the manager is lifted by the manager's own wake
  const manager = now.findLast(marked);
  return now.slice(woken + 1)
    .filter((x) => x.refusal && x.by === side && !askerNo(t, x)
      && !(x.text.startsWith(NO_ANSWER) && manager
        && now.indexOf(manager) > now.indexOf(x)));
}

/** The sides of a talk that wait, each by its own hold. */
export const heldSides = (t) => (t.state === 'confirmed' ? []
  : [...new Set([t.asker, t.to])].filter((s) => sideHeld(t, s).length));

/** True where a seat refused or confirmed nothing, and the talk is held. */
export const silentHeld = (t) => t.state !== 'confirmed'
  && (refusals(t).length > 0 || heldSides(t).length > 0);

/** Held because somebody said nothing: a side gave no confirmation, or
 * the manager no ruling or answer. The clock asks these again; no other
 * hold. */
export const silent = (t) => (silentHeld(t)
  && refusals(t).every((x) => x.silent)) || managerOwes(t)
  || askerOwes(t) || makerOwes(t) !== undefined;

/** True where nothing more is asked or bought on the talk by itself. */
export const held = (t) => silentHeld(t) || managerOwes(t)
  || (waits(t) && (spent(t) || onFile(t)));

/** Neither ended nor held for a person: a seat's next time is still to
 * come, so the order's clock comes back to it. */
export const unended = (t) => t.state !== 'confirmed' && !held(t);

/** Waiting on the clock: a seat gave nothing on its last call, or the talk
 * rests on a question already answered. A person frees it as a hold. */
export const resting = (t) => {
  if (['silent', 'failed'].includes(t.calls?.at(-1)?.end)) return true;
  const x = t.turns.at(-1);
  return t.state !== 'confirmed' && x?.kind === 'again'
    && answeredBefore(t, x.by, x.text);
};

/** The talk with its hold released: fresh tries under the same limits,
 * `words` filed as `by`'s own turn. Called by the answer to the talk-held
 * alarm and nothing else; the caller saves what it gets. */
export function reopen(t, words, by = 'person') {
  // a run that died while asking again left the row and no refusal yet
  if (!held(t) && !resting(t) && !t.turns.at(-1)?.reasked) {
    throw new Error(`talk ${t.id} is not held: nothing to reopen`);
  }
  const text = String(words ?? '').trim();
  if (!text) throw new Error(`talk ${t.id}: reopening needs the words`);
  return { ...t, asks: {}, turns: [...t.turns, { by, kind: 'event', text,
    at: new Date().toISOString(), released: true }] };
}
