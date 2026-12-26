// The manager's ruling and what is done with it: the two moves of a talk
// (lib/talks.mjs) that stop loud rather than go on or pay again.
import { asRuling } from './ruling-model.mjs';
import { ASKINGS, askUntil } from './talk-ask.mjs';
import { laid } from './really-changed.mjs';
import { askerOwes, askerSpent, muteKept, owedCheck }
  from './talk-asker.mjs';
import { ruledOnQuestion, ruledOnWork, secondAsk, takeBack, takeBackOwed }
  from './talk-second.mjs';
import { askerNo, ruledText, waits } from './talk-state.mjs';
import { orderOf } from './ruled-order.mjs';
import { missingFiles } from './work-read.mjs';
import { askLimit, askManagerAgain, managerOwes, NO_ANSWER, NO_WORD_ON_WORK,
  openQuestion, RULE_AGAIN, rulerAsks, sinceRelease }
  from './talk-manager.mjs';
import { haveOf, LATER, ruleOf, words } from './talks.mjs';

export { ASKINGS, askUntil };
export { PERSON_ASKS } from './talk-manager.mjs';

/** The manager's ruling, asked once more where it does not say whether
 * the work stands. Each such answer is filed: two in all, over every run,
 * and after them nothing more is bought until a person asks again. */
