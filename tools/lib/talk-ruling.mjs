// The manager's ruling and what is done with it: the two moves of a talk
// (lib/talks.mjs) that stop loud rather than go on or pay again.
import { isSilence } from './seat-silence.mjs';
import { asTalk } from './paid-held.mjs';
import { asRuling } from './ruling-model.mjs';
import { askUntil, checkWaits, NotDue, recorded, stillWaits }
  from './talk-ask.mjs';
import { laid } from './really-changed.mjs';
import { askerOwes, askerSpent, inPlaceOfAsker, keepingMade, muteKept,
  owedCheck }
  from './talk-asker.mjs';
import { ruledOnQuestion, ruledOnWork, secondAsk, takeBack, takeBackOwed,
  tookBack } from './talk-second.mjs';
import { FREE_TRIED, held, isTry, makerOwes, NOTHING_NEW, PAID_TRIED, reasked,
  reopen, sideHeld, silent, silentHeld, spent, TRIED } from './talk-held.mjs';
import { askerNo, unasked, unlifted } from './talk-state.mjs';
import { orderOf } from './ruled-order.mjs';
import { missingFiles } from './work-read.mjs';
import { changedSays, changedSince, heldOnFile, notRulable, printsOf,
  releasedSince, rulable } from './work-print.mjs';
import { NO_ANSWER, NO_WORD_ON_WORK,
  openQuestion, RULE_AGAIN, rulerAsks, sinceRelease }
  from './talk-manager.mjs';
import { watch } from './usage-watch.mjs';
import { Asked, broken, BY_OUTCOME, holding, LOST, noted, Refused, unmet }
  from './talk-by-outcome.mjs';
import { answeredBefore, askedBack } from './talk-question.mjs';
export { Asked, broken, Refused };
import { haveOf, LATER, ruleOf, takeBackOf, words }
  from './talks.mjs';
import { acted, isOutcome, later, sameWork }
  from './talk-outcome.mjs';
import { readAsk } from './talk-read-place.mjs';

export { askUntil };
export { against, AGREED, disowned, stopped, UNREAD }
  from './talk-against.mjs';
export { held, makerOwes, NOTHING_NEW, reasked, reopen, silent, silentHeld,
  TRIED };

/** A talk whose row stays: held, or ruled "stands" with nothing lifted or
 * not yet looked at. Only a lift, work that goes on or a new piece closes
 * it; any other answer is written on the same row. */
export const keepsRow = (t) => held(t) || unlifted(t) || unasked(t);
export { PERSON_ASKS } from './talk-manager.mjs';

/** The manager's ruling, asked once a move. An answer that does not say
 * whether the work stands is filed and holds the talk: the clock's wake,
 * or a person, has it asked again. */
export async function ruling(r, t, spec, at) {
  const stop = `talk ${spec.id}: ${t.ruler} gave no ruling of stands or `
    + 'not';
  if (rulerAsks(t)) {
    throw new Error(`${stop}; the talk is kept for the clock or a person`);
  }
  // a call that only opens a talk has no one to ask
  if (!spec.rule || await stillWaits(t, t.ruler)) return LATER;
  // one ask a move: the mark is saved before the next is bought
  const work = await workNow(spec);
  // taken before the manager is asked: what they are shown
  const prints = printsOf(await inHand(spec));
  const end = await recorded(t, t.ruler);
  // the record alone is saved: no row is filed for a call being made
  await spec.save?.();
  let reply;
  try {
    reply = await asTalk(() => asRuling(() => spec.rule(t), work), t);
  } catch (e) {
    // a ruling held for want of its order is a silence, not a failed call
    end(isSilence(e) ? 'silent' : 'failed');
    await spec.save?.();
    throw e;
  }
  if (reply === LATER) {
    end(undefined);
    await spec.save?.();
    return LATER;
  }
  const v = ruleOf(reply);
  // what the engine refuses is no answer: taken first, then filed
  end(v && !r.marketingTalkSaysNothing(t, v.words) ? 'answered' : 'silent');
  if (v) {
    const m = r.marketingTalkRule(t, t.ruler, v.words, at(), v.stands);
    // words that say nothing are no ruling: asked again, and counted
    if (m.ok || !r.marketingTalkSaysNothing(t, v.words)) {
      return m.ok && v.stands === false
        ? { ...m, talk: { ...ruledOnWork(m.talk, work), prints } } : m;
    }
  }
  const now = r.marketingTalkEvent(t, t.ruler, RULE_AGAIN, at());
  // the reply goes back to the manager with the next asking
  if (now !== t) now.turns.at(-1).reply = JSON.stringify(reply);
  return { ok: true, talk: now,
    stop: `${stop}; the talk is kept for the clock or a person` };
}

