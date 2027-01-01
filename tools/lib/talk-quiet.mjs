// A seat that says nothing, or whose call breaks, has not answered: that
// is filed on the talk and the seat is asked again by the clock. A mend
// that does not come through is tried twice over all runs, then held until
// a release. A refusal of ours (the spend gate, a wrong model) is loud.
import { arrived } from './answer-arrived.mjs';
import { askUntil, BROKE, recorded, stillWaits } from './talk-ask.mjs';
import { sinceRelease } from './talk-manager.mjs';
import { isSilence } from './seat-silence.mjs';
import { Unpointed } from './talk-door.mjs';
import { silentHeld } from './talk-ruling.mjs';
import { readSaid, saidWords } from './strict-answer.mjs';
import { LATER } from './talks.mjs';
import { UsageRefusal } from './usage.mjs';

/** True where the fault is our own: it is never taken for silence. */
export const ours = (e) => e instanceof UsageRefusal || e?.ours === true;

/** `ask()`; '', a reply that cannot be read, where the seat said nothing or
 * its reply was turned back for its points; BROKE where the call broke. */
export const quiet = async (ask) => {
  try {
    return await ask();
  } catch (e) {
    if (ours(e)) throw e;
    return isSilence(e) || e instanceof Unpointed ? '' : BROKE;
  }
};

/** `read` of `who`'s answer, or LATER: held for its silence already, or
 * silent in every asking and now filed so. `read` gives undefined for an
 * answer that cannot be read. */
export async function answerOrFile(t, who, ask, read, save) {
  if (silentHeld(t)) return LATER;
  const got = await askUntil(t, who, () => quiet(ask), read, save);
  if (got !== undefined) return got;
  t.turns.push({ by: who, kind: 'event', text: `${who} gave no confirmation.`,
    at: new Date().toISOString(), refusal: true, silent: true });
  await save?.();
  return LATER;
}

/** The reviewer's verdict { settled, words }, or undefined where the
 * answer gives no true yes or no in words. */
export function readable(reply) {
  const got = readSaid(reply);
  return got.kind === 'unreadable' ? undefined
    : { settled: got.kind === 'passed', words: got.words };
}

/** The maker's words: its own text, or the "words" of a plain yes. */
export const makerWords = (reply) => {
  if (!/^\s*(\{|```)/.test(String(reply))) return saidWords(reply);
  const got = readSaid(reply, { key: 'confirmed' });
  return got.kind === 'passed' ? got.words : undefined;
};

export const MEND_NOTE = "The maker's mend did not come through";

/** `mend()` for `who`, or LATER. The second mend that fails, over all
 * runs, holds the talk until a person releases it: nothing more is paid.
 * `mine(e)`: false where `e` is no fault of the mend. */
export async function mendOrHold(t, who, mend, save, mine = () => true) {
  if (silentHeld(t) || await stillWaits(t, who)) return LATER;
  // the call is on the talk before it is made; a mend that comes through
  // is taken back off, so the word asked after it is the seat's own call
  const end = await recorded(t, who);
  await save?.();
  try {
    const got = await mend();
    end(undefined);
    return got;
  } catch (e) {
    if (ours(e) || !mine(e)) {
      end(undefined);
      throw e;
    }
    // a broken mend that arrived is a try, two and then held; with nothing
    // back it is a silence, asked again on the clock without end
    const broke = arrived(e);
    end(broke ? 'answered' : 'failed');
    const again = broke && sinceRelease(t).some((x) => x.by === who
      && !x.silent && x.text.startsWith(MEND_NOTE));
    t.turns.push({ by: who, kind: 'event', text: `${MEND_NOTE}: ${e.message}`,
      at: new Date().toISOString(),
      ...(again ? { refusal: true, stays: true } : {}),
      ...(broke ? {} : { refusal: true, silent: true }) });
    await save?.();
    return LATER;
  }
}

/** What `judge` last said on the talk: events are nobody's points. */
export const lastPoints = (t, judge) => t.turns.findLast((x) => x.by === judge
  && x.kind !== 'event')?.text ?? t.question;
