// The one loop that asks a seat until its answer can be read, each asking
// counted on the talk before it is made.
import { AsyncLocalStorage } from 'node:async_hooks';
import { asTalk } from './paid-held.mjs';
import { LATER } from './talks.mjs';
import { ASKINGS } from './talk-hollow.mjs';
import { isSilence } from './seat-silence.mjs';
import { Unpointed } from './talk-door.mjs';

export { ASKINGS };

const askedOf = (t, who) => t.asks?.[who] ?? 0;
const count = (t, who, n) => {
  const { [who]: _, ...rest } = t.asks ?? {};
  t.asks = n ? { ...rest, [who]: n } : rest;
};

/** An ask whose call broke: no other follows it before the clock. */
export const BROKE = Symbol('the call broke');

/** The run that is asking: `instant` names its askings, one time on the
 * clock of calls; `now` is the run's clock, which its turns are read by. */
export const runTime = new AsyncLocalStorage();
const now = () => runTime.getStore()?.now() ?? new Date().toISOString();
const clock = () => runTime.getStore()?.instant ?? now();
const records = () => import(
  '../../packages/engine/src/marketing/talk-calls.ts');

/** One call of `who` on the talk's record, as the engine keeps it: filed
 * before the call, ended after. `end` undefined takes it back. */
export async function recorded(t, who) {
  // a count kept outside a talk has no record to file the call on
  if (!t.turns) return () => {};
  const r = await records();
  const what = who === t.ruler ? 'ruling' : 'yes';
  t.calls = r.marketingTalkCalled(t, who, what, clock()).calls;
  const before = t.calls.length;
  return (end) => {
    if (t.calls?.length !== before) return;
    t.calls = end ? r.marketingTalkCallEnded(t, who, end).calls
      : t.calls.slice(0, -1);
  };
}

/** True where `who` is not to be asked now: it owes nothing, or its
 * wait since its last call is still running. A call opened and never ended
 * is a dead run's: it waits its gap like any. */
export async function stillWaits(t, who) {
  if (!t.ruler) return false;
  const r = await records();
  if (r.marketingTalkDueAt(t, who) === undefined) return true;
  const last = t.calls?.findLast((c) => c.by === who);
  if (!last) return false;
  // this run's own askings are one time; an open call never ends the wait
  if (last.end && last.at === clock()) return false;
  if (r.marketingTalkNotYet(t, who, now())) return true;
  return !last.end && r.marketingTalkDueAt(t, who) > now();
}

/** `read` of `who`'s answer to `ask()`. Each asking is counted on the talk
 * and filed by `save` before it is made, so a run that dies has used it;
 * a readable answer clears the count. `read` gives undefined for one that
 * is not readable. Undefined once ASKINGS are used; LATER takes none. */
export async function askUntil(t, who, ask, read, save) {
  while (askedOf(t, who) < ASKINGS) {
    // a seat whose wait is still running is not called
    if (await stillWaits(t, who)) return LATER;
    const was = askedOf(t, who);
    count(t, who, was + 1);
    const end = await recorded(t, who);
    await save?.();
    let reply;
    try { reply = await asTalk(ask, t); } catch (e) {
      // silence is no try: the count is as it was; a failure keeps it
      if (isSilence(e) || e instanceof Unpointed) {
        count(t, who, was);
        end(e instanceof Unpointed ? undefined : 'silent');
      } else end('failed');
      await save?.();
      throw e;
    }
    if (reply === LATER) {
      count(t, who, was);
      end(undefined);
      await save?.();
      return LATER;
    }
    // one ask a time on the clock: a broken call is not tried in a row
    if (reply === BROKE) {
      end('failed');
      return undefined;
    }
    const got = read(reply);
    end(got === undefined ? 'silent' : 'answered');
    if (got === undefined) continue;
    count(t, who, 0);
    return got;
  }
  return undefined;
}

/** `askUntil` for a move of the talk: a reply that fails, says nothing or
 * cannot be read is an unanswered ask. After the last one the silence is
 * filed as a fact and LATER answered, so the talk is held and the clock
 * asks it again. */
export async function askOrSilent(t, who, ask, read, save) {
  const got = await askUntil(t, who, async () => {
    try { return await ask(); } catch (e) {
      if (e instanceof Unpointed) throw e;
      return '';
    }
  }, read, save);
  return got !== undefined ? got : heldSilent(t, who, save);
}

/** Files `who`'s silence as a fact, so the talk is held: LATER. */
export async function heldSilent(t, who, save) {
  t.turns.push({ by: who, kind: 'event', text: `${who} gave no words.`,
    at: new Date().toISOString(), refusal: true, silent: true });
  await save?.();
  return LATER;
}