/** The work as it stands now, as the channel holds it. A ruling is never
 * asked without it: where none can be, the channel says why. */
async function workNow(spec) {
  const work = await (spec.material ?? spec.work ?? spec.shown)?.();
  if (work && !(work.text === '' && !work.files?.length)) return work;
  throw new Error(`talk ${spec.id}: a ruling was asked with no work; give `
    + 'material, or say in it why none exists');
}

/** The work the maker is to change, where the channel holds one: `refused`
 * says it where what the manager is shown is not the work itself. */
const inHand = async (spec) => (spec.refused ? spec.refused()
  : (await workNow(spec).catch(() => undefined)));

const haveRead = (reply) => {
  const h = haveOf(reply);
  return h.unread || !h.words ? undefined : h;
};

/** The manager's answer to `who`'s question on the ruling, or LATER. */
const answered = (now, spec, shown, file, read = ruleOf, asked,
  who = now.ruler, refused = () => false) => askUntil(
  now, who,
  async () => asRuling(() => spec.rule(shown), await workNow(spec), asked),
  (x) => {
    const got = read(x) ?? undefined;
    return got && refused(got.words, x) ? undefined : got;
  },
  () => file(now));

/** Words the engine takes for no ruling: filed with why and the reply, so
 * the manager's next asking carries both. */
const saysNothing = (r, now, at) => (words, reply) => {
  if (!r.marketingTalkSaysNothing(now, words)) return false;
  now.turns.push({ by: now.ruler, kind: 'event', at: at(), text: NOT_TAKEN,
    reply: JSON.stringify(reply) });
  return true;
};

const NOT_TAKEN = 'Your words were not taken: a ruling says something, not '
  + 'punctuation and not the question said back.';

/** One side's word on the ruling. A side does not refuse it: where it does
 * not confirm, its words are a question, the manager answers each new one
 * in full and the side is asked again. The answer is the ruling as it now
 * is, "stands" and all. No count of questions ends the talk (LEDGER 5dg):
 * the very same question, already answered, rests on one row, and the
 * engine's clock says when the manager is asked again. `file` keeps
 * each asking. */
export async function confirmHad(r, t, spec, at, file) {
  // whose confirmation, not whose move: a no may be the manager's to answer
  const owing = r.marketingTalkSides(t);
  if (!owing.length) {
    return silentHeld(t) ? LATER
      : sideHad(r, t, spec, at, file, r.marketingTalkWaits(t)[0]);
  }
  // one side held never keeps the other from being asked
  let out = LATER, broke, filed = t;
  // what one side's asking put on record stays, however it ended
  const keep = async (x) => {
    filed = x;
    await file(x);
  };
  for (const who of owing) {
    const now = out === LATER ? filed : out.talk;
    if (sideHeld(now, who).length
      || !r.marketingTalkSides(now).includes(who)) continue;
    let move;
    try { move = await sideHad(r, now, spec, at, keep, who); } catch (e) {
      broke ??= e;
      continue;
    }
    // one side not yet due never keeps the other from being asked
    if (move === LATER) continue;
    if (!move.ok) return move;
    out = out?.held ? { ...move, held: true } : move;
    if (!out.held) break;
  }
  // thrown only where nobody moved: a move made is filed first
  if (broke && out === LATER) throw broke;
  const done = whole(out, filed);
  // a ruling made in this pass after a side was asked goes to it at once
  return done?.held && missed(r, done.talk, t.turns.length)
    ? { ...done, held: false } : done;
}

/** True where a side that owes its word was last called before a ruling
 * added at or past turn `from`. */
function missed(r, t, from) {
  const ruled = t.turns.map((x) => x.kind).lastIndexOf('ruling');
  return ruled >= from && r.marketingTalkSides(t).some((who) => {
    const last = (t.calls ?? []).findLast((c) => c.by === who);
    return last !== undefined && last.seen <= ruled;
  });
}

/** `out` with what was filed after its move: the words and the calls of a
 * side whose own move never came stay on the talk. */
function whole(out, filed) {
  if (out === LATER || !out.talk) return out;
  const more = (k) => (filed[k]?.length ?? 0) > (out.talk[k]?.length ?? 0);
  if (more('turns')) return { ...out, talk: filed };
  return more('calls')
    ? { ...out, talk: { ...out.talk, calls: filed.calls } } : out;
}

