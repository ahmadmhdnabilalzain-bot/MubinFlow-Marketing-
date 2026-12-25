// The manager's ruling and what is done with it: the two moves of a talk
// (lib/talks.mjs) that stop loud rather than go on or pay again.
import { LATER, ruleOf } from './talks.mjs';

const RULE_AGAIN = 'No ruling was read: say in the shape asked whether the '
  + 'work stands.';

/** The manager's ruling, asked once more where it does not say whether
 * the work stands. Each such answer is filed: two in all, over every run,
 * and after them nothing more is bought. */
export async function ruling(r, t, spec, at) {
  const asked = (x) => x.turns.filter((y) => y.text === RULE_AGAIN).length;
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

const STOPPED = 'The ruling does not let this version stand: it is not '
  + 'taken on as it is.';

/** A ruling that does not stand: the maker does what it says (`act`, else
 * `again`; `act: null` where the ruling stops the work). What happened is
 * filed. A maker that returns nothing is asked once more, then it stops;
 * LATER says it has not acted yet. */
export async function carryOut(r, t, spec, at) {
  const act = spec.act === undefined ? spec.again : spec.act;
  // a call that only opens a talk brings neither ruler nor maker: the
  // ruling waits for one that does
  if (act === undefined && !spec.rule) return LATER;
  const order = t.turns.findLast((x) => x.kind === 'ruling').text;
  for (let n = 0; n < 2; n += 1) {
    const said = act ? await act(order, t) : { event: STOPPED };
    if (said === LATER) return LATER;
    const did = typeof said === 'string' ? { words: said.trim() }
      : { event: said?.event, words: said?.words };
    if (did.event || did.words) return r.marketingTalkActed(t, did, at());
  }
  throw new Error(`talk ${spec.id}: ${t.to} did not act on the ruling; `
    + 'the talk is kept');
}
