// The one way a seat of a talk is asked: once, with the call on the talk's
// record before it is made.
import { AsyncLocalStorage } from 'node:async_hooks';
import { asTalk } from './paid-held.mjs';
import { LATER } from './talks.mjs';
import { isSilence } from './seat-silence.mjs';
import { Unpointed } from './talk-door.mjs';
import { ASKS } from './talk-question.mjs';
import { askerSpent } from './talk-asker.mjs';
import { askerNo } from './talk-state.mjs';

/** An ask whose call broke: no other follows it before the clock. */
export const BROKE = Symbol('the call broke');

/** The run that is asking: `instant` names its askings, one time on the
 * clock of calls; `now` is the run's clock, which its turns are read by. */
export const runTime = new AsyncLocalStorage();
/** The run's clock, which its turns are stamped by. */
export const now = () => runTime.getStore()?.now()
  ?? new Date().toISOString();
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

/** A reply with no words of its own is `who`'s silence: its call is on
 * file as one, so the clock times the next asking. */
export async function silentCall(t, who) {
  const r = await records();
  // a reader may have filed this asking itself, as answered
  const last = t.calls?.findLast((c) => c.by === who);
  if (last?.at !== clock()) await recorded(t, who);
  t.calls = r.marketingTalkCallEnded(t, who, 'silent').calls;
}

/** The asker's check is not due yet: thrown, so that no caller can read
 * it as a yes or a no. The move waits; nothing is filed or used up. */
export class NotDue extends Error {
  constructor(who) {
    super(`talk: ${who} is not due to be asked yet`);
    this.name = 'NotDue';
  }
}

/** True where a check of the asker is under way: its last call went
 * unanswered and its wait is not over. A talk that simply asks nothing of
 * the asker yet is no wait. */
export async function checkWaits(t) {
  const open = t.calls?.findLast((c) => c.by === t.asker);
  // this turn's own call, cut off before it was filed as ended
  if (!open || (!open.end && open.at === runTime.getStore()?.turn)) {
    return false;
  }
  return moveWaits(await records(), t, t.asker);
}

/** True where `who` is not to be asked now, by the engine's one clock:
 * its wait since its last call is still running, or a ruled talk asks
 * nothing of it. */
export async function stillWaits(t, who, reads = false) {
  // a count kept outside a talk, or nothing said on it, has no clock
  if (!t.turns?.length) return false;
  const r = await records();
  // this turn's own call, cut off before it was filed as ended
  const open = t.calls?.findLast((c) => c.by === who);
  if (open && !open.end && open.at === runTime.getStore()?.turn) return false;
  // a take-back question is new matter the engine does not see
  if (who === t.ruler && await takeBackNew(r, t)) return false;
  const due = r.marketingTalkDueAt(t, who);
  if (due === undefined) {
    // talks.ts holds what a ruled talk has still to be done
    const { marketingTalkDue } = await import(
      '../../packages/engine/src/marketing/talks.ts');
    // a side's move, also where that side is the manager who asked
    // `reads`: the asker has made work to read. A ruling that let the work
    // stand owes it nothing here, and the read is timed as a side's move
    if ((who !== t.ruler || who === t.asker)
      && (marketingTalkDue(t) || (reads && t.stands === true))) {
      return moveWaits(r, t, who);
    }
    return Boolean(t.ruler) && !askedSince(r, t, who, marketingTalkDue);
  }
  // a talk filed before calls were kept has them read from its turns
  return r.marketingTalkCalls(t).some((c) => c.by === who)
    && r.marketingTalkNotYet(t, who, now());
}

/** The engine's waits between askings, in minutes; the last repeats. */
const WAITS = [10, 50, 300, 360];

/** The move a side owes on a ruling not yet acted on (the new work, or
 * the check of it) is no reply the engine keeps a time for: only a call of
 * `who` that broke or said nothing holds it back, until a wake or its wait
 * is over. */