/** The word of the one side `who`. */
async function sideHad(r, t, spec, at, file, who) {
  let now = structuredClone(t);
  let shown = now;
  const ask = (seen, read, asked) => answered(now, spec, seen, file, read,
    asked, now.ruler, saysNothing(r, now, at));
  const owed = takeBackOwed(now);
  const unread = owed ? undefined : openQuestion(now);
  // another side's question is the manager's own matter: this side is due
  const open = unread?.startsWith(`${NO_ANSWER}${who}: `) ? unread
    : undefined;
  if (owed || open) {
    let again;
    if (owed) {
      again = await takeBack(r, now, owed, at, ask);
    } else {
      const got = await ask({ ...now, answer: `${now.answer}\n\n${open}` });
      if (got === LATER) return LATER;
      // nothing came: silence, woken by the clock like any other
      if (!got) return holding(now, at, who, open, { silent: true });
      again = await ruledOnQuestion(r, now, open, got, at, ask);
    }
    if (again.later) return LATER;
    if (again.silent) {
      return holding(now, at, who, open ?? `${NO_ANSWER}${who}: ${
        owed.question}`, { silent: true });
    }
    if (!again.ok) return again;
    now = again.talk;
    shown = now;
  }
  // nobody is asked for now: what was said so far stays on the talk
  const later = () => (now.turns.length > t.turns.length
    ? { ok: true, talk: now, held: true } : LATER);
  // the manager answers `said` and the talk goes on on that ruling; else
  // `end` is what the step returns
  const put = async (said) => {
    const none = () => ({ end: holding(now, at, who,
      `${NO_ANSWER}${who}: ${said}`, { silent: true }) });
    const got = await answered(now, spec, now, file, ruleOf, undefined,
      now.ruler, saysNothing(r, now, at));
    if (got === LATER) return { end: later() };
    if (!got) return none();
    const again = await ruledOnQuestion(r, now, `${who} asked: ${said}`,
      got, at, ask);
    if (again.later) return { end: later() };
    if (again.silent) return none();
    if (!again.ok) return { end: again };
    now = again.talk;
    shown = { ...now, answer: `${now.answer}\n\nYou asked: ${said}\n`
      + `The manager answers: ${got.words}` };
    return {};
  };
  // a new question still waiting is ruled on before its side is asked,
  // whatever that side said after it
  const ruled = now.turns.findLastIndex((x) => x.kind === 'ruling');
  const waiting = r.marketingTalkNoes(now).includes(who)
    && now.turns.slice(ruled + 1).find((x) => x.kind === 'again'
      && x.by === who && !answeredBefore(now, who, x.text))?.text;
  // where the manager is not to be asked, the side's own turn goes on
  if (waiting && !await stillWaits(now, now.ruler)) {
    const move = await put(waiting);
    if ('end' in move) return move.end;
  }
  for (;;) {
    const h = await askUntil(now, who, () => spec.have(who, shown), haveRead,
      () => file(now));
    if (h === LATER) return later();
    if (!h) return holding(now, at, who, `${who} gave no confirmation.`,
      { silent: true });
    const said = words(h.words, who);
    if (h.confirmed) return r.marketingTalkConfirm(now, who, said, at());
    const no = r.marketingTalkRefused(now, who, said, at());
    if (!no.ok) return no;
    now = no.talk;
    if (answeredBefore(now, who, said)) {
      // the question is on the talk: the engine's clock asks again
      return { ok: true, talk: now, held: true };
    }
    const move = await put(said);
    if ('end' in move) return move.end;
  }
}

const APPLIED = 'New work came on the ruling.';
const DIED = 'the run stopped during it';
export const SILENT = 'The one who asked gave no answer on the new work.';


/** A `spec.act` that only new work meets. `work()` is what stands, read
 * before and after `make(order, t)`; `make` may give the maker's own
 * words, or LATER where it has not acted. Nothing new (a refusal, or a
 * try that failed) is no act: the talk holds. Its tries are counted. */
export const onNewWork = (work, make, { free = false } = {}) => Object.assign(
  async (order, t) => {
  const was = laid(await work());
  const sent = [];
  let words;
  try {
    words = await watch(sent, () => make(order, t));
  } catch (e) {
    if (e instanceof NotDue) return later();
    return broken(e, sent);
  }
  if (words === LATER) return later();
  if (laid(await work()) === was) return sameWork('');
  return acted({ event: APPLIED, words });
  }, { counted: true, free });

/** True where free work was refused twice and the manager has not yet
 * been asked about it. */