export async function ruling(r, t, spec, at) {
  const limit = askLimit(t);
  const stop = `talk ${spec.id}: ${t.ruler} gave no ruling of stands or `
    + 'not';
  if (rulerAsks(t) >= limit) {
    throw new Error(`${stop}; the talk is kept for the clock or a person`);
  }
  // a call that only opens a talk has no one to ask
  if (!spec.rule) return LATER;
  // one ask a move: the mark is saved before the next is bought
  const work = await workNow(spec);
  const reply = await asRuling(() => spec.rule(t), work);
  if (reply === LATER) return LATER;
  const v = ruleOf(reply);
  if (v) {
    const m = r.marketingTalkRule(t, t.ruler, v.words, at(), v.stands);
    return m.ok && v.stands === false
      ? { ...m, talk: ruledOnWork(m.talk, work) } : m;
  }
  const now = r.marketingTalkEvent(t, t.ruler, RULE_AGAIN, at());
  return { ok: true, talk: now,
    ...(rulerAsks(now) >= limit ? { stop: `${stop}; the talk is kept` } : {}) };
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

/** `t` held because a file of its work is gone, said once on the talk;
 * a later run goes on when the file is back. */
function fileMissing(t, file, at) {
  const text = `The file ${file.name ?? file} is missing: nothing is made `
    + 'until it is back or a new version is filed.';
  const said = t.turns.some((x) => x.text === text);
  return { ok: true, held: true, talk: said ? t : { ...t, turns: [...t.turns,
    { by: t.to, kind: 'event', text, at }] } };
}

const haveRead = (reply) => {
  const h = haveOf(reply);
  return h.unread || !h.words ? undefined : h;
};

/** A turn that holds the talk until `reopen`. */
const holding = (now, at, who, text, more) => ({ ok: true, held: true,
  talk: { ...now, turns: [...now.turns, { by: who, kind: 'event', text,
    at: at(), refusal: true, ...more }] } });

/** The manager's answer to `who`'s question on the ruling, or LATER. */
const answered = (now, spec, shown, file) => askUntil(now, now.ruler,
  async () => asRuling(() => spec.rule(shown), await workNow(spec)),
  (x) => ruleOf(x) ?? undefined,
  () => file(now));

/** True where `who` has already put a question on the ruling. */
const askedBefore = (t, who) => {
  const turns = sinceRelease(t);
  const from = turns.findIndex((x) => x.kind === 'ruling');
  return turns.slice(from + 1).filter((x) => x.kind === 'again'
    && x.by === who && !x.refusal).length > 1;
};

/** One side's word on the ruling. A side does not refuse it: where it does
 * not confirm, its words are a question, the manager answers in full and
 * the side is asked again. The answer is the ruling as it now is, "stands"
 * and all. A side's second question, or nothing readable in ASKINGS
 * askings, holds the talk. `file` keeps each asking. */
export async function confirmHad(r, t, spec, at, file) {
  if (silentHeld(t)) return LATER;
  const who = r.marketingTalkWaits(t)[0];
  let now = structuredClone(t);
  let shown = now;
  const ask = (seen) => answered(now, spec, seen, file);
  const owed = takeBackOwed(now);
  const open = owed ? undefined : openQuestion(now);
  if (owed || open) {
    let again;
    if (owed) {
      again = await takeBack(r, now, owed, at, ask);
    } else {
      const got = await ask({ ...now, answer: `${now.answer}\n\n${open}` });
      if (got === LATER) return LATER;
      if (!got) return holding(now, at, who, open);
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
  for (let n = 0; n < 2; n += 1) {
    const h = await askUntil(now, who, () => spec.have(who, shown), haveRead,
      () => file(now));
    if (h === LATER) return LATER;
    if (!h) return holding(now, at, who, `${who} gave no confirmation.`,
      { silent: true });
    const said = words(h.words, who);
    if (h.confirmed) return r.marketingTalkConfirm(now, who, said, at());
    const no = r.marketingTalkRefused(now, who, said, at());
    if (!no.ok) return no;
    now = no.talk;
    // n: after a release no new ruling yet marks the first question
    if (n || askedBefore(now, who)) {
      // no refusal and no confirmation: the clock asks again (4rd)
      return holding(now, at, who, `${who} still asks: ${said}`,
        { silent: true });
    }
    const got = await answered(now, spec, now, file);
    if (got === LATER) return LATER;
    if (!got) {
      return holding(now, at, who, `${NO_ANSWER}${who}: ${said}`,
        { silent: true });
    }
    const again = await ruledOnQuestion(r, now, `${who} asked: ${said}`,
      got, at, ask);
    if (again.later) return LATER;
    if (again.silent) {
      return holding(now, at, who, `${NO_ANSWER}${who}: ${said}`,
        { silent: true });
    }
    if (!again.ok) return again;
    now = again.talk;
    shown = { ...now, answer: `${now.answer}\n\nYou asked: ${said}\n`
      + `The manager answers: ${got.words}` };
  }
  return undefined;
}

/** True where a ruling stopped the work: the talk is over and what it was
 * about is still not to be taken on. */
export const stopped = (t) => t.stands === false && t.stopped !== undefined;

/** A maker's answer that leaves the doubt on its document standing. */
export const AGREED = ' agrees it is wrong: ';
export const UNREAD = ' gave no readable answer';

/** The fact that the maker's side disowns or never answered for the
 * document, as filed since the asker last spoke; undefined where not. */
export function disowned(t) {
  const turns = t.turns ?? [];
  const asked = turns.findLastIndex((x) => x.by === t.asker);
  return [...turns.slice(asked + 1).map((x) => x.text), t.answer]
    .map((x) => String(x ?? ''))
    .find((x) => x.includes(AGREED) || x.includes(UNREAD));
}

/** Ruled against, and the maker has not acted on it yet. */
const due = (t) => t.stands === false && t.state === 'confirmed' && !t.acted;

/** A version a ruling still waits on: the one ruled on where a reviewer
 * or the maker was on the point, and any later one once the maker has had
 * a try at it that was not accepted. */
function waitsOn(t, at) {
  const m = /^(?:hand-over\/(.+)@(\d+)>|([a-z-]+):.*@v(\d+))/.exec(t.id);
  const [name, version] = at.split('@');
  if (!due(t) || m === null || (m[1] ?? m[3]) !== name) return false;
  const ruled = Number(m[2] ?? m[4]);
  return Number(version) === ruled
    || (Number(version) > ruled && t.turns.some((x) => x.text === TRIED));
}

/** Why one talk leaves the document it is about not to be taken on. */
function refusedBy(t) {
  if (stopped(t) || due(t)) {
    const r = t.turns.findLast((x) => x.kind === 'ruling');
    return `${r.by} ruled it must be corrected: ${ruledText(t)}`;
  }
  return t.state !== 'confirmed' ? disowned(t) : undefined;
}

/** The one place that says whether a version of a document stands: why
 * not, for every user of it, one entry a talk. Its maker answers them in
 * a new version, and nothing else clears them. */
export const against = (talks, at) => (talks ?? []).filter((t) =>
  t.id.startsWith(`hand-over/${at}>`) || waitsOn(t, at))
  .map(refusedBy).filter(Boolean);

const APPLIED = 'New work came on the ruling.';
const NOTHING_NEW = 'No new work came on the ruling.';
const TRIED = 'A try at the ruled work begins.';
const FREE_TRIED = 'A try at the ruled work, which costs no make, begins.';
const DIED = 'the run stopped during it';
export const SILENT = 'The one who asked gave no answer on the new work.';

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
const isTry = (x) => x.text === TRIED || x.text === FREE_TRIED;

/** True where nothing more is bought on the ruled work: a side gave no
 * answer, or its makes are used. Two over all runs; free work the asker
 * has refused twice has one more, on the manager's answer. */
function spent(t) {
  const now = sinceRelease(t);
  const starts = now.filter(isTry);
  const more = starts.at(-1)?.text === FREE_TRIED
    && now.filter((x) => askerNo(t, x)).length >= 2;
  return refusals(t).length > 0 || starts.length >= (more ? 3 : 2);
}

/** True where free work was refused twice and the manager has not yet
 * been asked about it. */
function askManager(t) {
  const now = sinceRelease(t);
  const at = now.map((x, i) => (askerNo(t, x) ? i : -1))
    .filter((i) => i >= 0)[1];
  return at !== undefined
    && !now.slice(at).some((x) => x.kind === 'ruling');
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

/** A `spec.act` that only new work meets. `work()` is what stands, read
 * before and after `make(order, t)`; `make` may give the maker's own
 * words, or LATER where it has not acted. Nothing new (a refusal, or a
 * try that failed) is no act: the talk holds. Its tries are counted. */
export const onNewWork = (work, make, { free = false } = {}) => Object.assign(
  async (order, t) => {
  const was = laid(await work());
  let words;
  try {
    words = await make(order, t);
  } catch (e) {
    return { nothing: true, why: e.message };
  }
  if (words === LATER) return LATER;
  if (laid(await work()) === was) return { nothing: true };
  return { event: APPLIED, words };
  }, { counted: true, free });

const noted = (t, text, at) => ({ ...t,
  turns: [...t.turns, { by: t.to, kind: 'event', text, at }] });

/** Files that nothing came of one try, and why where the try failed; the
 * ruling stays not acted on. */
const unmet = (t, why, at, stays) => ({ ok: true, held: stays,
  talk: noted(t, why ? `${NOTHING_NEW} ${why}` : NOTHING_NEW, at),
  ...(why ? { stop: why } : {}) });

/** The manager is asked about work still refused: its answer is the
 * ruling as it now is, which both sides then confirm. */
async function again(r, t, spec, at, file) {
  const now = structuredClone(t);
  const got = await answered(now, spec, secondAsk(now, await workNow(spec)),
    file);
  if (got === LATER) return LATER;
  if (!got) {
    return holding(now, at, now.ruler, `${NO_WORD_ON_WORK}${t.to}.`,
      { silent: true });
  }
  return r.marketingTalkRuledAgain(now, now.ruler, got.words, at(),
    got.stands);
}

/** What stopped each counted try of the ruled work, from the talk's own
 * record; a try with nothing filed after it died with its run. */
export function failedTries(t) {
  const out = [];
  for (const x of sinceRelease(t)) {
    if (isTry(x)) out.push(DIED);
    else if (!out.length) continue;
    else if (x.refusal) out[out.length - 1] = x.text;
    else if (x.text.startsWith(NOTHING_NEW)) {
      const why = x.text.slice(NOTHING_NEW.length).trim();
      if (why) out[out.length - 1] = why;
      else if (out.at(-1) === DIED) out[out.length - 1] = 'nothing new came';
    }
  }
  return out.map((why, i) => `try ${i + 1}: ${why}`).join('; ');
}

/** A wake for the silent asker: the same work, one asking; past its
 * wakes the manager answers on that work. */
async function recheck(r, t, spec, at, file, act) {
  if (askerSpent(t)) return again(r, t, spec, at, file);
  const { made } = owedCheck(t);
  const now = structuredClone(t);
  if (await act.check(now, made.words)) {
    return r.marketingTalkActed(now, made, at());
  }
  if (muteKept(now, t.turns.length, made, at())) {
    return { ok: true, held: true, talk: now };
  }
  return unmet(now, undefined, at(), spent(now));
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
  // work already made waits only on the asker: nothing is made again
  if (act?.check && owedCheck(t)) {
    return askerOwes(t) ? LATER : recheck(r, t, spec, at, file, act);
  }
  if (spent(t)) return LATER;
  // nobody acts on it: the work stops, and nothing is filed as acted
  if (!act) return r.marketingTalkStopped(t, at());
  if (act.free && askManager(t)) return again(r, t, spec, at, file);
  const work = await inHand(spec);
  // nothing is made from a name alone: it waits for the file to be back
  const [gone] = missingFiles(work);
  if (gone) return fileMissing(t, gone, at());
  const order = orderOf(t, work);
  const now = act?.counted
    ? noted(t, act.free ? FREE_TRIED : TRIED, at()) : t;
  if (now !== t) await file(now);
  for (let n = 0; n < 2; n += 1) {
    const said = await act(order, now);
    if (said === LATER) {
      if (now !== t) await file(t);
      return LATER;
    }
    if (said?.nothing) {
      // the asker said nothing: the made work waits for the clock
      if (said.made && muteKept(now, t.turns.length, said.made, at())) {
        return { ok: true, held: true, talk: now };
      }
      // the asker's own no sends the work back while a make is left
      const sent = now.turns.slice(t.turns.length).some((x) => askerNo(t, x));
      return unmet(now, said.why, at(), !sent || spent(now));
    }
    const did = typeof said === 'string' ? { words: said.trim() }
      : { event: said?.event, words: said?.words };
    if (did.event || did.words) return r.marketingTalkActed(now, did, at());
  }
  throw new Error(`talk ${spec.id}: ${t.to} did not act on the ruling; `
    + 'the talk is kept');
}