function moveWaits(r, t, who) {
  const last = r.marketingTalkCalls(t).findLast((c) => c.by === who);
  if (!last || last.end === 'answered') return false;
  const woken = t.turns.slice(last.seen + 1)
    .some((x) => x.reasked && (x.wakes ?? x.by) === who);
  const wait = WAITS[Math.min(last.n, WAITS.length) - 1] * 60_000;
  return !woken && Date.parse(now()) - Date.parse(last.at) < wait;
}

/** True where a take-back is owed that no call of the manager has seen. */
async function takeBackNew(r, t) {
  const { takeBackOwed, takeBackAt } = await import('./talk-second.mjs');
  if (!takeBackOwed(t)) return false;
  const seen = r.marketingTalkCalls(t).filter((c) => c.by === t.ruler)
    .at(-1)?.seen ?? 0;
  return seen <= takeBackAt(t);
}

/** The engine does not time the manager's word once its ruling is
 * confirmed: it is asked where it was never called, where the asker stayed
 * silent past its wakes, where a wake names it, or where since its answer
 * the work was refused, its maker asked about it or a person released the
 * talk. */
function askedSince(r, t, who, due) {
  if (who !== t.ruler || !due(t)) return false;
  const last = r.marketingTalkCalls(t).filter((c) => c.by === who).at(-1);
  if (!last || askerSpent(r, t)) return true;
  const since = t.turns.slice(last.seen);
  if (since.some((x) => x.reasked && (x.wakes ?? x.by) === who)) return true;
  // a silence with no hold has nothing to wake it: asked after its wait
  if (last.end !== 'answered') {
    return !since.some((x) => x.refusal && x.silent) && !moveWaits(r, t, who);
  }
  // a no of the asker's, or the ruler's own in its place: no other taker's
  return since.some((x) => x.released
    || (askerNo(t, x) && (x.by === t.asker || x.by === who))
    || (x.by === t.to && x.text.startsWith(ASKS)));
}

/** `read` of `who`'s answer to `ask()`, asked once. The call is on the
 * talk and filed by `save` before it is made, so a run that dies has made
 * it. `read` gives undefined for a reply that is not readable: undefined,
 * as for a broken call. LATER where the seat is not to be asked now. */
export async function askUntil(t, who, ask, read, save, reads) {
  if (await stillWaits(t, who, reads)) return LATER;
  const end = await recorded(t, who);
  await save?.();
  let reply;
  try { reply = await asTalk(ask, t); } catch (e) {
    // a reply turned back for its points is a call that gave nothing
    const silent = e instanceof Unpointed || isSilence(e);
    end(e.answered ? 'answered' : silent ? 'silent' : 'failed');
    await save?.();
    throw e;
  }
  if (reply === LATER || reply === BROKE) {
    end(reply === BROKE ? 'failed' : undefined);
    await save?.();
    return reply === BROKE ? undefined : LATER;
  }
  const got = read(reply);
  end(got === undefined ? 'silent' : 'answered');
  return got;
}

/** `askUntil` for a move of the talk: a reply that fails, says nothing or
 * cannot be read is an unanswered ask. After the last one the silence is
 * filed as a fact and LATER answered, so the talk is held and the clock
 * asks it again. */
export async function askOrSilent(t, who, ask, read, save) {
  let unreadable = false;
  const taken = (reply) => {
    const got = read(reply);
    unreadable = got === undefined && Boolean(String(reply ?? '').trim());
    return got;
  };
  const got = await askUntil(t, who, async () => {
    try { return await ask(); } catch (e) {
      if (e instanceof Unpointed) throw e;
      // a call that broke is no silence of the seat's
      return isSilence(e) ? '' : BROKE;
    }
  }, taken, save);
  return got !== undefined ? got
    : heldSilent(t, who, save, now(), unreadable);
}

/** Files `who`'s silence as a fact, so the talk is held: LATER. */
export async function heldSilent(t, who, save, at = now(),
  unreadable = false) {
  t.turns.push({ by: who, kind: 'event', text: `${who} gave no words.`,
    at, refusal: true, silent: true, ...(unreadable && { unreadable }) });
  await save?.();
  return LATER;
}