function askManager(t) {
  const now = sinceRelease(t);
  const at = now.map((x, i) => (askerNo(t, x) ? i : -1))
    .filter((i) => i >= 0)[1];
  return at !== undefined
    && !now.slice(at).some((x) => x.kind === 'ruling');
}

/** The manager is asked about work still refused: its answer is the
 * ruling as it now is, which both sides then confirm. */
async function again(r, t, spec, at, file) {
  const now = structuredClone(t);
  const q = secondAsk(now, await workNow(spec));
  const prints = printsOf(await inHand(spec));
  const got = await answered(now, spec, q.shown, file, takeBackOf, q.ask,
    now.ruler, saysNothing(r, now, at));
  if (got === LATER) return LATER;
  if (!got) {
    return holding(now, at, now.ruler, `${NO_WORD_ON_WORK}${t.to}.`,
      { silent: true });
  }
  const m = r.marketingTalkRuledAgain(got.takeBack ? tookBack(now, at())
    : now, now.ruler, got.words, at(), got.takeBack);
  return m.ok ? { ...m, talk: { ...m.talk, prints } } : m;
}

/** What stopped each counted try of the ruled work, from the talk's own
 * record; a try with nothing filed after it died with its run. */
export function failedTries(t) {
  const out = [];
  const lost = new Set();
  for (const x of t.turns ?? []) {
    if (isTry(x)) out.push(DIED);
    else if (!out.length) continue;
    else if (x.text === LOST) lost.add(out.length - 1);
    else if (x.refusal) out[out.length - 1] = x.text;
    else if (x.text.startsWith(NOTHING_NEW)) {
      const why = x.text.slice(NOTHING_NEW.length).trim();
      if (why) out[out.length - 1] = why;
      else if (out.at(-1) === DIED) out[out.length - 1] = 'nothing new came';
    }
  }
  const none = out.length >= 2
    && out.every((why, i) => why === DIED || lost.has(i));
  const often = out.length === 2 ? 'twice' : `${out.length} times`;
  return [...(none ? [`tried ${often}, nothing came back`] : []),
    ...out.map((why, i) => `try ${i + 1}: ${why}`)].join('; ');
}

/** The engine's reader, and no other seat, reads `made` in the silent
 * asker's place: its yes or no goes through the caller's own check, so a
 * yes applies the work and a no is a try, as the asker's own would. The
 * ruling itself is not ruled again. */
async function forAsker(r, t, spec, at, file, act, made) {
  const now = structuredClone(t);
  const who = r.marketingTalkReader(t);
  const q = await readAsk(now, made.words);
  // the seat run is the one its talk's ruler names
  const got = await answered(now, spec, { ...q.shown, ruler: who }, file,
    ruleOf, q.ask, who);
  if (got === LATER) return LATER;
  if (!got) {
    return holding(now, at, who, `${NO_WORD_ON_WORK}${t.to}.`,
      { silent: true });
  }
  const yes = await inPlaceOfAsker(
    { yes: got.stands, words: got.words, by: who },
    () => act.check(now, made.words));
  if (yes) return r.marketingTalkActed(now, made, at());
  return readNo(now, at);
}

/** The kept work was read and is not met: it is owed no second reading,
 * also where the road's own check said no with nothing asked of anyone. */
function readNo(now, at) {
  // every silence noted the same work: none of them is owed after this
  for (const x of now.turns) delete x.made;
  return unmet(now, undefined, at(), spent(now));
}

/** A wake for the silent asker: the same work, one asking; after its
 * silences the one above reads that work, where one can be asked. */
async function recheck(r, t, spec, at, file, act) {
  const { made } = owedCheck(t);
  if (spec.rule && askerSpent(r, t)) {
    return forAsker(r, t, spec, at, file, act, made);
  }
  const now = structuredClone(t);
  let yes;
  try { yes = await act.check(now, made.words); } catch (e) {
    // not to be asked now: the made work stays, and no try is used
    if (e instanceof NotDue) return LATER;
    throw e;
  }
  if (yes) return r.marketingTalkActed(now, made, at());
  if (muteKept(now, t.turns.length, made, at())) {
    return { ok: true, held: true, talk: now };
  }
  return readNo(now, at);
}

/** A ruling that does not stand: the maker does what it says (`act`, else
 * `again`; `act: null` where the ruling stops the work). What happened is
 * filed. A maker that returns nothing is asked once more, then it stops;
 * LATER says it has not acted yet. A counted try is filed by `file`
 * before the maker is asked, so a run that dies has used it: two over all
 * runs, and after them nothing more is bought. LATER takes none. */
