// The manager's ruling and what is done with it: the two moves of a talk
// (lib/talks.mjs) that stop loud rather than go on or pay again.
import { asRuling } from './ruling-model.mjs';
import { ASKINGS, askUntil } from './talk-ask.mjs';
import { laid } from './really-changed.mjs';
import { askerOwes, askerSpent, muteKept, owedCheck }
  from './talk-asker.mjs';
import { ruledOnQuestion, ruledOnWork, secondAsk, takeBack, takeBackOwed,
  tookBack } from './talk-second.mjs';
import { FREE_TRIED, held, isTry, makerOwes, NOTHING_NEW, reasked, reopen,
  silent, silentHeld, spent, TRIED } from './talk-held.mjs';
import { askerNo, ruledText } from './talk-state.mjs';
import { askLimit, NO_ANSWER, NO_WORD_ON_WORK,
  openQuestion, RULE_AGAIN, rulerAsks, sinceRelease }
  from './talk-manager.mjs';
import { haveOf, LATER, ruleOf, takeBackOf, words }
  from './talks.mjs';
import { acted, isOutcome, later, sameWork }
  from './talk-outcome.mjs';

export { ASKINGS, askUntil };
export { against, AGREED, disowned, stopped, UNREAD }
  from './talk-against.mjs';
export { held, makerOwes, reasked, reopen, silent, silentHeld };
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

const haveRead = (reply) => {
  const h = haveOf(reply);
  return h.unread || !h.words ? undefined : h;
};

/** A turn that holds the talk until `reopen`. */
const holding = (now, at, who, text, more) => ({ ok: true, held: true,
  talk: { ...now, turns: [...now.turns, { by: who, kind: 'event', text,
    at: at(), refusal: true, ...more }] } });

/** The manager's answer to `who`'s question on the ruling, or LATER. */
const answered = (now, spec, shown, file, read = ruleOf, asked) => askUntil(
  now, now.ruler,
  async () => asRuling(() => spec.rule(shown), await workNow(spec), asked),
  (x) => read(x) ?? undefined,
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
  const ask = (seen, read, asked) => answered(now, spec, seen, file, read,
    asked);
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

const APPLIED = 'New work came on the ruling.';
const DIED = 'the run stopped during it';
const LOST = 'nothing came back: ';
export const SILENT = 'The one who asked gave no answer on the new work.';

/** What the maker must do: the ruling, then what the one who asked said
 * of the new work, and what released each hold. */
const orderOf = (t) => [ruledText(t),
  ...t.turns.filter((x) => x.released || askerNo(t, x))
    .map((x) => `${x.by}, ${x.released ? 'releasing the hold'
      : 'of the new work'}: ${x.text}`)].join('\n');

/** A maker's readable no: an answer, so a try. */
export class Refused extends Error {}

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
    // a throw or an unreadable make is a try on every road, said to have
    // brought nothing back
    return { nothing: true, why: e instanceof Refused ? e.message
      : `${LOST}${e.message}` };
  }
  if (words === LATER) return later('the maker has not acted yet');
  if (laid(await work()) === was) return sameWork('');
  return acted({ event: APPLIED, words });
  }, { counted: true, free });

const noted = (t, text, at) => ({ ...t,
  turns: [...t.turns, { by: t.to, kind: 'event', text, at }] });

/** True where free work was refused twice and the manager has not yet
 * been asked about it. */
function askManager(t) {
  const now = sinceRelease(t);
  const at = now.map((x, i) => (askerNo(t, x) ? i : -1))
    .filter((i) => i >= 0)[1];
  return at !== undefined
    && !now.slice(at).some((x) => x.kind === 'ruling');
}

/** Files that nothing came of one try, and why where the try failed; the
 * ruling stays not acted on. */
const unmet = (t, why, at, stays) => ({ ok: true, held: stays,
  talk: noted(t, why ? `${NOTHING_NEW} ${why}` : NOTHING_NEW, at),
  ...(why ? { stop: why } : {}) });

/** The manager is asked about work still refused: its answer is the
 * ruling as it now is, which both sides then confirm. */
