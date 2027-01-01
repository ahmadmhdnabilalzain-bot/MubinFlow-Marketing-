// A side does not refuse a ruling: it asks about it, the manager answers
// each new question in full, and the side is asked again (LEDGER 5df).
// Only the very same question, already answered, rests on one row.
import { NO_ANSWER } from './talk-manager.mjs';

/** Heads the event of a maker's question over the ruled work. */
export const ASKS = 'Asks about the ruling: ';

const lastRuling = (t) => t.turns.findLastIndex((x) => x.kind === 'ruling');

/** A record from before a "no" was a question: the maker's own words were
 * filed as a hold only a person lifted. It is a question already asked:
 * the hold mark goes, and the words are returned for the manager's one
 * answer. '' where the talk holds no such record. */
export function oldNo(t) {
  if (t?.state !== 'confirmed' || !t.ruler) return '';
  const x = t.turns.slice(t.turns.findLastIndex((y) => y.kind === 'ruling')
    + 1).find((y) => y.kind === 'event' && y.by === t.to && y.refusal
    && !y.silent && !y.stays);
  if (!x) return '';
  delete x.refusal;
  return x.text;
}

/** True where `by` said this very thing before the ruling in force, so
 * the manager has answered it. */
export const answeredBefore = (t, by, text) => {
  // what was said before the first ruling was no question on one, and a
  // person's release starts the count afresh
  const freed = t.turns.findLastIndex((x) => x.released);
  const first = freed >= 0 ? freed
    : t.turns.findIndex((x) => x.kind === 'ruling');
  return first >= 0 && t.turns.slice(first, lastRuling(t))
    .some((x) => x.by === by && x.text === text);
};

/** Whether the talk has come back since the ruling in force. */
const cameBack = (t) => t.turns.slice(lastRuling(t) + 1)
  .some((x) => x.reasked);

/** The maker asked `words` over the work: the manager's answer is the
 * ruling as it now is. `ask(shown, on)` asks the manager, `hold` files why
 * the talk rests. After three rulings the next waits for the talk to
 * come back, as a silence does. */
export async function askedBack({ r, now, at, words, ask, hold, later }) {
  const who = now.to;
  const text = `${ASKS}${words}`;
  const still = `${who} still asks: ${words}`;
  // the clock asks the maker again; its question stays on the talk
  if (answeredBefore(now, who, text)) {
    return hold({ ...now, turns: [...now.turns,
      { by: who, kind: 'event', at: at(), text }] }, who, still,
    { silent: true });
  }
  if (r.marketingTalkSlow(now) && !cameBack(now)) {
    return hold(now, who, still, { silent: true });
  }
  const asked = { ...now,
    turns: [...now.turns, { by: who, kind: 'event', at: at(), text }] };
  // the manager's call is filed on the talk that holds the question
  const got = await ask({ ...asked,
    answer: `${asked.answer}\n\n${who} ${text}` }, asked);
  if (got === later) return later;
  if (!got) {
    return hold(asked, who, `${NO_ANSWER}${who}: ${words}`,
      { silent: true });
  }
  return r.marketingTalkRuledAgain(asked, asked.ruler, got.words, at(),
    false);
}