export async function carryOut(r, t, spec, at, file) {
  const act = spec.act === undefined ? spec.again : spec.act;
  // a call that only opens a talk brings neither ruler nor maker: the
  // ruling waits for one that does
  if (act === undefined && !spec.rule) return LATER;
  // the check the act leads to is still waiting: nothing is made for it
  if (await checkWaits(t)) return LATER;
  // work already made waits only on the asker: nothing is made again
  if (act?.check && owedCheck(t)) {
    return askerOwes(t) ? LATER : recheck(r, t, spec, at, file, act);
  }
  // a make on file that nobody has read is read before any count
  const filed = act?.unread?.(t) === true;
  // nothing new to try with: held with its row, and no try is spent
  const idle = !filed && act?.idle?.(t);
  const note = `${NOTHING_NEW} ${idle}`;
  // said once: a talk that already says it waits without another turn
  if (idle) {
    return sinceRelease(t).some((x) => x.text === note) ? LATER
      : holding(t, at, t.to, note);
  }
  if (!filed && spent(t)) return LATER;
  // a `later` with a time: not asked before it
  if (t.notBefore && at() < t.notBefore) return LATER;
  // nobody acts on it: the work stops, and nothing is filed as acted
  if (!act) return r.marketingTalkStopped(t, at());
  if (act.free && askManager(t)) return again(r, t, spec, at, file);
  // where the make is bought from the ruled file (`pinned`), nothing is
  // made from another; elsewhere other bytes are the new work, and only a
  // file nothing can be said of holds
  const found = changedSince(t.prints);
  const changed = found && (spec.pinned || !rulable(found)) ? found : null;
  if (changed && !releasedSince(t)) {
    return heldOnFile(t, changedSays(changed), at());
  }
  // released: the manager is asked anew, once, about the file as it is now
  if (changed) {
    return rulable(changed) ? again(r, t, spec, at, file)
      : heldOnFile(t, notRulable(changed), at());
  }
  const work = await inHand(spec);
  // nor from a name alone
  const [gone] = missingFiles(work);
  if (gone) {
    return heldOnFile(t, changedSays({ name: gone.name ?? gone,
      how: 'is missing' }), at());
  }
  const order = orderOf(t, work);
  const now = act?.counted && !filed
    ? noted(t, act.free ? FREE_TRIED : PAID_TRIED, at()) : t;
  if (now !== t) await file(now);
  for (let n = 0; n < 2; n += 1) {
    const said = await keepingMade(file, at(), () => act(order, now));
    if (said === LATER) {
      // work made and not yet due to be read stays on file
      if (now !== t) await file(owedCheck(now)?.unread ? now : t);
      return LATER;
    }
    if (said?.outcome === 'question') {
      return askedBack({ r, now, at, words: said.words, later: LATER,
        ask: (shown, on) => answered(on, spec, shown, file),
        hold: (talk, who, why, o) => holding(talk, at, who, why, o) });
    }
    if (isOutcome(said) && !said.made && said.outcome !== 'same-work') {
      return BY_OUTCOME[said.outcome]({ r, t, now, at, said, file });
    }
    if (said?.outcome !== undefined && !said.made
      && said.outcome !== 'same-work') {
      throw new Error(`talk ${spec.id}: ${t.to} answered the unknown `
        + `outcome "${said.outcome}"`);
    }
    // `made`: the work is there, and the one who asked has not taken it
    const same = said?.outcome === 'same-work';
    if (said?.nothing || said?.made || same) {
      // the asker said nothing: the made work waits for the clock
      if (said.made && muteKept(now, t.turns.length, said.made, at())) {
        return { ok: true, held: true, talk: now };
      }
      // the asker's own no sends the work back while a make is left
      const sent = now.turns.slice(t.turns.length).some((x) => askerNo(t, x));
      // the same work from an act that counts no tries is one all the same
      const tried = same && !said.made && !act.counted && now === t
        ? noted(t, PAID_TRIED, at()) : now;
      const got = unmet(tried, said.why, at(), !sent || spent(tried),
        said.lost);
      // only a reason that is said aloud stops the run
      return same && !said.loud ? { ...got, stop: undefined } : got;
    }
    const did = typeof said === 'string' ? { words: said.trim() }
      : { event: said?.event, words: said?.words };
    if (did.event || did.words) return r.marketingTalkActed(now, did, at());
  }
  throw new Error(`talk ${spec.id}: ${t.to} did not act on the ruling; `
    + 'the talk is kept');
}