async function again(r, t, spec, at, file) {
  const now = structuredClone(t);
  const q = secondAsk(now, await workNow(spec));
  const got = await answered(now, spec, q.shown, file, takeBackOf, q.ask);
  if (got === LATER) return LATER;
  if (!got) {
    return holding(now, at, now.ruler, `${NO_WORD_ON_WORK}${t.to}.`,
      { silent: true });
  }
  return r.marketingTalkRuledAgain(got.takeBack ? tookBack(now, at()) : now,
    now.ruler, got.words, at(), got.takeBack);
}

/** What stopped each counted try of the ruled work, from the talk's own
 * record; a try with nothing filed after it died with its run. */
export function failedTries(t) {
  const out = [];
  for (const x of t.turns ?? []) {
    if (isTry(x)) out.push(DIED);
    else if (!out.length) continue;
    else if (x.refusal) out[out.length - 1] = x.text;
    else if (x.text.startsWith(NOTHING_NEW)) {
      const why = x.text.slice(NOTHING_NEW.length).trim();
      if (why) out[out.length - 1] = why;
      else if (out.at(-1) === DIED) out[out.length - 1] = 'nothing new came';
    }
  }
  const none = out.length >= 2
    && out.every((why) => why === DIED || why.startsWith(LOST));
  const often = out.length === 2 ? 'twice' : `${out.length} times`;
  return [...(none ? [`tried ${often}, nothing came back`] : []),
    ...out.map((why, i) => `try ${i + 1}: ${why}`)].join('; ');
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

/** Held at once on what the act said; the asker is told why. */
const heldOn = (t, now, at, why, more) => holding(
  // a try is on file, so the row can say why it came to nothing
  now === t ? noted(t, TRIED, at()) : now, at, t.to,
  `${NOTHING_NEW} ${why} ${t.asker} is told.`, more);

/** What each outcome does (talk-outcome.mjs). `t` is the talk before this
 * try, `now` the talk with the try filed. */
const BY_OUTCOME = {
  acted: ({ r, now, at, said }) => {
    if (!said.words && !said.event) {
      throw new Error(`talk ${now.id}: acted with no new piece named`);
    }
    return r.marketingTalkActed(now,
      { words: said.words, event: said.event }, at());
  },
  // nothing came yet: the try is not counted, and waits for its time
  later: async ({ t, now, said, file }) => {
    if (now !== t || said.at) {
      await file(said.at ? { ...t, notBefore: said.at } : t);
    }
    return LATER;
  },
  // the same work back is an answer: one of the two tries, then asked once
  // more, and nothing is thrown at the caller
  'same-work': ({ t, now, at, said }) => ({ ...unmet(now === t
    ? noted(t, TRIED, at()) : now, said.why, at(), true), stop: undefined }),
  'cannot-say': ({ t, now, at, said }) => heldOn(t, now, at, said.why),
  'nobody-to-act': ({ t, now, at, said }) => heldOn(t, now, at,
    `Nobody can act on it: ${said.who} is missing.`,
    { row: 'account-manager' }),
  'none-left': ({ t, now, at, said }) => heldOn(t, now, at, said.why),
};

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
  // a `later` with a time: not asked before it
  if (t.notBefore && at() < t.notBefore) return LATER;
  // nobody acts on it: the work stops, and nothing is filed as acted
  if (!act) return r.marketingTalkStopped(t, at());
  if (act.free && askManager(t)) return again(r, t, spec, at, file);
  const order = orderOf(t);
  const now = act?.counted
    ? noted(t, act.free ? FREE_TRIED : TRIED, at()) : t;
  if (now !== t) await file(now);
  for (let n = 0; n < 2; n += 1) {
    const said = await act(order, now);
    if (said === LATER) {
      if (now !== t) await file(t);
      return LATER;
    }
    if (isOutcome(said)) {
      return BY_OUTCOME[said.outcome]({ r, t, now, at, said, file });
    }
    if (said?.outcome !== undefined) {
      throw new Error(`talk ${spec.id}: ${t.to} answered the unknown `
        + `outcome "${said.outcome}"`);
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
