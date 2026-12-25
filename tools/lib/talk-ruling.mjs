// The manager's ruling and what is done with it: the two moves of a talk
// (lib/talks.mjs) that stop loud rather than go on or pay again.
import { LATER, ruleOf } from './talks.mjs';

const RULE_AGAIN = 'No ruling was read: say in the shape asked whether the '
  + 'work stands.';
/** Filed on a talk when a person has its ruling asked for again. */
export const PERSON_ASKS = 'A person had the ruling asked for again.';

/** The manager's ruling, asked once more where it does not say whether
 * the work stands. Each such answer is filed: two in all, over every run,
 * and after them nothing more is bought until a person asks again. */
export async function ruling(r, t, spec, at) {
  const asked = (x) => x.turns
    .slice(x.turns.findLastIndex((y) => y.text === PERSON_ASKS) + 1)
    .filter((y) => y.text === RULE_AGAIN).length;
  const stop = `talk ${spec.id}: ${t.ruler} gave no ruling of stands or `
    + 'not';
  if (asked(t) >= 2) {
    throw new Error(`${stop} in two asks; the talk waits for a person`);
  }
  // a call that only opens a talk has no one to ask
  if (!spec.rule) return LATER;
  // one ask a move: the mark is saved before the next is bought
  const reply = await spec.rule(t);
  if (reply === LATER) return LATER;
  const v = ruleOf(reply);
  if (v) return r.marketingTalkRule(t, t.ruler, v.words, at(), v.stands);
  const now = r.marketingTalkEvent(t, t.ruler, RULE_AGAIN, at());
  return { ok: true, talk: now,
    ...(asked(now) >= 2 ? { stop: `${stop}; the talk is kept` } : {}) };
}

export const STOPPED = 'The ruling does not let this version stand: it is not '
  + 'taken on as it is.';

/** True where a ruling stopped the work: the talk is over and what it was
 * about is still not to be taken on. */
export const stopped = (t) => t.stands === false
  && t.turns.some((x) => x.text === STOPPED);

/** A maker's answer that leaves the doubt on its document standing. */
export const AGREED = ' agrees it is wrong: ';
export const UNREAD = ' gave no readable answer';

/** Why one talk leaves the document it is about not to be taken on. */
function refusedBy(t) {
  if (stopped(t)) {
    const r = t.turns.findLast((x) => x.kind === 'ruling');
    return `${r.by} ruled it must be corrected: ${r.text}`;
  }
  const said = String(t.answer ?? '');
  return t.state !== 'confirmed'
    && (said.includes(AGREED) || said.includes(UNREAD)) ? said : undefined;
}

/** The one place that says whether a version of a document stands: why
 * not, for every user of it, one entry a talk. Its maker answers them in
 * a new version, and nothing else clears them. */
export const against = (talks, at) => (talks ?? []).filter((t) =>
  t.id.startsWith(`hand-over/${at}>`)).map(refusedBy).filter(Boolean);

const APPLIED = 'New work came on the ruling.';
const NOTHING_NEW = 'No new work came on the ruling.';
const TRIED = 'A try at the ruled work begins.';
const TRIES = 2;

/** What stands, so that the same thing laid out otherwise reads the same. */
const laid = (v) => JSON.stringify(v, (_k, x) => (x && typeof x === 'object'
  && !Array.isArray(x) ? Object.fromEntries(Object.keys(x).sort()
    .map((k) => [k, x[k]])) : x));

/** A `spec.act` that only new work meets. `work()` is what stands, read
 * before and after `make(order, t)`; `make` may give the maker's own
 * words, or LATER where it has not acted. Nothing new (a refusal, or a
 * try that failed) is no act: the talk holds. Its tries are counted. */
export const onNewWork = (work, make) => Object.assign(async (order, t) => {
  const before = laid(await work());
  let words;
  try {
    words = await make(order, t);
  } catch (e) {
    return { nothing: true, why: e.message };
  }
  if (words === LATER) return LATER;
  if (laid(await work()) === before) return { nothing: true };
  return { event: APPLIED, words };
}, { counted: true });

const noted = (t, text, at) => ({ ...t,
  turns: [...t.turns, { by: t.to, kind: 'event', text, at }] });

/** Files that nothing came of one try, and why where the try failed; the
 * ruling stays not acted on. */
const unmet = (t, why, at) => ({ ok: true, held: true,
  talk: noted(t, why ? `${NOTHING_NEW} ${why}` : NOTHING_NEW, at),
  ...(why ? { stop: why } : {}) });

/** What stopped each counted try of the ruled work, from the talk's own
 * record; a try with nothing filed after it died with its run. */
export function failedTries(t) {
  const out = [];
  for (const { text } of t.turns) {
    if (text === TRIED) out.push('the run stopped during it');
    else if (out.length && text.startsWith(NOTHING_NEW)) {
      out[out.length - 1] = text.slice(NOTHING_NEW.length).trim()
        || 'nothing new came';
    }
  }
  return out.map((why, i) => `try ${i + 1}: ${why}`).join('; ');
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
  if (t.turns.filter((x) => x.text === TRIED).length >= TRIES) {
    return LATER;
  }
  const order = t.turns.findLast((x) => x.kind === 'ruling').text;
  const now = act?.counted ? noted(t, TRIED, at()) : t;
  if (now !== t) await file(now);
  for (let n = 0; n < 2; n += 1) {
    const said = act ? await act(order, now) : { event: STOPPED };
    if (said === LATER) {
      if (now !== t) await file(t);
      return LATER;
    }
    if (said?.nothing) return unmet(now, said.why, at());
    const did = typeof said === 'string' ? { words: said.trim() }
      : { event: said?.event, words: said?.words };
    if (did.event || did.words) return r.marketingTalkActed(now, did, at());
  }
  throw new Error(`talk ${spec.id}: ${t.to} did not act on the ruling; `
    + 'the talk is kept');
}
